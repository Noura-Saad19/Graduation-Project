import React, {useEffect, useState} from 'react';
import axios from 'axios';
import API_BASE from '../api';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import './ExamDifficulty.css';
import {translate as tr} from '../i18n';

/**
 * Which kinds of exam end in lower marks.
 *
 * The warehouse records the kind of exam a course ended with and the mark each
 * student earned, so a type and a level can be compared. It records nothing per
 * question, so this page cannot say which question was hard, and it says that
 * out loud instead of leaving a reader to assume otherwise.
 *
 * Every row carries the number of students it was computed over. A row under the
 * threshold is marked as thin evidence rather than dropped: dropping it would
 * hide a kind of exam that is rare, and averaging it in silently would let a few
 * dozen students speak for the college.
 */
export default function ExamDifficulty() {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let live = true;

        axios.get(`${API_BASE}/api/Analysis/exam-difficulty`)
            .then((response) => { if (live) setData(response.data); })
            .catch(() => { if (live) setError('The analysis could not be read. Check that the API is running, then reload.'); })
            .finally(() => { if (live) setLoading(false); });

        return () => { live = false; };
    }, []);

    const bar = (value) => Math.max(2, Math.min(100, value));

    return (
        <React.Fragment>
            <Navbar/>

            <main className="page-shell difficulty-page">
                {/* The text on this page is English only for now, so it keeps its own
                    direction inside an Arabic page: an English sentence read right to
                    left with its full stop at the start is a broken sentence, not a
                    translation. */}
                <div className="english-block" dir="ltr">
                <PageIntro
                    title="Exam type and level: which exams end in lower marks"
                    summary="Every course in the warehouse ends with one kind of exam: a type (essay, MCQ, or a mix) and a level (easy, medium or hard). This compares the marks students actually earned under each kind."
                    columns={[
                        ['Students', 'How many student results the row is computed over.'],
                        ['Average mark', 'Year work plus final work, averaged over those results, out of 100.'],
                        ['Pass rate', 'The share of those results at or above the pass mark.'],
                        ['Against the average', 'How far this kind sits from the college average, in marks.'],
                    ]}
                    takeaway="The warehouse holds marks per student per course, not per question, so this says which kinds of exam end in lower marks and cannot say which question caused it. A row with few students is marked, because a small group is not the college."
                />

                {error && <p className="difficulty-error" role="alert">{error}</p>}

                {data && (
                    <React.Fragment>
                        <p className="difficulty-summary">
                            Across <strong>{data.college.students.toLocaleString()}</strong> student results the
                            college average is <strong>{data.college.average_mark.toFixed(1)}</strong>, with{' '}
                            <strong>{data.college.pass_rate.toFixed(1)}%</strong> at or above the pass mark.
                            {data.scoped ? ' Your own courses only.' : ''}
                        </p>

                        {data.spread < 2 && (
                            <p className="difficulty-close">
                                The kinds sit within <strong>{data.spread.toFixed(1)}</strong> mark of each other from
                                the lowest average to the highest. That is too close to call a difference on this data:
                                the order of these rows is a ranking of rounding, not a finding about the exams.
                            </p>
                        )}

                        <div className="difficulty-frame">
                            <table className="difficulty-table">
                                <thead>
                                <tr>
                                    <th>Exam type</th>
                                    <th>Level</th>
                                    <th className="text-end">{tr('hdr.students', 'Students')}</th>
                                    <th>Average mark</th>
                                    <th className="text-end">Pass rate</th>
                                    <th className="text-end">Against the average</th>
                                </tr>
                                </thead>
                                <tbody>
                                {data.kinds.map((kind) => (
                                    <tr key={kind.exam_type + kind.exam_level}>
                                        <th scope="row">{kind.exam_type}</th>
                                        <td>{kind.exam_level}</td>
                                        <td className="text-end">
                                            {kind.students.toLocaleString()}
                                            {kind.thin_evidence && (
                                                <span className="difficulty-thin" title={'Fewer than ' + data.thin_evidence_below + ' students: thin evidence'}>
                                                    thin
                                                </span>
                                            )}
                                        </td>
                                        <td className="difficulty-mark">
                                            <span className="difficulty-bar" aria-hidden="true">
                                                <span style={{width: bar(kind.average_mark) + '%'}}/>
                                            </span>
                                            <span className="difficulty-value">{kind.average_mark.toFixed(1)}</span>
                                        </td>
                                        <td className="text-end">{kind.pass_rate.toFixed(1)}%</td>
                                        <td className="text-end">
                                            {kind.against_the_average > 0 ? '+' : ''}
                                            {kind.against_the_average.toFixed(1)}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        <p className="difficulty-note">
                            Sorted from the lowest average mark down, so the hardest kinds of exam are at the top.
                            The bar is the average mark against 100, not against the other rows.
                        </p>
                    </React.Fragment>
                )}

                {loading && !data && <p className="difficulty-note">Reading the marks...</p>}
                </div>
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
