import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
import ServerPager from "../components/ServerPager";
import Navbar from "../Navbar/Horizontal/Navbar";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";

export default class FailedStudent2020 extends Component {
    state = {
        error: false,
        page: 1,
        perPage: 50,
        total: 0,
        lastPage: 1,
        Students: [],
        loading: true

    }
    async componentDidMount() {
        await this.load();
    }

    async load(page) {
        try {
            const res = await axios.get(`${API_BASE}/api/Reports/FailedStudent2020`, {
                params: {page: page || this.state.page, per_page: this.state.perPage},
            });
            if (res.status === 200) {
                this.setState({
                    Students: res.data.Students,
                    total: res.data.total || 0,
                    page: res.data.page || 1,
                    lastPage: res.data.last_page || 1,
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
                            <React.Fragment>
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr  style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th>Full Name</th>
                                    <th>Failed Course</th>
                                    <th className="text-end">Final Grade</th>
                                    {/*<th className="text-end">Year</th>*/}
                                    <th className="text-end">Hours</th>
                                </tr>
                                </thead>
                                <tbody>

                                {
                                    this.state.Students.map((item) =>
                                        <>
                                            <tr>
                                                <td>{item.full_name}</td>
                                                <td>{item.course_name}</td>
                                                <td className="text-end">{item.FinalGrade}</td>
                                                {/*<td className="text-end">{item.Year}</td>*/}
                                                <td className="text-end">{item.credit_hours}</td>
                                            </tr>
                                        </>
                                    )

                                }
                                </tbody>
                            </Table>
                            <ServerPager page={this.state.page} lastPage={this.state.lastPage}
                                         total={this.state.total} perPage={this.state.perPage}
                                         onGo={page => this.load(page)} />
                            </React.Fragment>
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