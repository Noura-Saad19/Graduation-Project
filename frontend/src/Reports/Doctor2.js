import {appUrl, publicAsset} from "../appPaths";
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
import Navbar from "../Navbar/Horizontal/Navbar";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import { Card} from "react-bootstrap";
import Doctor from "./Doctor";
// import images from "../images/doctor.jpg"
export default class Doctor2 extends Component {
    render(){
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
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />
                                <Card.Body>
                                    <Card.Title>Performance of TA And Student In Specific Course</Card.Title>
                                    <Card.Text>
                                        This Report will show you the Performance of TA And Student In Specific Course
                                    </Card.Text>
                                    <a href={appUrl("/Reports/DoctorReport2")} className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />
                                <Card.Body>
                                    <Card.Title>Performance of Student Based On Attendance Percentage In Specific Course</Card.Title>
                                    <Card.Text>
                                        This Report will show you the Performance of Student Based On Attendance Percentage In Specific Course
                                    </Card.Text>
                                    <a href={appUrl("/Reports/DoctorReport3")} className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />
                                <Card.Body>
                                    <Card.Title>Performance of Student In Specific Course And Department</Card.Title>
                                    <Card.Text>
                                        This Report will show you the Performance of Student In Specific Course And Department
                                    </Card.Text>
                                    <a href={appUrl("/Reports/DoctorReport5")} className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                    </div>

                </div>
                <Navbar2/>
                <Routes>
                    <Route path='/Doctor' exact component={< Doctor />} />
                    <Route path='/Reports/Report1' exact component={< Report1 />} />
                    <Route path='/Reports/Report2' exact component={< Report2 />} />
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam />} />
                </Routes>
            </React.Fragment>
        );
    }
}