import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import PropTypes from "prop-types";
import Table from 'react-bootstrap/Table'
import ServerPager from "../components/ServerPager";
import num from "../format";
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
 * One year of the performance report.
 *
 * The year is the only thing that changes, so it is the prop: both addresses the
 * API is asked for are built from it. The answer names its fields after what
 * they hold, so nothing else here depends on which year was asked for.
 *
 *     <YearReport year={2017}/>
 *     /Reports/Year/2017   (YearReportPage, below)
 */
export default class YearReport extends Component {
    static propTypes = {
        year: PropTypes.oneOf(REPORT_YEARS).isRequired,
    };

    state = {
        error: false,
        page: 1,
        perPage: 50,
        total: 0,
        lastPage: 1,
        rows: [],
        average: [],
        loading: true
    }

    async componentDidMount() {
        await this.load();
    }

    async load(page) {
        try {
            const res = await axios.get(`${API_BASE}/api/Reports/year/${this.props.year}`, {
                params: {page: page || this.state.page, per_page: this.state.perPage},
            });
            const res1 = await axios.get(`${API_BASE}/api/Reports/average-year/${this.props.year}`);
            if (res.status === 200) {
                this.setState({
                    rows: res.data.rows || [],
                    total: res.data.total || 0,
                    page: res.data.page || 1,
                    lastPage: res.data.last_page || 1,
                    loading: false
                });
            }
            if (res1.status === 200) {
                this.setState({
                    average: res1.data.totals || [],
                    loading: false,
                });
            }
        } catch (e) {
            // The API is down or answered with an error: say so, instead of
            // leaving the page on its loading message for ever.
            this.setState({error: true, loading: false});
        }
    }
    render(){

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
                    k="reports.year"
                    title="One year, course by course"
                    summary="For the year in the address: each course, the average mark the students earned in it, and the average scores students gave the teaching assistant and the doctor who taught it."
                    columns={[['Course Name', "The course."], ['Student Performance', "Average final mark of the students in the course, out of 100."], ['Teacher Assistant Performance', "Average score students gave the teaching assistant, as a percentage."], ['Doctor Performance', "Average score students gave the doctor, as a percentage."]]}
                    takeaway="Read the three averages in a row together: a course where students do well but the teaching scores are low is a teaching question, not a student one."
                />
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12 text-center w-75 pt-5 pb-3">

                                {
                                    this.state.average.map((item, index) =>
                                        <React.Fragment key={index}>
                                        <h5>Dr Score = {Number(item.dr_score).toFixed(2)} %</h5>
                                         <h5>TA Score = {Number(item.ta_score).toFixed(2)} %</h5>
                                        </React.Fragment>
                                    )

                                }

                        </div>
                    </div>
                </div>
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12">
                            <ExportLinks report="year" year={this.props.year} />
                            <React.Fragment>
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th>{tr('hdr.course_name', 'Course Name')}</th>
                                    <th className="text-end">{tr('hdr.student_performance', 'Student Performance')}</th>
                                    <th className="text-end">Teacher Assistant Performance</th>
                                    <th className="text-end">Doctor Performance</th>

                                </tr>
                                </thead>
                                <tbody>

                                {
                                    this.state.rows.map((item) =>
                                        <React.Fragment key={item.course_name}>
                                            <tr>
                                                <td>{item.course_name}</td>
                                                <td className="text-end">{num(item.student_performance)}</td>
                                                <td className="text-end">{num(item.ta_performance)}</td>
                                                <td className="text-end">{num(item.dr_performance)}</td>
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
 * The page at /Reports/Year/:year: the year comes from the address.
 */
export function YearReportPage() {
    const {year} = useParams();

    return <YearReport year={Number(year)}/>;
}
