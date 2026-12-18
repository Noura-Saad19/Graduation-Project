import API_BASE from '../api';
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
import {Report1, Report2, Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import {translate as tr} from '../i18n';

export default class FailedStudent extends Component {
    state = {
        error: false,
        StudentFailed: [],
        loading: true
    }

    async componentDidMount() {
        try {
            const res = await axios.get(`${API_BASE}/api/Reports/StudentFailed`);
            console.log(res);
            if (res.status === 200) {
                this.setState({
                    StudentFailed: res.data.StudentFailed,
                    loading: false
                });

            }

        } catch (e) {
            // The API is down or answered with an error: say so, instead of
            // leaving the page on its loading message for ever.
            this.setState({error: true, loading: false});
        }

    }

    render() {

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
        return (
            <React.Fragment>
                <Navbar/>
                <PageIntro
                    k="reports.failedCount"
                    title="How many students failed each course"
                    summary="A count per course of the students who failed it, across the whole warehouse. It is the shortest way to see which courses carry the failures."
                    columns={[['Course Name', "The course."], ['NoStudentsFailed', "How many students failed that course in total."]]}
                    takeaway="The top of this list is where the quality office should spend its time; a course with a handful of failures is not the same problem as one with hundreds."
                />
                <Routes>
                    <Route path='/sendEmail' element={< Home/>}/>
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard/>}/>
                    <Route path='/about' element={< About/>}/>
                </Routes>
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12">
                            <PagedTable rows={this.state.StudentFailed}>{rows => (
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th>{tr('hdr.course_name', 'Course Name')}</th>
                                    <th className="text-center">{tr('hdr.failed_count', 'NoStudentsFailed')}</th>


                                </tr>
                                </thead>
                                <tbody>

                                {
                                    rows.map((item) =>
                                        <>
                                            <tr>
                                                <td> {item.course_name}</td>
                                                <td className="text-center">{item.NoStudentsFailed}</td>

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
                    <Route path='/Reports' exact component={< Reports/>}/>
                    <Route path='/Reports/Report1' exact component={< Report1/>}/>
                    <Route path='/Reports/Report2' exact component={< Report2/>}/>
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam/>}/>
                </Routes>
            </React.Fragment>
        );
    }
}