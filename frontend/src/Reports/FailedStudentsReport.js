import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import PropTypes from "prop-types";
import Table from 'react-bootstrap/Table'
import ServerPager from "../components/ServerPager";
import Navbar from "../Navbar/Horizontal/Navbar";
import PageIntro from "../components/PageIntro";
import {Route, Routes, useParams} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import {REPORT_YEARS} from "../reports";
import ExportLinks from '../components/ExportLinks';
import {translate as tr} from '../i18n';

/**
 * One year of the failing-students report.
 *
 * The six FailedStudent20xx pages were six copies of this file that differed in
 * the class name, the address they asked for and one column heading. The year is
 * the only thing that changes, so it is the prop, and the API answers the same
 * field names for every year.
 *
 *     <FailedStudentsReport year={2019}/>
 *     /Reports/FailedStudents/2019   (FailedStudentsReportPage, below)
 */
export default class FailedStudentsReport extends Component {
    static propTypes = {
        year: PropTypes.oneOf(REPORT_YEARS).isRequired,
    };

    state = {
        error: false,
        page: 1,
        perPage: 50,
        total: 0,
        lastPage: 1,
        students: [],
        loading: true
    }

    async componentDidMount() {
        await this.load();
    }

    async load(page) {
        try {
            const res = await axios.get(`${API_BASE}/api/Reports/failed-students/${this.props.year}`, {
                params: {page: page || this.state.page, per_page: this.state.perPage},
            });
            if (res.status === 200) {
                this.setState({
                    students: res.data.students || [],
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
                            {tr('report.error.load', 'This report could not be loaded. Check that the API is running, then reload the page.')}
                        </div>
                    </div>
                    <Navbar2/>
                </React.Fragment>
            );
        }

        if (this.state.loading) {
            return <h4>{tr('common.loading', 'Loading Data...')}</h4>
        }
        return (
            <React.Fragment>
                <Navbar/>
                <PageIntro
                    k="reports.failedStudents"
                    title="Failed students, one year"
                    summary="The students who failed a course in the year in the address, with the course and the mark they finished with."
                    columns={[['Full Name', "The student."], ['Failed Course', "The course they failed that year."], ['Final Grade', "Year work plus final exam, out of 100."], ['Hours', "Credit hours of the course, so a heavy failure weighs more than a light one."]]}
                    takeaway="Sort by course to see which course accounts for most of the year’s failures, and by grade to see how far below the pass mark they fell."
                />
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
                <div className="container pt-5">
                    <div className="row">
                        <div className="col-sm-12">
                            <ExportLinks report="failed-students" year={this.props.year} />
                            <React.Fragment>
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr  style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th>{tr('hdr.full_name', 'Full Name')}</th>
                                    <th>{tr('hdr.failed_course', 'Failed Course')}</th>
                                    <th className="text-end">Final Grade</th>
                                    <th className="text-end">{tr('hdr.hours', 'Hours')}</th>
                                </tr>
                                </thead>
                                <tbody>

                                {
                                    this.state.students.map((item) =>
                                        <React.Fragment key={item.full_name + item.course_name}>
                                            <tr>
                                                <td>{item.full_name}</td>
                                                <td>{item.course_name}</td>
                                                <td className="text-end">{item.final_grade}</td>
                                                <td className="text-end">{item.credit_hours}</td>
                                            </tr>
                                        </React.Fragment>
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

/**
 * The page at /Reports/FailedStudents/:year: the year comes from the address.
 */
export function FailedStudentsReportPage() {
    const {year} = useParams();

    return <FailedStudentsReport year={Number(year)}/>;
}
