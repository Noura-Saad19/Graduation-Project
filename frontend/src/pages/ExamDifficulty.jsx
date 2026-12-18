import React, {useEffect, useState} from 'react';
import axios from 'axios';
import API_BASE from '../api';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import {useI18n} from '../i18n';
import './ExamDifficulty.css';
import {translate as tr} from '../i18n';
import Figure from '../components/Figure';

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
    const {t} = useI18n();
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let live = true;

        axios.get(`${API_BASE}/api/Analysis/exam-difficulty`)
            .then((response) => { if (live) setData(response.data); })
            .catch(() => { if (live) setError(t('exam.error', 'The analysis could not be read. Check that the API is running, then reload.')); })
            .finally(() => { if (live) setLoading(false); });

        return () => { live = false; };
    }, []);

    // Exam types and levels are a closed vocabulary, so they read in the page's
    // language; the numbers are numbers.
    const valueLabel = (label) => t('value.' + label, label);

    const bar = (value) => Math.max(2, Math.min(100, value));

    return (
        <React.Fragment>
            <Navbar/>

            <main className="page-shell difficulty-page">
                <PageIntro
                    title={t('exam.title', 'Exam type and level: which exams end in lower marks')}
                    summary={t('exam.summary', 'Every course in the warehouse ends with one kind of exam: a type (essay, MCQ, or a mix) and a level (easy, medium or hard). This compares the marks students actually earned under each kind.')}
                    columns={[
                        [t('exam.col.students', 'Students'), t('exam.col.students.desc', 'How many student results the row is computed over.')],
                        [t('exam.col.average', 'Average mark'), t('exam.col.average.desc', 'Year work plus final work, averaged over those results, out of 100.')],
                        [t('exam.col.pass', 'Pass rate'), t('exam.col.pass.desc', 'The share of those results at or above the pass mark.')],
                        [t('exam.col.against', 'Difference from the average'), t('exam.col.against.desc', "The gap between this kind's average and the college average, in marks: a positive value is above it, a negative one below.")],
                    ]}
                    takeaway={t('exam.takeaway', 'The warehouse holds marks per student per course, not per question, so this says which kinds of exam end in lower marks and cannot say which question caused it. A row with few students is marked, because a small group is not the college.')}
                />

                {error && <p className="difficulty-error" role="alert">{error}</p>}

                {data && (
                    <React.Fragment>
                        <p className="difficulty-summary">
                            {t('exam.summary.across', 'Across')}{' '}
                            <strong>{data.college.students.toLocaleString()}</strong>{' '}
                            {t('exam.summary.results', 'student results the college average is')}{' '}
                            <strong>{data.college.average_mark.toFixed(1)}</strong>
                            {t('exam.summary.with', ', with')}{' '}
                            <strong>{data.college.pass_rate.toFixed(1)}%</strong>{' '}
                            {t('exam.summary.above', 'at or above the pass mark.')}
                            {data.scoped ? ' ' + t('exam.summary.scoped', 'Your own courses only.') : ''}
                        </p>

                        {data.spread < 2 && (
                            <p className="difficulty-close">
                                {t('exam.close.before', 'The kinds sit within')}{' '}
                                <strong>{data.spread.toFixed(1)}</strong>{' '}
                                {t('exam.close.after', 'mark of each other from the lowest average to the highest. That is too close to call a difference on this data: the order of these rows is a ranking of rounding, not a finding about the exams.')}
                            </p>
                        )}

                        <div className="difficulty-frame">
                            <table className="difficulty-table">
                                <thead>
                                <tr>
                                    <th>{t('exam.th.type', 'Exam type')}</th>
                                    <th>{t('exam.th.level', 'Level')}</th>
                                    <th>{tr('hdr.students', 'Students')}</th>
                                    <th>{t('exam.col.average', 'Average mark')}</th>
                                    <th>{t('exam.col.pass', 'Pass rate')}</th>
                                    <th>{t('exam.col.against', 'Difference from the average')}</th>
                                </tr>
                                </thead>
                                <tbody>
                                {data.kinds.map((kind) => (
                                    <tr key={kind.exam_type + kind.exam_level}>
                                        <th scope="row" className="difficulty-label" title={valueLabel(kind.exam_type)}>
                                            {valueLabel(kind.exam_type)}
                                        </th>
                                        <td className="difficulty-label" title={valueLabel(kind.exam_level)}>
                                            {valueLabel(kind.exam_level)}
                                        </td>
                                        <td>
                                            <Figure value={kind.students.toLocaleString()}/>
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
                                            <Figure value={kind.average_mark} decimals={1}/>
                                        </td>
                                        <td><Figure value={kind.pass_rate} decimals={1} suffix="%"/></td>
                                        <td>
                                            <Figure value={kind.against_the_average} decimals={1}/>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>

                        <p className="difficulty-note">
                            {t('exam.note', 'Sorted from the lowest average mark down, so the hardest kinds of exam are at the top. The bar is the average mark against 100, not against the other rows. Difference from the average is this row\'s average minus the college average, in marks: positive is above it, negative below.')}
                        </p>
                    </React.Fragment>
                )}

                {loading && !data && <p className="difficulty-note">{t('exam.loading', 'Reading the marks...')}</p>}
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
