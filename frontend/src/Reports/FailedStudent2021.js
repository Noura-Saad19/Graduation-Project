import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
import PagedTable from "../components/PagedTable";
import Navbar from "../Navbar/Horizontal";
import {Route, Routes} from "react-router-dom";
import Home from "../pages";
import About from "../pages/about";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages2/Reports";
import TechnicalTeam from "../pages2/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";

export default class FailedStudent2021 extends Component {
    state = {
        error: false,
        Students: [],
        loading: true

    }
    async componentDidMount() {
        try {
            const res = await axios.get(`${API_BASE}/api/Reports/FailedStudent2021`);
            console.log(res);
            if (res.status === 200) {
                this.setState({
                    Students: res.data.Students,
                    loading: false
                });
            }        } catch (e) {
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
                            <PagedTable rows={this.state.Students}>{rows => (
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
                                    rows.map((item) =>
                                        <>
                                            <tr>
                                                <td>{item.FullName}</td>
                                                <td>{item.CourseName}</td>
                                                <td className="text-end">{item.FinalGrade}</td>
                                                {/*<td className="text-end">{item.Year}</td>*/}
                                                <td className="text-end">{item.CreditHours}</td>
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
                    <Route path='/Reports/Report1' exact component={< Report1 />} />
                    <Route path='/Reports/Report2' exact component={< Report2 />} />
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam />} />
                </Routes>
            </React.Fragment>
        );
    }
}