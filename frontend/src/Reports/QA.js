import React, {Component} from "react";

import Navbar from "../Navbar/Horizontal/Navbar";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import { Card} from "react-bootstrap";

export default class QA extends Component {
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
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title >Faculty's Performance in 2017 </Card.Title>
                                    <Card.Text>
                                        This Report will show you Faculty's Performance in 2017
                                    </Card.Text>
                                    <a href="/Reports/Year2017" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title >Faculty's Performance in 2018 </Card.Title>
                                    <Card.Text>
                                        This Report will show you Faculty's Performance in 2018
                                    </Card.Text>
                                    <a href="/Reports/Year2018" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title >Faculty's Performance in 2019 </Card.Title>
                                    <Card.Text>
                                        This Report will show you Faculty's Performance in 2019
                                    </Card.Text>
                                    <a href="/Reports/Year2019" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title >Faculty's Performance in 2020 </Card.Title>
                                    <Card.Text>
                                        This Report will show you Faculty's Performance in 2020
                                    </Card.Text>
                                    <a href="/Reports/Year2020" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title >Faculty's Performance in 2021 </Card.Title>
                                    <Card.Text>
                                        This Report will show you Faculty's Performance in 2021
                                    </Card.Text>
                                    <a href="/Reports/Year2021" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title >Faculty's Performance in 2022 </Card.Title>
                                    <Card.Text>
                                        This Report will show you Faculty's Performance in 2022
                                    </Card.Text>
                                    <a href="/Reports/Year2022" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title>Failed Students In 2017 </Card.Title>
                                    <Card.Text>
                                        This Report will show you the a Failed Students In 2017 and their grades
                                    </Card.Text>
                                    <a href="/Reports/FailedStudent2017" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title>Failed Students In 2018 </Card.Title>
                                    <Card.Text>
                                        This Report will show you the a Failed Students In 2018 and their grades
                                    </Card.Text>
                                    <a href="/Reports/FailedStudent2018" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title>Failed Students In 2019 </Card.Title>
                                    <Card.Text>
                                        This Report will show you the a Failed Students In 2019 and their grades
                                    </Card.Text>
                                    <a href="/Reports/FailedStudent2019" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title>Failed Students In 2020 </Card.Title>
                                    <Card.Text>
                                        This Report will show you the a Failed Students In 2020 and their grades
                                    </Card.Text>
                                    <a href="/Reports/FailedStudent2020" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title>Failed Students In 2021 </Card.Title>
                                    <Card.Text>
                                        This Report will show you the a Failed Students In 2021 and their grades
                                    </Card.Text>
                                    <a href="/Reports/FailedStudent2021" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title>Failed Students In 2022 </Card.Title>
                                    <Card.Text>
                                        This Report will show you the a Failed Students In 2022 and their grades
                                    </Card.Text>
                                    <a href="/Reports/FailedStudent2020" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src="../images/doctor.jpg" />
                                <Card.Body>
                                    <Card.Title>Getting Performance Of Teaching Course By Many Doctors </Card.Title>
                                    <Card.Text>
                                        This Report will show you the Performance Of Students , Doctors, TAs That Teaching Same Course But By Many
                                        Doctors and TAs
                                    </Card.Text>
                                    <a href="/Reports/CourseByManyDoctors" className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        {/*<div className="col-sm-3 pt-5">*/}
                        {/*    <Card style={{ width: '20rem' }}>*/}
                        {/*        <Card.Img variant="top" src="../images/doctor.jpg" />*/}
                        {/*        <Card.Body>*/}
                        {/*            <Card.Title>Getting Performance Of Teaching Course By Many Doctors </Card.Title>*/}
                        {/*            <Card.Text>*/}
                        {/*                This Report will show you the Performance Of Students , Doctors, TAs That Teaching Same Course But By Many*/}
                        {/*                Doctors and TAs*/}
                        {/*            </Card.Text>*/}
                        {/*            <a href="/Reports/ISDepartment" className="btn btn-primary stretched-link">Show</a>*/}
                        {/*        </Card.Body>*/}
                        {/*    </Card>*/}
                        {/*</div>*/}
                        {/*<div className="col-sm-3 pt-5">*/}
                        {/*    <Card style={{ width: '20rem' }}>*/}
                        {/*        <Card.Img variant="top" src="../images/doctor.jpg" />*/}
                        {/*        <Card.Body>*/}
                        {/*            <Card.Title>Getting Performance Of Teaching Course By Many Doctors </Card.Title>*/}
                        {/*            <Card.Text>*/}
                        {/*                This Report will show you the Performance Of Students , Doctors, TAs That Teaching Same Course But By Many*/}
                        {/*                Doctors and TAs*/}
                        {/*            </Card.Text>*/}
                        {/*            <a href="/Reports/CourseByManyDoctors" className="btn btn-primary stretched-link">Show</a>*/}
                        {/*        </Card.Body>*/}
                        {/*    </Card>*/}
                        {/*</div>*/}
                    </div>
                </div>
                <Navbar2/>
                <Routes>
                    <Route path='/QA' exact component={< QA />} />
                    <Route path='/Reports/Report1' exact component={< Report1 />} />
                    <Route path='/Reports/Report2' exact component={< Report2 />} />
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam />} />
                </Routes>
            </React.Fragment>
        );
    }
}