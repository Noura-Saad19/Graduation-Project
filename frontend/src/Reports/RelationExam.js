import API_BASE from '../api';
import {doctorCourses} from '../courses';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table';
import Navbar from "../Navbar/Horizontal/Navbar";
import PageIntro from "../components/PageIntro";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import {translate as tr} from '../i18n';

// How a course's marks are spread over the exam types: for the chosen course, how
// many students sat each type and what they averaged.
export default class RelationExam extends Component {
    state = {
        course: "",
        rows: [],
        loading: false,
        error: false,
        shown: false,
    }

    async show(course) {
        if (!course) {
            return;
        }

        this.setState({course, loading: true, error: false});

        try {
            const res = await axios.post(`${API_BASE}/api/Dashboard/relationExamType`, {course1: course});
            const rows = (res.data && res.data.chart1) || [];

            this.setState({
                rows: rows.map(row => ({
                    examType: row.exam_type,
                    // avgFinalWork is the number of students who sat the type with a
                    // final mark above 18, whatever its name says; the average is
                    // the field beside it.
                    students: Number(row.avgFinalWork),
                    average: Number(row.avgFinalMark),
                })),
                loading: false,
                shown: true,
            });
        } catch (e) {
            this.setState({error: true, loading: false, shown: true});
        }
    }

    render() {
        const courses = doctorCourses();

        return (
            <React.Fragment>
                <Navbar/>
                <PageIntro
                    k="reports.relationExam"
                    title="Exam types and marks"
                    summary="For one course: how many students sat each exam type and the average final mark that exam type produced. It answers whether the way a course is examined lines up with how its students do."
                    columns={[['Exam type', "The kind of exam recorded for the course."], ['Students', "How many students sat that exam type."], ['Average final mark', "The mean final mark of those students, out of 100."]]}
                    takeaway="An exam type with a much lower average than the others, or with very few students, is worth a look before the next term’s timetable is set."
                />
                <Routes>
                    <Route path='/sendEmail' element={< Home/>}/>
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard/>}/>
                    <Route path='/about' element={< About/>}/>
                </Routes>
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12">
                            <h3 className="mt-4 mb-2">Exam types and marks</h3>
                            <p className="text-muted mb-4">
                                For the course you pick: how many students sat each exam type, and what they averaged.
                            </p>

                            {courses.length === 0
                                ? <div className="chart-state">This account teaches no course yet, so there is nothing to show.</div>
                                : <div className="d-flex flex-wrap gap-2 mb-4">
                                    <select
                                        className="form-select"
                                        style={{maxWidth: '320px'}}
                                        value={this.state.course}
                                        onChange={e => this.show(e.target.value)}
                                    >
                                        <option value="">{tr('common.chooseCourse', 'Choose a course')}</option>
                                        {courses.map(course => (
                                            <option key={course.course_name} value={course.course_name}>{course.course_name}</option>
                                        ))}
                                    </select>
                                </div>
                            }

                            {this.state.loading && <p className="text-muted">Loading...</p>}

                            {this.state.error &&
                                <div className="chart-state chart-state--failed">
                                    The marks could not be loaded. Check that the API is running and try again.
                                </div>
                            }

                            {!this.state.loading && !this.state.error && this.state.shown && this.state.rows.length === 0 &&
                                <p className="text-muted">No marks are recorded for this course.</p>
                            }

                            {this.state.rows.length > 0 &&
                                <Table striped bordered hover responsive="sm">
                                    <thead>
                                    <tr style={{backgroundColor: '#5C66D0'}}>
                                        <th>Exam type</th>
                                        <th className="text-end">{tr('hdr.students', 'Students')}</th>
                                        <th className="text-end">Average final mark</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {this.state.rows.map(row => (
                                        <tr key={row.examType}>
                                            <td>{row.examType}</td>
                                            <td className="text-end">{row.students.toLocaleString()}</td>
                                            <td className="text-end">{row.average.toFixed(1)}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </Table>
                            }
                        </div>
                    </div>
                </div>
                <Navbar2/>
            </React.Fragment>
        );
    }
}
