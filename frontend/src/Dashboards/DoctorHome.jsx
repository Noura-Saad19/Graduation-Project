import React, {useEffect, useState} from 'react';
import axios from 'axios';
import API_BASE from '../api';
import {doctorCourses} from '../courses';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import ChartFrame from '../components/ChartFrame';
import Meter from '../components/Meter';
import BarList from '../components/BarList';
import {ChartLoading, ChartFailed} from '../Charts/ChartStates';
import {useI18n} from '../i18n';
import './DoctorHome.css';

/**
 * The doctor's dashboard: one course at a time.
 *
 * The page used to be a chart with an empty box and three figures reading "n/a",
 * with nothing to say which course they belonged to or why a figure was empty.
 * Now the course is chosen at the top, the three figures are averages for that
 * course, and a figure the warehouse has no rows for says so in words instead of
 * printing "n/a" on its own.
 */
export default function DoctorHome() {
    const {t} = useI18n();
    const courses = doctorCourses().map((course) => course.course_name);
    const [course, setCourse] = useState(courses[0] || '');
    const [figures, setFigures] = useState({loading: true, error: '', student: null, ta: null, attendance: null});
    const [exams, setExams] = useState({loading: true, error: '', rows: []});

    useEffect(() => {
        if (!course) {
            setFigures({loading: false, error: '', student: null, ta: null, attendance: null});
            setExams({loading: false, error: '', rows: []});
            return;
        }

        let live = true;
        setFigures({loading: true, error: '', student: null, ta: null, attendance: null});
        setExams({loading: true, error: '', rows: []});

        const post = (path) => axios.post(`${API_BASE}/api/Dashboard/${path}`, {course1: course});

        Promise.all([
            post('studentPerformanceForCourse'),
            post('TAPerformanceForCourse'),
            post('attendancePercentageForCourse'),
        ]).then(([student, ta, attendance]) => {
            if (!live) return;
            setFigures({
                loading: false,
                error: '',
                student: student.data.Studentper,
                ta: ta.data.TAper,
                attendance: attendance.data.Attendper,
            });
        }).catch(() => {
            if (!live) return;
            setFigures({
                loading: false,
                error: t('doctorHome.figuresError', 'The figures for {course} could not be loaded. Check that the API is running, then pick the course again.', {course}),
                student: null, ta: null, attendance: null,
            });
        });

        post('relationExamType').then((res) => {
            if (!live) return;
            setExams({loading: false, error: '', rows: (res.data && res.data.chart1) || []});
        }).catch(() => {
            if (!live) return;
            setExams({
                loading: false,
                error: t('doctorHome.examsError', 'The exam types for {course} could not be loaded.', {course}),
                rows: [],
            });
        });

        return () => { live = false; };
    }, [course]);

    const missing = t('doctorHome.noStudentRows', 'The warehouse has no rows for this course yet, so there is nothing to average.');

    return (
        <React.Fragment>
            <Navbar/>

            <main className="doctor-home">
                <PageIntro
                    title={t('doctorHome.title', 'My courses')}
                    summary={t('doctorHome.summary', 'Everything here is about one of the courses you teach. Pick the course at the top and the three figures and the chart below follow it.')}
                    columns={[
                        [t('doctorHome.col1', 'Students\' average final mark'), t('doctorHome.col1Body', 'Year work plus the final exam, averaged over every student in the course, out of 100.')],
                        [t('doctorHome.col2', 'Teaching assistant score'), t('doctorHome.col2Body', 'The average score students gave the assistant who taught the course, as a percentage.')],
                        [t('doctorHome.col3', 'Attendance'), t('doctorHome.col3Body', 'The average share of sessions attended by the students in the course, as a percentage.')],
                    ]}
                    takeaway={t('doctorHome.takeaway', 'A course where the marks and the attendance both sit low is a course to raise with the teaching assistant; a course where only the scores are low is a question about how it is taught.')}
                />

                {courses.length === 0 ? (
                    <p className="doctor-home__notice">
                        {t('doctorHome.noCourses', 'The account this page is signed in with is not down as teaching any course in the warehouse, so there is nothing to show. An administrator can check the teaching records for this account.')}
                    </p>
                ) : (
                    <section className="doctor-home__card">
                        <label className="doctor-home__label" htmlFor="doctor-course">{t('doctorHome.course', 'Course')}</label>
                        <select
                            id="doctor-course"
                            className="form-select doctor-home__select"
                            value={course}
                            onChange={(event) => setCourse(event.target.value)}
                        >
                            {courses.map((name) => (
                                <option key={name} value={name}>{name}</option>
                            ))}
                        </select>

                        {figures.loading && <ChartLoading/>}
                        {!figures.loading && figures.error && <ChartFailed/>}
                        {!figures.loading && figures.error && <p className="doctor-home__notice">{figures.error}</p>}

                        {!figures.loading && !figures.error && (
                            <div className="doctor-home__figures">
                                {figures.student === null
                                    ? <p className="doctor-home__notice">{missing}</p>
                                    : <Meter label={t('doctorHome.col1', 'Students\' average final mark')} value={figures.student}/>}
                                {figures.ta === null
                                    ? <p className="doctor-home__notice">{t('doctorHome.noTa', 'No teaching assistant scores are recorded for this course.')}</p>
                                    : <Meter label={t('doctorHome.col2', 'Teaching assistant score')} value={figures.ta}/>}
                                {figures.attendance === null
                                    ? <p className="doctor-home__notice">{t('doctorHome.noAttendance', 'No attendance is recorded for this course.')}</p>
                                    : <Meter label={t('doctorHome.col3', 'Attendance')} value={figures.attendance}/>}
                            </div>
                        )}
                    </section>
                )}

                {course && (
                    <section className="doctor-home__card">
                        {exams.loading && <ChartLoading/>}
                        {!exams.loading && exams.error && <ChartFailed/>}
                        {!exams.loading && !exams.error && exams.rows.length === 0 && (
                            <p className="doctor-home__notice">
                                {t('doctorHome.noExams', 'No exam results are recorded for {course}, so there is no exam-type breakdown to draw.', {course})}
                            </p>
                        )}
                        {!exams.loading && !exams.error && exams.rows.length > 0 && (
                            <ChartFrame
                                title={t('doctorHome.examTitle', 'Average final mark by exam type')}
                                description={t('doctorHome.examDesc', 'For {course}: the average final mark of the students who sat each exam type.', {course})}
                                unit={t('doctorHome.examUnit', 'Each bar is an average final mark out of 100.')}
                            >
                                <BarList
                                    max={100}
                                    rows={exams.rows.map((row) => ({
                                        label: String(row.exam_type),
                                        value: Number(row.avgFinalMark),
                                        display: Number(row.avgFinalMark).toFixed(1),
                                    }))}
                                    unitLabel={t('doctorHome.examScale', 'Average final mark, 0 to 100.')}
                                />
                            </ChartFrame>
                        )}
                    </section>
                )}
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
