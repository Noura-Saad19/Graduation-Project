import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
import ServerPager from "../components/ServerPager";
import num from "../format";
import Navbar from "../Navbar/Horizontal";
import {Route, Routes} from "react-router-dom";
import Home from "../pages";
import About from "../pages/about";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages2/Reports";
import TechnicalTeam from "../pages2/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";

export default class Year2017 extends Component {
    state = {
        error: false,
        page: 1,
        perPage: 50,
        total: 0,
        lastPage: 1,
        Year2017: [],
        AverageYear2017:[],
        loading: true
    }

    async componentDidMount() {
        await this.load();
    }

    async load(page) {
        try {
            const res = await axios.get(`${API_BASE}/api/Reports/Year2017`, {
                params: {page: page || this.state.page, per_page: this.state.perPage},
            });
            const res1 = await axios.get(`${API_BASE}/api/Reports/AverageYear2017`);
            if (res.status === 200) {
                this.setState({
                    Year2017: res.data.Year2017,
                    total: res.data.total || 0,
                    page: res.data.page || 1,
                    lastPage: res.data.last_page || 1,
                    loading: false
                });
            }
            if (res1.status === 200) {
                this.setState({
                    AverageYear2017: res1.data.AverageYear2017,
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
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12 text-center w-75 pt-5 pb-3">

                                {
                                    this.state.AverageYear2017.map((item) =>
                                        <>
                                        <h5>Dr Score = {Number(item.DRScore).toFixed(2)} %</h5>
                                         <h5>TA Score = {Number(item.TAScore).toFixed(2)} %</h5>
                                        </>
                                    )

                                }

                        </div>
                    </div>
                </div>
                <div className="container">
                    <div className="row">
                        <div className="col-sm-12">
                            <React.Fragment>
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th>Course Name</th>
                                    <th className="text-end">Student Performance</th>
                                    <th className="text-end">Teacher Assistant Performance</th>
                                    <th className="text-end">Doctor Performance</th>

                                </tr>
                                </thead>
                                <tbody>

                                {
                                    this.state.Year2017.map((item) =>
                                        <>
                                            <tr>
                                                <td>{item.CourseName}</td>
                                                <td className="text-end">{num(item.StudentPerformanceIn2017)}</td>
                                                <td className="text-end">{num(item.TAPerformanceIn2017)}</td>
                                                <td className="text-end">{num(item.DRPerformanceIn2017)}</td>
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