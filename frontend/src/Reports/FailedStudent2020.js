import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
import Navbar from "../Navbar/Horizontal";
import {Route, Routes} from "react-router-dom";
import Home from "../pages";
import About from "../pages/about";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages2/Reports";
import TechnicalTeam from "../pages2/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";

export default class FailedStudent2020 extends Component {
    state = {
        Students: [],
        loading: true

    }
    async componentDidMount() {
        const res = await axios.get(`${API_BASE}/api/Reports/FailedStudent2020`);
        console.log(res);
        if (res.status === 200) {
            this.setState({
                Students: res.data.Students,
                loading: false
            });
        }
    }
    render() {
        if (this.state.loading) {
            return <h4>Loading Data...</h4>
        }
        return (
            <React.Fragment>
                <Navbar/>
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
                <div className="container pt-5">
                    <div className="row">
                        <div className="col-sm-12">
                            <Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr  style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th>FUll Name</th>
                                    <th>Failed Course</th>
                                    <th>Final Grade</th>
                                    {/*<th>Year</th>*/}
                                    <th>Hours</th>
                                </tr>
                                </thead>
                                <tbody>

                                {
                                    this.state.Students.map((item) =>
                                        <>
                                            <tr>
                                                <td>{item.FullName}</td>
                                                <td>{item.CourseName}</td>
                                                <td>{item.FinalGrade}</td>
                                                {/*<td>{item.Year}</td>*/}
                                                <td>{item.CreditHours}</td>
                                            </tr>
                                        </>
                                    )

                                }
                                </tbody>
                            </Table>
                        </div>
                    </div>
                </div>
                <Navbar2/>
                <Routes>
                    <Route path='/Reports' exact component={< Reports />} />
                    <Route path='/Reports/Report1' exact component={< Report1 />} />
                    <Route path='/Reports/Report2' exact component={< Report2 />} />
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam />} />
                </Routes>
            </React.Fragment>
        );
    }
}