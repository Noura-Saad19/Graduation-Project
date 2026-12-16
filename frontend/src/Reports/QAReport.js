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

// FinalGrade is FinalWork + YearWork, a sum of two numeric columns, so it can
// come back with a decimal part. Show whole marks as whole numbers.
const formatGrade = (grade) => {
    const value = Number(grade);
    return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export default class QAreport extends Component {
    state = {
        Students: [],
        loading: true,
        error: ''

    }
    async componentDidMount() {
        await this.load();
    }

    /**
     * Load the report, and say so when it cannot be loaded.
     *
     * This used to be an await with no catch around it: if the request failed -
     * the API down, or a 401 after the token expired - the promise rejected, the
     * loading flag never cleared, and the page sat on "Loading QA Report Data..." for ever with
     * nothing to click. Now a failure ends the loading state and offers a retry.
     */
    async load() {
        this.setState({ loading: true, error: '' });

        try {
            const res = await axios.get(`${API_BASE}/api/Reports/QaReport`);
            this.setState({ Students: res.data.Students || [], loading: false });
        } catch (error) {
            this.setState({
                loading: false,
                error: 'The QA report could not be loaded. If your session has expired, sign in again and come back to this page.',
            });
        }
    }
    render() {
        if (this.state.loading) {
            return <h4>Loading QA Report Data...</h4>
        }

        if (this.state.error) {
            return (
                <div className="container pt-5">
                    <h4>The QA report did not load</h4>
                    <p className="text-muted">{this.state.error}</p>
                    <button type="button" className="btn btn-primary" onClick={() => this.load()}>
                        Try again
                    </button>
                </div>
            );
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
                <PagedTable rows={this.state.Students}>{rows => (
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                    <thead>
                    <tr  style={{
                            backgroundColor: '#5C66D0'}}>
                        <th>Full Name</th>
                        <th>Failed Course</th>
                        <th className="text-end">Grade</th>
                        <th className="text-end">Year</th>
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
                                    <td className="text-end">{formatGrade(item.FinalGrade)}</td>
                                    <td className="text-end">{item.Year}</td>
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