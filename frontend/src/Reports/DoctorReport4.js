import API_BASE from '../api';
import {doctorCourses} from '../courses';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
import PagedTable from "../components/PagedTable";
import Navbar from "../Navbar/Horizontal/Navbar";
import PageIntro from "../components/PageIntro";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import {translate as tr} from '../i18n';

export default class DoctorReport4 extends Component {

    constructor(props) {
        super(props);
        this.state = {
        error: false,
            failure: '',
            course:"",
            Courses:[]
        }
        this.handleClick = this.handleClick.bind(this);
    }


    async handleClick(value) {
        // Every state this leaves behind names the course, so a click that comes
        // back empty says which course came back empty instead of leaving the
        // table blank under a page that looks like it worked.
        this.setState({course: value, failure: '', Courses: []});

        try {
            const response = await axios.post(`${API_BASE}/api/Reports/DoctorReport2`, {course: value});
            const rows = (response.data && response.data.data) || [];

            this.setState({
                Courses: rows,
                failure: rows.length === 0
                    ? `No student results are recorded for ${value} yet. The course exists, but the warehouse has no rows against it.`
                    : '',
            });
        } catch (e) {
            const status = e.response && e.response.status;

            this.setState({
                Courses: [],
                failure: status === 403
                    ? tr('report.error.forbidden', 'Your account may not read {course}.', {course: value})
                    : tr('report.error.results', 'The results for {course} could not be loaded. Check that the API is running, then pick the course again.', {course: value}),
            });
        }
    }
    render(){

        if (this.state.error) {
            return (
                <React.Fragment>
                    <Navbar/>
                    <div className="container">
                        <div className="chart-state chart-state--failed">
                            {tr('report.error.load', 'This report could not be loaded. Check that the API is running, then reload the page.')}
                        </div>
                    </div>
                    <Navbar2/>
                </React.Fragment>
            );
        }

        if (this.state.loading) {
            return <h4>{tr('common.loading', 'Loading Data...')}</h4>
        }
        var k = JSON.parse(localStorage.getItem("c"));
        const courses = doctorCourses();
        return (
            <React.Fragment>
                <Navbar/>
                <PageIntro
                    k="reports.doctorAttendance"
                    title="Student performance against attendance, in one course"
                    summary="Pick a course on the left. One row per student: the mark they earned and how much of the course they attended. Nothing is averaged here, so the row-to-row pattern is the point."
                    columns={[['Student Performance', "That student’s final mark, year work plus final exam, out of 100."], ['Attendance Percentage', "The share of sessions that student attended, as a percentage."]]}
                    takeaway="Look down the attendance column against the marks: students who attended less than about two thirds of the course are where the failures concentrate."
                />
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
                <div className="container">
                    {this.state.failure && (
                        <p className="alert alert-warning" role="status">{this.state.failure}</p>
                    )}
                    <div className="row pt-5">
                        <div className="col-sm-3">

                            <Table className="w-75 " striped bordered hover responsive="sm">
                                <thead>
                                <tr style={{
                                    backgroundColor: '#5C66D0', textAlign: "center"
                                }}>
                                    <th>{tr('hdr.courses', 'Courses')}</th>
                                </tr>
                                </thead>
                                <tbody>
                                {courses.map((course) => (
                                    <tr key={course.course_name}>
                                        <td>
                                            <a name="course"
                                               onClick={this.handleClick.bind(this, course.course_name)}
                                            >
                                                {course.course_name}
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </Table>

                        </div>
                        <div className="col-sm-9 ">
                            <PagedTable rows={this.state.Courses}>{rows => (
<Table className="w-75 " striped bordered hover responsive="sm">
                                <thead>
                                <tr style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th className="text-end">{tr('hdr.student_performance', 'Student Performance')}</th>
                                    <th className="text-end">{tr('hdr.attendance_percentage', 'Attendance Percentage')}</th>


                                </tr>
                                </thead>
                                <tbody>

                                {
                                    rows.map((item) =>
                                        <>
                                            <tr>
                                                <td className="text-end"> {item.StudentsPerformance}</td>
                                                <td className="text-end">{item.attendance_percentage}%</td>


                                            </tr>
                                        </>
                                    )

                                }
                                </tbody>
                            </Table>)}</PagedTable>
                        </div>
                    </div>
                </div>
                <Navbar2/>
                <Routes>
                    <Route path='/Reports' exact component={< Reports />} />
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam />} />
                </Routes>
            </React.Fragment>
        );
    }
}