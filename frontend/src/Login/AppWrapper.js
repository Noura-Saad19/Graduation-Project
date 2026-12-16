import {Route, Routes} from 'react-router-dom'
import React, {Component} from "react";
import API_BASE from "../api";
import {appUrl} from "../appPaths";
import QADashboard from "../Dashboards/QADashboard";
import DoctorDashboard2 from "../Dashboards/DoctorDashboard2";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import EDashboard from "../Dashboards/EDashboard";
import DoctorReport from "../Reports/DoctorReport";
import DoctorReport2 from "../Reports/DoctorReport2";
import Chart24Doctor from "../Charts/Chart24Doctor";
import Chart24Doctor2 from "../Charts/Chart24Doctor2";
import Doctor from "../Reports/Doctor";
import Doctor2 from "../Reports/Doctor2";
// import DoctorDashboard from "../Dashboards/DoctorDashboard";

export default class AppWrapper extends Component {
    courses = [JSON.parse(localStorage.getItem('c'))];

    state = {role: null, failed: false};

    componentDidMount() {
        // The dashboard follows the role the API gives this session, not the
        // address the browser kept: the page used to compare the address in
        // localStorage against two demo addresses, and anything able to write
        // there could pick its own dashboard. The session cookie travels with
        // this call by itself (see api.ts).
        fetch(`${API_BASE}/api/me`)
            .then((response) => {
                if (response.status === 401) {
                    // No session, or one the server has ended.
                    window.location.assign(appUrl('/'));
                    return null;
                }

                if (!response.ok) {
                    throw new Error(`/api/me answered ${response.status}`);
                }

                return response.json();
            })
            .then((me) => {
                if (me) {
                    this.setState({role: me.role});
                }
            })
            .catch(() => this.setState({failed: true}));
    }

    render() {
        if (this.state.failed) {
            return (
                <div className="container pt-5">
                    <h4>We could not load your account.</h4>
                    <p>Sign in again, and tell the teaching board if it keeps happening.</p>
                </div>
            );
        }

        if (this.state.role === null) {
            return (
                <div className="container pt-5">
                    <p>Loading your dashboard.</p>
                </div>
            );
        }

        if (this.state.role === 'qa') {
            return (
                <Routes>
                    <Route path="/*" element={<QADashboard/>}/>
                </Routes>
            );
        }

        if (this.state.role === 'dean') {
            return (
                <Routes>
                    <Route path="/*" element={<EDashboard/>}/>
                </Routes>
            );
        }

        if (this.state.role !== 'doctor') {
            return (
                <div className="container pt-5">
                    <h4>This account does not have a dashboard yet.</h4>
                    <p>Ask the teaching board to set what this account may reach.</p>
                </div>
            );
        }

        // The courses this doctor teaches, however the page was reached: the
        // login stores them, and a session without them is not a crash.
        const courses = (this.courses && this.courses[0] && this.courses[0][0]) || [];

        // A doctor who teaches nothing yet gets a sentence rather than a blank
        // page: 116 of the 250 doctors in the data are in exactly that position.
        if (courses.length === 0) {
            return (
                <div className="container pt-5">
                    <h4>No courses are assigned to this account yet.</h4>
                    <p>The reports on this dashboard are drawn from the courses a doctor teaches.</p>
                </div>
            );
        }

        if (courses.length > 1) {
            return (
                <div>
                    <Routes>
                        <Route path="/*" element={<Chart24Doctor/>}/>
                        <Route path="/*" element={<Doctor/>}/>
                    </Routes>
                </div>
            );
        }

        return (
            <div>
                <Routes>
                    <Route path="/*" element={<Chart24Doctor2/>}/>
                    <Route path="/*" element={<Doctor2/>}/>
                </Routes>
            </div>
        );
    }
}
