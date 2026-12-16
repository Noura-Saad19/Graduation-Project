import {appUrl, publicAsset} from "../appPaths";
import React, {Component} from "react";
import Navbar from "../Navbar/Horizontal/Navbar";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import {Card} from "react-bootstrap";

export default class Dean extends Component {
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
                                    <Card.Title>Average Of Grades For Specific Course</Card.Title>
                                    <Card.Text>
                                        This Report will show you the average of grade for course at specific year
                                    </Card.Text>
                                    <a href={appUrl("/Reports/DeanReport")} className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />
                                <Card.Body>
                                    <Card.Title >Getting failed students in all years </Card.Title>
                                    <Card.Text>
                                        This Report will show you students who failed in courses
                                    </Card.Text>
                                    <a href={appUrl("/Reports/QAReport")} className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />
                                <Card.Body>
                                    <Card.Title >Number Of Failed Students In Specific Course</Card.Title>
                                    <Card.Text>
                                        This Report will show you the Number of students that are failed
                                    </Card.Text>
                                    <a href={appUrl("/Reports/FailedStudent")} className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                    </div>


                </div>
                <Navbar2/>
                <Routes>
                    <Route path='/Dean' exact component={< Dean />} />
                    <Route path='/Reports/Report1' exact component={< Report1 />} />
                    <Route path='/Reports/Report2' exact component={< Report2 />} />
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam />} />
                </Routes>
            </React.Fragment>
        );
    }
}