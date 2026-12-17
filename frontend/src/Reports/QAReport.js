import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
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

// final_grade is final_work + year_work, a sum of two numeric columns, so it can
// come back with a decimal part. Show whole marks as whole numbers.
const formatGrade = (grade) => {
    const value = Number(grade);
    return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export default class QAReport extends Component {
    state = {
        Students: [],
        loading: true,
        error: '',
        page: 1,
        perPage: 50,
        total: 0,
        lastPage: 1,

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
    async load(page) {
        const wanted = page || this.state.page;

        this.setState({ loading: true, error: '' });

        try {
            const res = await axios.get(`${API_BASE}/api/Reports/QaReport`, {
                params: { page: wanted, per_page: this.state.perPage },
            });

            this.setState({
                Students: res.data.Students || [],
                total: res.data.total || 0,
                page: res.data.page || wanted,
                lastPage: res.data.last_page || 1,
                loading: false,
            });
        } catch (error) {
            // A refusal is not an expired session: a 403 says this report is not
            // the reader's, and telling them to sign in again sends them round
            // a loop that cannot end.
            const refused = error && error.response && error.response.status === 403;

            this.setState({
                loading: false,
                error: refused
                    ? 'This report is not one your account may read. Ask the quality office if you need it.'
                    : 'The QA report could not be loaded. If your session has expired, sign in again and come back to this page.',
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
                    <button type="button" className="btn btn-primary" onClick={() => this.load(this.state.page)}>
                        Try again
                    </button>
                </div>
            );
        }
        return (
            <React.Fragment>
                <Navbar/>
                <PageIntro
                    k="reports.qa"
                    title="Students who failed a course"
                    summary="Every student who failed a course, one row per failure, across every department and every year the warehouse covers. This is the report the quality office starts from: it shows where failures are, not how many there are in total."
                    columns={[['Full Name', "The student who failed the course."], ['Failed Course', "The course they failed, as the warehouse names it."], ['Grade', "The final mark they finished with: year work plus the final exam, out of 100."], ['Year', "The academic year the course ran in."], ['Hours', "The course's credit hours, so a failure in a heavy course can be told from a failure in a light one."]]}
                    takeaway="The courses that repeat down the page are the ones worth opening: a failure concentrated in one course points at the course, not at the students."
                />
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
            <div className="container">
                <div className="row">
                    <div className="col-sm-12">
<ExportLinks report="qa" />
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                    <thead>
                    <tr  style={{
                            backgroundColor: '#5C66D0'}}>
                        <th style={{backgroundColor: '#5C66D0', color: '#fff'}}>{tr('hdr.full_name', 'Full Name')}</th>
                        <th style={{backgroundColor: '#5C66D0', color: '#fff'}}>{tr('hdr.failed_course', 'Failed Course')}</th>
                        <th className="text-end" style={{backgroundColor: '#5C66D0', color: '#fff'}}>{tr('hdr.grade', 'Grade')}</th>
                        <th className="text-end" style={{backgroundColor: '#5C66D0', color: '#fff'}}>{tr('hdr.year', 'Year')}</th>
                        <th className="text-end" style={{backgroundColor: '#5C66D0', color: '#fff'}}>{tr('hdr.hours', 'Hours')}</th>
                    </tr>
                    </thead>
                    <tbody>

                    {
                        this.state.Students.map((item) =>
                            <>
                                <tr>
                                    <td>{item.full_name}</td>
                                    <td>{item.course_name}</td>
                                    <td className="text-end">{formatGrade(item.final_grade)}</td>
                                    <td className="text-end">{item.year}</td>
                                    <td className="text-end">{item.credit_hours}</td>
                                </tr>
                            </>
                        )

                    }
                    </tbody>
                </Table>
                <div className="pager ms-5 d-flex align-items-center flex-wrap gap-2">
                    <span className="pager-count">
                        {this.state.total === 0
                            ? tr('common.noRows', 'No rows to show')
                            : `${(this.state.page - 1) * this.state.perPage + 1}-${Math.min(this.state.page * this.state.perPage, this.state.total)} of ${this.state.total.toLocaleString()}`}
                    </span>
                    {this.state.lastPage > 1 &&
                        <React.Fragment>
                            <button type="button" className="btn btn-sm btn-outline-primary"
                                    onClick={() => this.load(1)} disabled={this.state.page === 1}>First</button>
                            <button type="button" className="btn btn-sm btn-outline-primary"
                                    onClick={() => this.load(this.state.page - 1)} disabled={this.state.page === 1}>Previous</button>
                            <span className="pager-page">Page {this.state.page} of {this.state.lastPage}</span>
                            <button type="button" className="btn btn-sm btn-outline-primary"
                                    onClick={() => this.load(this.state.page + 1)} disabled={this.state.page === this.state.lastPage}>Next</button>
                            <button type="button" className="btn btn-sm btn-outline-primary"
                                    onClick={() => this.load(this.state.lastPage)} disabled={this.state.page === this.state.lastPage}>Last</button>
                        </React.Fragment>
                    }
                </div>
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