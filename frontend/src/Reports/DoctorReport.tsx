import type {NoProps, TeachingAssistantScoreRow} from "../reportTypes";
import API_BASE from '../api';
import {doctorCourses} from '../courses';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
import PagedTable from "../components/PagedTable";
import Navbar from "../Navbar/Horizontal/Navbar";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";

type DoctorReportState = {error: boolean; course: string; Courses: TeachingAssistantScoreRow[]; loading?: boolean};

export default class DoctorReport extends Component<NoProps, DoctorReportState> {

    constructor(props: NoProps) {
        super(props);
        this.state = {
        error: false,
            course:"",
            Courses:[]
        }
        this.handleClick = this.handleClick.bind(this);
    }


    async handleClick(value: string) {
        try {
            const Datas = {
                course: value,
            };
            console.log(Datas);

            const response= await axios.post<{data: TeachingAssistantScoreRow[]}>(`${API_BASE}/api/Reports/DoctorReport`, Datas);
            console.log(response);
            this.setState({
                    Courses: response.data.data,
                    loading: false
                });
                console.log(response.data.data);
        } catch (e) {
            this.setState({error: true, loading: false});
        }

    }
    render(){

        if (this.state.error) {
            return (
                <React.Fragment>
                    <Navbar/>
                    <div className="container">
                        <div className="chart-state chart-state--failed">
                            This report could not be loaded. Check that the API is running, then reload the page.
                        </div>
                    </div>
                    <Navbar2/>
                </React.Fragment>
            );
        }

        if (this.state.loading) {
            return <h4>Loading Data...</h4>
        }
        var k = JSON.parse(localStorage.getItem("c") ?? "null");
        const courses = doctorCourses();
        return (
            <React.Fragment>
                <Navbar/>
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' />
                    <Route path='/about' element={< About />} />
                </Routes>
                <div className="container">
                    <div className="row pt-5">
                        <div className="col-sm-3">

                            <Table className="w-75 " striped bordered hover responsive="sm">
                                <thead>
                                <tr style={{
                                    backgroundColor: '#5C66D0', textAlign: "center"
                                }}>
                                    <th>Courses</th>
                                </tr>
                                </thead>
                                <tbody>
                                {courses.map((course) => (
                                    <tr key={course.course_name}>
                                        <td>
                                            <a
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
                                    <th>TA Name</th>
                                    <th>TA FeedBack</th>
                                    <th className="text-end">Student Performance</th>


                                </tr>
                                </thead>
                                <tbody>

                                {
                                    rows.map((item) =>
                                        <>
                                            <tr>
                                                <td> {item.ta_name}</td>
                                                <td>{item.TaFeedback}</td>
                                                <td className="text-end">{item.StudentsPerformance}</td>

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
                    <Route path='/Reports' />
                    <Route path='/Reports/Report1' />
                    <Route path='/Reports/Report2' />
                    <Route path='/TechnicalTeam' />
                </Routes>
            </React.Fragment>
        );
    }
}