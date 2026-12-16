import React, {useEffect, useState} from 'react';
import axios from 'axios';
import API_BASE from '../api';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import './EarlyWarning.css';
import {translate as tr} from '../i18n';

/**
 * The students whose term is going wrong in more than one course at once.
 *
 * One course at a time is how a course is taught, but it is not how a student
 * fails: two courses below the pass mark in the same term is a different problem
 * from one, and it is the one a tutor can still do something about. This page
 * names those students for a term and says, in the row itself, what caught them.
 *
 * The rule is printed above the table rather than left in the code, because a
 * list of names with no stated rule is a list nobody can argue with. It comes
 * from the server with the answer, so the sentence and the query cannot drift.
 */
export default function EarlyWarning() {
    const [terms, setTerms] = useState([]);
    const [term, setTerm] = useState('');
    const [rules, setRules] = useState(null);
    const [scoped, setScoped] = useState(false);
    const [answer, setAnswer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let live = true;

        axios.get(`${API_BASE}/api/Analysis/early-warning/terms`)
            .then((response) => {
                if (!live) return;
                setTerms(response.data.terms);
                setRules(response.data.rules);
                setScoped(response.data.scoped);
                if (response.data.terms.length > 0) {
                    setTerm(String(response.data.terms[0].id));
                }
            })
            .catch(() => {
                if (live) setError('The terms could not be read. Check that the API is running, then reload.');
            });

        return () => { live = false; };
    }, []);

    useEffect(() => {
        if (term === '') return;

        let live = true;
        setLoading(true);
        setError('');

        axios.get(`${API_BASE}/api/Analysis/early-warning`, {params: {term}})
            .then((response) => {
                if (live) setAnswer(response.data);
            })
            .catch((e) => {
                if (!live) return;
                const status = e.response && e.response.status;
                setError(status === 404
                    ? 'There is no term with that id.'
                    : 'The list could not be built. Check that the API is running, then try again.');
            })
            .finally(() => { if (live) setLoading(false); });

        return () => { live = false; };
    }, [term]);

    const rule = answer ? answer.rules : rules;

    return (
        <React.Fragment>
            <Navbar/>

            <main className="page-shell early-page">
                {/* The text on this page is English only for now, so it keeps its own
                    direction inside an Arabic page: an English sentence read right to
                    left with its full stop at the start is a broken sentence, not a
                    translation. */}
                <div className="english-block" dir="ltr">
                <PageIntro
                    title="Early warning"
                    summary="Students whose term is going wrong in more than one place at once: two or more courses below the pass mark, or one below it with attendance under half."
                    columns={[
                        ['Courses', 'How many courses that student has in this term.'],
                        ['Below the pass mark', 'How many of those are under the pass mark.'],
                        ['Average mark', 'Their average over the courses of this term, out of 100.'],
                        ['Attendance', 'Their average attendance across those courses.'],
                    ]}
                    takeaway={scoped
                        ? 'Your own courses only. A student here is failing in more than one place, which is why the list is short and worth acting on.'
                        : 'A student here is failing in more than one place, which is why the list is short. One course below the pass mark on its own belongs on the course report, not here.'}
                />

                {rule && (
                    <p className="early-rule">
                        A student is on this list when <strong>{rule.failing_courses} or more</strong> of their
                        courses in the term are below <strong>{rule.pass_mark}</strong>, or when one is below it and
                        their attendance is under <strong>{rule.low_attendance}%</strong>.
                    </p>
                )}

                <section className="early-controls" aria-label="Term">
                    <label className="early-control">
                        <span>Term</span>
                        <select value={term} onChange={(event) => setTerm(event.target.value)}>
                            {terms.map((item) => (
                                <option key={item.id} value={item.id}>{item.label}</option>
                            ))}
                        </select>
                    </label>

                    {answer && answer.summary && (
                        <p className="early-counts">
                            <strong>{answer.summary.students_at_risk}</strong>
                            {answer.summary.capped ? ' or more' : ''} students at risk, out of{' '}
                            <strong>{answer.summary.students_in_term.toLocaleString()}</strong> enrolled in the term.
                        </p>
                    )}
                </section>

                {error && <p className="early-error" role="alert">{error}</p>}

                {answer && answer.students.length === 0 && !loading && (
                    <p className="early-empty">
                        No student in {answer.term.label} is below the pass mark in more than one course, or below it
                        with attendance under {answer.rules.low_attendance}%.
                    </p>
                )}

                {answer && answer.summary && answer.summary.capped && (
                    <p className="early-note">
                        Showing the first {answer.summary.limit}, worst first. There are more students on this list
                        than the page shows; narrow it by term to see a shorter one.
                    </p>
                )}

                {answer && answer.students.length > 0 && (
                    <div className={loading ? 'early-frame early-frame--loading' : 'early-frame'}>
                        <table className="early-table">
                            <thead>
                            <tr>
                                <th>Student</th>
                                <th className="text-end">{tr('hdr.courses', 'Courses')}</th>
                                <th className="text-end">Below the pass mark</th>
                                <th className="text-end">Average mark</th>
                                <th className="text-end">Attendance</th>
                                <th>Why they are here</th>
                            </tr>
                            </thead>
                            <tbody>
                            {answer.students.map((student) => (
                                <tr key={student.student_id}>
                                    <th scope="row">
                                        <span className="early-name">{student.name}</span>
                                        <span className="early-id">{student.student_id}</span>
                                    </th>
                                    <td className="text-end">{student.courses}</td>
                                    <td className="text-end">{student.failed}</td>
                                    <td className="text-end">{student.average_mark.toFixed(1)}</td>
                                    <td className="text-end">{student.average_attendance}%</td>
                                    <td className="early-reasons">{student.reasons.join('; ')}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {loading && !answer && <p className="early-note">Reading the term...</p>}
                </div>
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
