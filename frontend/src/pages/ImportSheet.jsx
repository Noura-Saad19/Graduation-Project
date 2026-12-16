import React, {useState} from 'react';
import axios from 'axios';
import API_BASE from '../api';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import './ImportSheet.css';

/**
 * Bringing the faculty's own sheet in.
 *
 * Two steps on purpose, and the page says which one you are on: the sheet is
 * checked first and nothing is written, every refused line is listed with the
 * line number and the reason, and only then can the accepted rows be written.
 * The write is one transaction on the server, so a sheet cannot half-import.
 */
const COLUMNS = [
    'student_id', 'student_name', 'course_name', 'doctor_email', 'ta_email',
    'department_code', 'exam_type', 'exam_level', 'year', 'month',
    'year_work', 'final_work', 'attendance_percentage',
];

export default function ImportSheet() {
    const [file, setFile] = useState(null);
    const [checking, setChecking] = useState(false);
    const [committing, setCommitting] = useState(false);
    const [batch, setBatch] = useState(null);
    const [rejections, setRejections] = useState([]);
    const [error, setError] = useState('');
    const [done, setDone] = useState(null);

    const check = async (event) => {
        event.preventDefault();
        if (!file) {
            setError('Choose a sheet first.');
            return;
        }

        setChecking(true);
        setError('');
        setBatch(null);
        setRejections([]);
        setDone(null);

        const body = new FormData();
        body.append('file', file);

        try {
            const response = await axios.post(`${API_BASE}/api/Imports/preview`, body);
            setBatch(response.data.batch);
            setRejections(response.data.rejections || []);
        } catch (e) {
            const status = e.response && e.response.status;
            setError(status === 403
                ? 'This account may not import. Only the quality office and the dean can.'
                : status === 422
                    ? 'The server would not take that file. It has to be an .xlsx, .xls or .csv under 10 MB.'
                    : 'The sheet could not be checked. Check that the API is running, then try again.');
        } finally {
            setChecking(false);
        }
    };

    const commit = async () => {
        if (!batch) return;

        setCommitting(true);
        setError('');

        try {
            const response = await axios.post(`${API_BASE}/api/Imports/${batch.id}/commit`);
            setDone(response.data.batch);
            setBatch(null);
        } catch (e) {
            setError('The rows were not written. The server refused the batch and nothing was changed.');
        } finally {
            setCommitting(false);
        }
    };

    return (
        <React.Fragment>
            <Navbar/>

            <main className="import-page">
                {/* The text on this page is English only for now, so it keeps its own
                    direction inside an Arabic page: an English sentence read right to
                    left with its full stop at the start is a broken sentence, not a
                    translation. */}
                <div className="english-block" dir="ltr">
                <PageIntro
                    title="Import a sheet"
                    summary="Bring a term's course results in from Excel. The sheet is checked first and nothing is written until you say so: every line that cannot be written comes back with its line number and the reason, and the rows that can be written are counted."
                    columns={[
                        ['Step one', 'Choose the sheet and check it. Nothing in the warehouse changes.'],
                        ['Step two', 'Write the accepted rows. One transaction: either all of them land, or none.'],
                        ['A row that already exists', 'The same student, course and term is corrected rather than duplicated.'],
                    ]}
                    takeaway="Fix the refused lines in the sheet and check it again. A sheet with refusals is not a failure: it is the sheet telling you which rows it cannot vouch for."
                />

                <section className="import-card">
                    <h2 className="import-card__title">The sheet</h2>
                    <p className="import-card__note">
                        One row per student per course, with these columns in the first row:
                    </p>
                    <p className="import-columns">{COLUMNS.join(' · ')}</p>
                    <p className="import-card__note">
                        department_code and ta_email can be left empty: the course's own department is used,
                        and a row with no assistant is still written. Everything else has to be filled.
                    </p>

                    <form className="import-form" onSubmit={check}>
                        <label className="import-form__label" htmlFor="import-file">Excel or CSV file</label>
                        <input
                            id="import-file"
                            className="form-control import-form__input"
                            type="file"
                            accept=".xlsx,.xls,.csv"
                            onChange={(event) => setFile(event.target.files[0] || null)}
                        />
                        <button type="submit" className="btn btn-primary" disabled={checking}>
                            {checking ? 'Checking...' : 'Check the sheet'}
                        </button>
                    </form>

                    {error && <p className="import-error" role="alert">{error}</p>}
                </section>

                {batch && (
                    <section className="import-card">
                        <h2 className="import-card__title">What the check found</h2>
                        <div className="import-counts">
                            <div className="import-count">
                                <span className="import-count__value">{batch.rows_total}</span>
                                <span className="import-count__label">rows in the sheet</span>
                            </div>
                            <div className="import-count import-count--ok">
                                <span className="import-count__value">{batch.rows_accepted}</span>
                                <span className="import-count__label">can be written</span>
                            </div>
                            <div className="import-count import-count--bad">
                                <span className="import-count__value">{batch.rows_rejected}</span>
                                <span className="import-count__label">refused</span>
                            </div>
                        </div>

                        {rejections.length > 0 && (
                            <React.Fragment>
                                <h3 className="import-card__subtitle">Refused rows</h3>
                                <div className="table-responsive">
                                    <table className="table table-sm">
                                        <thead>
                                        <tr>
                                            <th>Line</th>
                                            <th>Why it was refused</th>
                                            <th>What the row said</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {rejections.map((row) => (
                                            <tr key={row.line}>
                                                <td>{row.line}</td>
                                                <td>{row.reason}</td>
                                                <td className="import-row">
                                                    {row.payload
                                                        ? Object.values(row.payload).filter((value) => value !== '').join(' | ')
                                                        : ''}
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            </React.Fragment>
                        )}

                        <div className="import-actions">
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={commit}
                                disabled={committing || batch.rows_accepted === 0}
                            >
                                {committing ? 'Writing...' : `Write the ${batch.rows_accepted} accepted rows`}
                            </button>
                            <span className="import-actions__note">
                                Nothing has been written yet. The refused rows are left out.
                            </span>
                        </div>
                    </section>
                )}

                {done && (
                    <section className="import-card import-card--done">
                        <h2 className="import-card__title">Written</h2>
                        <p>
                            {done.rows_accepted} rows are in the warehouse. {done.rows_rejected} rows of the
                            sheet were refused and left out. The reports read the new rows now.
                        </p>
                    </section>
                )}
                </div>
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
