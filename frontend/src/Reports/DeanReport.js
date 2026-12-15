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

export default class Deanreport extends Component {
    state = {
        Doctors: [],
        loading: true
    }

    async componentDidMount() {
        const res = await axios.get(`${API_BASE}/api/Reports/DeanReport`);
        // console.log(res);
        if (res.status === 200) {
            this.setState({
                Doctors: res.data.Doctors,
                loading: false
            });

        }
    }

    render(){

        if (this.state.loading) {
            return <h4>Loading Doctors Data...</h4>
        }
        return (
            <React.Fragment>
                <Navbar/>
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
            <div className="container">
                <div className="row">
                    <div className="col-sm-12">
                        <Table className="w-75 ms-5" striped bordered hover responsive="sm">
                            <thead>
                            <tr style={{
                                backgroundColor: '#7A83DF'}}>
                                <th>Course Name</th>
                                <th>Doctor Name</th>
                                <th>Year</th>
                                <th>Average Of Grades</th>

                            </tr>
                            </thead>
                            <tbody>

                            {
                                this.state.Doctors.map((item) =>
                                    <>
                                        <tr>
                                            <td> {item.CourseName}</td>
                                            <td>{item.DrName}</td>
                                            <td>{item.Year}</td>
                                            <td>{item.AverageOfGrades}</td>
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