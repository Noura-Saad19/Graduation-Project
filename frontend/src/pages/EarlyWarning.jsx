import React, {useEffect, useState} from 'react';
import axios from 'axios';
import API_BASE from '../api';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import {useI18n} from '../i18n';
import './EarlyWarning.css';
import {translate as tr} from '../i18n';
import Figure from '../components/Figure';
import SelectField from '../components/SelectField';
import {termLabel} from '../terms';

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
    const {t, lang} = useI18n();
    const [terms, setTerms] = useState([]);
    const [term, setTerm] = useState('');
    const [rules, setRules] = useState(null);
    const [scoped, setScoped] = useState(false);
    const [answer, setAnswer] = useState(null);
    const [page, setPage] = useState(1);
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
                if (live) setError(t('early.error.terms', 'The terms could not be read. Check that the API is running, then reload.'));
            });

        return () => { live = false; };
    }, []);

    useEffect(() => {
        if (term === '') return;

        let live = true;
        setLoading(true);
        setError('');

        axios.get(`${API_BASE}/api/Analysis/early-warning`, {params: {term, page}})
            .then((response) => {
                if (live) setAnswer(response.data);
            })
            .catch((e) => {
                if (!live) return;
                const status = e.response && e.response.status;
                setError(status === 404
                    ? t('early.error.noterm', 'There is no term with that id.')
                    : t('early.error.list', 'The list could not be built. Check that the API is running, then try again.'));
            })
            .finally(() => { if (live) setLoading(false); });

        return () => { live = false; };
    }, [term, page]);

    // The reason is built here rather than sent as a finished sentence by the
    // server, so it reads in the language the page is in.
    const reasonFor = (student, rules) => {
        const parts = [];

        if (student.failed >= rules.failing_courses) {
            parts.push(t('early.reason.failed', 'below the pass mark in {failed} of {courses} courses', {failed: student.failed, courses: student.courses}));
        }

        if (student.average_attendance < rules.low_attendance && student.failed >= 1) {
            parts.push(t('early.reason.attendance', 'attendance {attendance}% and a course below the pass mark', {attendance: student.average_attendance}));
        }

        return parts.join(t('early.reason.join', '; '));
    };

    const rule = answer ? answer.rules : rules;

    return (
        <React.Fragment>
            <Navbar/>

            <main className="page-shell early-page">
                <PageIntro
                    title={t('early.title', 'Early warning')}
                    summary={t('early.summary', 'Students whose term is going wrong in more than one place at once: two or more courses below the pass mark, or one below it with attendance under half.')}
                    columns={[
                        [t('hdr.courses', 'Courses'), t('early.col.courses', 'How many courses that student has in this term.')],
                        [t('early.col.below', 'Below the pass mark'), t('early.col.below.desc', 'How many of those are under the pass mark.')],
                        [t('early.col.average', 'Average mark'), t('early.col.average.desc', 'Their average over the courses of this term, out of 100.')],
                        [t('early.col.attendance', 'Attendance'), t('early.col.attendance.desc', 'Their average attendance across those courses.')],
                    ]}
                    takeaway={scoped
                        ? t('early.take.scoped', 'Your own courses only. A student here is failing in more than one place, which is why the list is short and worth acting on.')
                        : t('early.take.all', 'A student here is failing in more than one place, which is why the list is short. One course below the pass mark on its own belongs on the course report, not here.')}
                />

                {rule && (
                    <p className="early-rule">
                        {t('early.rule.before', 'A student is on this list when')}{' '}
                        <strong><bdi>{rule.failing_courses}</bdi> {t('early.rule.orMore', 'or more')}</strong>{' '}
                        {t('early.rule.middle', 'of their courses in the term are below')}{' '}
                        <strong><bdi>{rule.pass_mark}</bdi></strong>
                        {t('early.rule.orOne', ', or when one is below it and their attendance is under')}{' '}
                        <strong><bdi>{rule.low_attendance}%</bdi></strong>.
                    </p>
                )}

                <section className="early-controls" aria-label="Term">
                    <div className="early-control">
                        <SelectField
                            inputId="early-term"
                            label={t('early.term', 'Term')}
                            value={term}
                            options={terms.map((item) => ({value: String(item.id), label: termLabel(item.label, lang)}))}
                            onChange={(value) => { setPage(1); setTerm(value); }}
                            placeholder={t('early.pickTerm', 'Choose a term')}
                            isSearchable={false}
                        />
                    </div>

                    {answer && answer.summary && (
                        <p className="early-counts">
                            <strong><bdi>{answer.summary.students_at_risk.toLocaleString()}</bdi></strong>{' '}
                            {t('early.counts.atRisk', 'students at risk, out of')}{' '}
                            <strong><bdi>{answer.summary.students_in_term.toLocaleString()}</bdi></strong>{' '}
                            {t('early.counts.enrolled', 'enrolled in the term')}{' '}
                            {t('early.counts.rows', 'over')}{' '}
                            <strong><bdi>{answer.summary.rows_in_term.toLocaleString()}</bdi></strong>{' '}
                            {t('early.counts.results', 'results.')}
                        </p>
                    )}
                </section>

                {error && <p className="early-error" role="alert">{error}</p>}

                {answer && answer.students.length === 0 && !loading && (
                    <p className="early-empty">
                        {t('early.empty.before', 'No student in')} <bdi>{termLabel(answer.term.label, lang)}</bdi>{' '}
                        {t('early.empty.after', 'is below the pass mark in more than one course, or below it with attendance under')}{' '}
                        {answer.rules.low_attendance}%.
                    </p>
                )}

                {answer && answer.summary && answer.summary.capped && (
                    <p className="early-note">
                        {t('early.cap.showing', 'Showing')} {answer.summary.shown}{' '}
                        {t('early.cap.of', 'of')} <bdi>{answer.summary.students_at_risk.toLocaleString()}</bdi>
                        {t('early.cap.worstFirst', ', worst first.')}
                    </p>
                )}

                {answer && answer.summary && answer.summary.pages > 1 && (
                    <nav className="early-pager" aria-label={t('early.pager.label', 'Pages')}>
                        <button type="button" className="btn btn-sm btn-outline-secondary"
                                onClick={() => setPage(page - 1)} disabled={page <= 1 || loading}>
                            {t('early.pager.prev', 'Previous')}
                        </button>
                        <span className="early-pager__page">
                            {t('early.pager.page', 'Page')} <bdi>{answer.summary.page}</bdi> {t('early.pager.of', 'of')} <bdi>{answer.summary.pages}</bdi>
                        </span>
                        <button type="button" className="btn btn-sm btn-outline-secondary"
                                onClick={() => setPage(page + 1)} disabled={page >= answer.summary.pages || loading}>
                            {t('early.pager.next', 'Next')}
                        </button>
                    </nav>
                )}

                {answer && answer.students.length > 0 && (
                    <div className={loading ? 'early-frame early-frame--loading' : 'early-frame'}>
                        <table className="early-table">
                            <thead>
                            <tr>
                                <th>{t('early.th.student', 'Student')}</th>
                                <th>{tr('hdr.courses', 'Courses')}</th>
                                <th>{t('early.col.below', 'Below the pass mark')}</th>
                                <th>{t('early.col.average', 'Average mark')}</th>
                                <th>{t('early.col.attendance', 'Attendance')}</th>
                                <th>{t('early.th.why', 'Why they are here')}</th>
                            </tr>
                            </thead>
                            <tbody>
                            {answer.students.map((student) => (
                                <tr key={student.student_id}>
                                    <th scope="row">
                                        <span className="early-name">{student.name}</span>
                                        <span className="early-id">{student.student_id}</span>
                                        <span className="early-reason-inline">{reasonFor(student, answer.rules)}</span>
                                    </th>
                                    <td>{student.courses}</td>
                                    <td><Figure value={student.failed}/></td>
                                    <td><Figure value={student.average_mark} decimals={1}/></td>
                                    <td><Figure value={student.average_attendance} suffix="%"/></td>
                                    <td className="early-reasons">{reasonFor(student, answer.rules)}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {loading && !answer && <p className="early-note">{t('early.loading', 'Reading the term...')}</p>}
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
