import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
import PagedTable from "../components/PagedTable";
import Navbar from "../Navbar/Horizontal/Navbar";
import PageIntro from "../components/PageIntro";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import ExportLinks from '../components/ExportLinks';
import {translate as tr} from '../i18n';

export default class DeanReport extends Component {
    state = {
        Doctors: [],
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
     * loading flag never cleared, and the page sat on "Loading Doctors Data..." for ever with
     * nothing to click. Now a failure ends the loading state and offers a retry.
     */
    async load() {
        this.setState({ loading: true, error: '' });

        try {
            const res = await axios.get(`${API_BASE}/api/Reports/DeanReport`);
            this.setState({ Doctors: res.data.Doctors || [], loading: false });
        } catch (error) {
            const refused = error && error.response && error.response.status === 403;

            this.setState({
                loading: false,
                error: refused
                    ? tr('report.error.deanForbidden', 'This report is not one your account may read. It belongs to the dean.')
                    : tr('report.error.dean', 'The dean report could not be loaded. If your session has expired, sign in again and come back to this page.'),
            });
        }
    }

    render(){

        if (this.state.loading) {
            return <h4>Loading Doctors Data...</h4>
        }

        if (this.state.error) {
            return (
                <div className="container pt-5">
                    <h4>The dean report did not load</h4>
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
                <PageIntro
                    k="reports.dean"
                    title="Average grade per course, per doctor, per year"
                    summary="Every course in the college with the doctor who taught it and the average final grade it produced, one row per course, doctor and year. It is the college-wide view: nothing here is scoped to a single course or a single teacher."
                    columns={[['Course Name', "The course the average belongs to."], ['Doctor Name', "The doctor who taught it that year."], ['Year', "The academic year the average is for."], ['Average Of Grades', "The mean final mark of the students in that course that year, out of 100."]]}
                    takeaway="A course sitting far below its neighbours, or one that drops when the doctor changes, is the row to open next."
                />
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
            <div className="container">
                <div className="row">
                    <div className="col-sm-12">
                        <ExportLinks report="dean" />
                        <PagedTable rows={this.state.Doctors}>{rows => (
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                            <thead>
                            <tr style={{
                                backgroundColor: '#5C66D0'}}>
                                <th>{tr('hdr.course_name', 'Course Name')}</th>
                                <th>{tr('hdr.doctor_name', 'Doctor Name')}</th>
                                <th className="text-end">{tr('hdr.year', 'Year')}</th>
                                <th className="text-end">Average Of Grades</th>

                            </tr>
                            </thead>
                            <tbody>

                            {
                                rows.map((item) =>
                                    <>
                                        <tr>
                                            <td> {item.course_name}</td>
                                            <td>{item.doctor_name}</td>
                                            <td className="text-end">{item.year}</td>
                                            <td className="text-end">{isNaN(item.AverageOfGrades) ? item.AverageOfGrades : Number(item.AverageOfGrades).toFixed(2)}</td>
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