import type {FailedStudentRow, NoProps, ReportNumber, ReportPage, ReportPageState} from "../reportTypes";
import API_BASE from '../api';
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
import ExportLinks from '../components/ExportLinks';

// final_grade is final_work + year_work, a sum of two numeric columns, so it can
// come back with a decimal part. Show whole marks as whole numbers.
const formatGrade = (grade: ReportNumber) => {
    const value = Number(grade);
    return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

type QAReportState = ReportPageState & {Students: FailedStudentRow[]; error: string};

export default class QAReport extends Component<NoProps, QAReportState> {
    state: QAReportState = {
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
    async load(page?: number) {
        const wanted = page || this.state.page;

        this.setState({ loading: true, error: '' });

        try {
            const res = await axios.get<ReportPage & {Students: FailedStudentRow[]}>(`${API_BASE}/api/Reports/QaReport`, {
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
                    <button type="button" className="btn btn-primary" onClick={() => this.load(this.state.page)}>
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
                    <Route path='/Dashboards/DoctorDashboard' />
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
                        <th style={{backgroundColor: '#5C66D0', color: '#fff'}}>Full Name</th>
                        <th style={{backgroundColor: '#5C66D0', color: '#fff'}}>Failed Course</th>
                        <th className="text-end" style={{backgroundColor: '#5C66D0', color: '#fff'}}>Grade</th>
                        <th className="text-end" style={{backgroundColor: '#5C66D0', color: '#fff'}}>Year</th>
                        <th className="text-end" style={{backgroundColor: '#5C66D0', color: '#fff'}}>Hours</th>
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
                            ? 'No rows to show'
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
                    <Route path='/Reports' />
                    <Route path='/Reports/Report1' />
                    <Route path='/Reports/Report2' />
                    <Route path='/TechnicalTeam' />
                </Routes>
            </React.Fragment>
        );
    }
}