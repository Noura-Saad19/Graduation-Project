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
import { Card} from "react-bootstrap";
import {REPORT_YEARS} from "../reports";

// The report cards go three to a row, the way this page has always laid them out.
const inRowsOfThree = (years) => {
    const rows = [];
    for (let i = 0; i < years.length; i += 3) {
        rows.push(years.slice(i, i + 3));
    }
    return rows;
};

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
                    {inRowsOfThree(REPORT_YEARS).map((years, row) => (
                        <div className="row" key={'performance-' + row}>
                            {years.map(year => (
                                <div className="col-sm-3 pt-5" key={year}>
                                    <Card style={{ width: '20rem' }}>
                                        <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />
                                        <Card.Body>
                                            <Card.Title >Faculty's Performance in {year} </Card.Title>
                                            <Card.Text>
                                                This Report will show you Faculty's Performance in {year}
                                            </Card.Text>
                                            <a href={'/Reports/Year/' + year}
                                               className="btn btn-primary stretched-link">Show</a>
                                        </Card.Body>
                                    </Card>
                                </div>
                            ))}
                        </div>
                    ))}
                    {inRowsOfThree(REPORT_YEARS).map((years, row) => (
                        <div className="row" key={'failed-' + row}>
                            {years.map(year => (
                                <div className="col-sm-3 pt-5" key={year}>
                                    <Card style={{ width: '20rem' }}>
                                        <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />
                                        <Card.Body>
                                            <Card.Title>Failed Students In {year} </Card.Title>
                                            <Card.Text>
                                                This Report will show you the Failed Students In {year} and their grades
                                            </Card.Text>
                                            <a href={'/Reports/FailedStudents/' + year}
                                               className="btn btn-primary stretched-link">Show</a>
                                        </Card.Body>
                                    </Card>
                                </div>
                            ))}
                        </div>
                    ))}
                    <div className="row">
                        <div className="col-sm-3 pt-5">
                            <Card style={{ width: '20rem' }}>
                                <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />
                                <Card.Body>
                                    <Card.Title>Getting Performance Of Teaching Course By Many Doctors </Card.Title>
                                    <Card.Text>
                                        This Report will show you the Performance Of Students , Doctors, TAs That Teaching Same Course But By Many
                                        Doctors and TAs
                                    </Card.Text>
                                    <a href={appUrl("/Reports/CourseByManyDoctors")} className="btn btn-primary stretched-link">Show</a>
                                </Card.Body>
                            </Card>
                        </div>
                        {/*<div className="col-sm-3 pt-5">*/}
                        {/*    <Card style={{ width: '20rem' }}>*/}
                        {/*        <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />*/}
                        {/*        <Card.Body>*/}
                        {/*            <Card.Title>Getting Performance Of Teaching Course By Many Doctors </Card.Title>*/}
                        {/*            <Card.Text>*/}
                        {/*                This Report will show you the Performance Of Students , Doctors, TAs That Teaching Same Course But By Many*/}
                        {/*                Doctors and TAs*/}
                        {/*            </Card.Text>*/}
                        {/*            <a href={appUrl("/Reports/ISDepartment")} className="btn btn-primary stretched-link">Show</a>*/}
                        {/*        </Card.Body>*/}
                        {/*    </Card>*/}
                        {/*</div>*/}
                        {/*<div className="col-sm-3 pt-5">*/}
                        {/*    <Card style={{ width: '20rem' }}>*/}
                        {/*        <Card.Img variant="top" src={publicAsset("images/doctor.jpg")} />*/}
                        {/*        <Card.Body>*/}
                        {/*            <Card.Title>Getting Performance Of Teaching Course By Many Doctors </Card.Title>*/}
                        {/*            <Card.Text>*/}
                        {/*                This Report will show you the Performance Of Students , Doctors, TAs That Teaching Same Course But By Many*/}
                        {/*                Doctors and TAs*/}
                        {/*            </Card.Text>*/}
                        {/*            <a href={appUrl("/Reports/CourseByManyDoctors")} className="btn btn-primary stretched-link">Show</a>*/}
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