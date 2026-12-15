import {Route, Routes} from 'react-router-dom'
import React, {Component} from "react";
import QADashboard from "../Dashboards/QADashboard";
import DoctorDashboard2 from "../Dashboards/DoctorDashboard2";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import EDashboard from "../Dashboards/EDashboard";
import DoctorReport from "../Reports/DoctorReport";
import DoctorReport2 from "../Reports/DoctorReport2";
import Chart24Doctor from "../Charts/chart24Doctor";
import Chart24Doctor2 from "../Charts/chart24Doctor2";
import Doctor from "../Reports/Doctor";
import Doctor2 from "../Reports/Doctor2";
// import DoctorDashboard from "../Dashboards/DoctorDashboard";

export default class AppWrapper extends Component {
    courses = [JSON.parse(localStorage.getItem('c'))];
    drEmail = localStorage.getItem('email');

    render() {
        // The courses this doctor teaches, however the page was reached: the
        // login stores them, and a session without them is not a crash.
        const courses = (this.courses && this.courses[0] && this.courses[0][0]) || [];

        if (this.drEmail === 'qa.demo@fci-cu.edu.eg') {
            return (
                <Routes>
                    <Route path="/*" element={<QADashboard/>}/>
                </Routes>
            );
        } else if (this.drEmail === 'dean.demo@fci-cu.edu.eg') {
            return (
                <Routes>
                    <Route path="/*" element={<EDashboard/>}/>
                </Routes>
            );
        }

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
