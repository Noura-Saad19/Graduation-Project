import React, {useState} from 'react';
import axios from 'axios';
import API_BASE from '../api';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import {useI18n} from '../i18n';
import './ImportSheet.css';

/**
 * Bringing the faculty's own sheet in.
 *
 * Two steps on purpose, and the page says which one you are on: the sheet is
 * checked first and nothing is written, every refused line is listed with the
 * line number and the reason, and only then can the accepted rows be written.
 * The write is one transaction on the server, so a sheet cannot half-import.
 */
export default function ImportSheet() {
    const {t} = useI18n();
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
            setError(t('import.error.nofile', 'Choose a sheet first.'));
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
                ? t('import.error.forbidden', 'This account may not import. Only the quality office and the dean can.')
                : status === 422
                    ? t('import.error.badfile', 'The server would not take that file. It has to be an .xlsx, .xls or .csv under 10 MB.')
                    : t('import.error.check', 'The sheet could not be checked. Check that the API is running, then try again.'));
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
            const status = e.response && e.response.status;
            setError(status === 409
                ? t('import.error.already', 'This batch has already been written, so there is nothing to write again. Check the sheet again if you have more rows to add.')
                : t('import.error.write', 'The rows were not written and nothing was changed. The checked sheet is still here, so press the button again: there is no need to upload it a second time.'));
        } finally {
            setCommitting(false);
        }
    };

    return (
        <React.Fragment>
            <Navbar/>

            <main className="import-page">
                <PageIntro
                    title={t('import.title', 'Import a sheet')}
                    summary={t('import.summary', "Bring a term's course results in from Excel. The sheet is checked first and nothing is written until you say so: every line that cannot be written comes back with its line number and the reason, and the rows that can be written are counted.")}
                    columns={[
                        [t('import.col.one', 'Step one'), t('import.col.one.desc', 'Choose the sheet and check it. Nothing in the warehouse changes.')],
                        [t('import.col.two', 'Step two'), t('import.col.two.desc', 'Write the accepted rows. One transaction: either all of them land, or none.')],
                        [t('import.col.exists', 'A row that already exists'), t('import.col.exists.desc', 'The same student, course and term is corrected rather than duplicated.')],
                    ]}
                    takeaway={t('import.takeaway', 'Fix the refused lines in the sheet and check it again. A sheet with refusals is not a failure: it is the sheet telling you which rows it cannot vouch for.')}
                />

                <section className="import-card">
                    <h2 className="import-card__title">{t('import.sheet', 'The sheet')}</h2>
                    <p className="import-card__note">
                        {t('import.template.note', 'The template carries the headings and no rows: fill it with your own results, then bring it back here. department_code and ta_email may stay empty; the rest has to be filled.')}
                    </p>
                    <ul className="import-links">
                        <li>
                            <a href={`${process.env.PUBLIC_URL}/samples/import-template.xlsx`} download>
                                {t('import.template', 'Blank template (Excel)')}
                            </a>
                        </li>
                        <li>
                            <a href={`${process.env.PUBLIC_URL}/samples/import-valid.csv`} download>
                                {t('import.sample.valid', 'A filled sheet that passes the check')}
                            </a>
                        </li>
                        <li>
                            <a href={`${process.env.PUBLIC_URL}/samples/import-with-errors.csv`} download>
                                {t('import.sample.bad', 'A sheet with a row for every refusal')}
                            </a>
                        </li>
                    </ul>

                    <form className="import-form" onSubmit={check}>
                        <span className="import-form__label">{t('import.file', 'Excel or CSV file')}</span>
                        <label className="import-file">
                            <input
                                id="import-file"
                                className="import-file__input"
                                type="file"
                                accept=".xlsx,.xls,.csv"
                                onChange={(event) => {
                                    setFile(event.target.files[0] || null);
                                    setError('');
                                }}
                            />
                            <span className="import-file__button">{t('import.choose', 'Choose a file')}</span>
                            <span className="import-file__name">
                                {file ? file.name : t('import.noFile', 'No file chosen')}
                            </span>
                        </label>
                        <button type="submit" className="btn btn-primary" disabled={checking}>
                            {checking ? t('import.checking', 'Checking...') : t('import.check', 'Check the sheet')}
                        </button>
                    </form>

                    {error && <p className="import-error" role="alert">{error}</p>}
                </section>

                {batch && (
                    <section className="import-card">
                        <h2 className="import-card__title">{t('import.found', 'What the check found')}</h2>
                        <div className="import-counts">
                            <div className="import-count">
                                <span className="import-count__value">{batch.rows_total}</span>
                                <span className="import-count__label">{t('import.count.total', 'rows in the sheet')}</span>
                            </div>
                            <div className="import-count import-count--ok">
                                <span className="import-count__value">{batch.rows_accepted}</span>
                                <span className="import-count__label">{t('import.count.accepted', 'can be written')}</span>
                            </div>
                            <div className="import-count import-count--bad">
                                <span className="import-count__value">{batch.rows_rejected}</span>
                                <span className="import-count__label">{t('import.count.rejected', 'refused')}</span>
                            </div>
                        </div>

                        {rejections.length > 0 && (
                            <React.Fragment>
                                <h3 className="import-card__subtitle">{t('import.refused', 'Refused rows')}</h3>
                                <div className="table-responsive">
                                    <table className="table table-sm">
                                        <thead>
                                        <tr>
                                            <th>{t('import.th.line', 'Line')}</th>
                                            <th>{t('import.th.why', 'Why it was refused')}</th>
                                            <th>{t('import.th.row', 'What the row said')}</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {rejections.map((row) => (
                                            <tr key={row.line}>
                                                <td>{row.line}</td>
                                                <td>{t(row.reason_key || '', row.reason, row.reason_params || undefined)}</td>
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
                                {committing ? t('import.writing', 'Writing...') : t('import.write', 'Write the {n} accepted rows', {n: batch.rows_accepted})}
                            </button>
                            <span className="import-actions__note">
                                {t('import.actions.note', 'Nothing has been written yet. The refused rows are left out.')}
                            </span>
                        </div>
                    </section>
                )}

                {done && (
                    <section className="import-card import-card--done">
                        <h2 className="import-card__title">{t('import.written', 'Written')}</h2>
                        <p>
                            {t('import.written.body', '{accepted} rows are in the warehouse. {rejected} rows of the sheet were refused and left out. The reports read the new rows now.', {accepted: done.rows_accepted, rejected: done.rows_rejected})}
                        </p>
                    </section>
                )}
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
