import "../App.css";
import React, {Component} from "react";
import Chart1 from "../Charts/Chart1";
import Chart2 from "../Charts/Chart24E";
import Chart3 from "../Charts/Chart3";
import Chart4 from "../Charts/Chart4";
import Navbar from "../Navbar/Horizontal/Navbar";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import DoctorDashboard from "./DoctorDashboard";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import Chart4Dean from "../Charts/Chart4Dean";
import Chart1Dean from "../Charts/Chart1Dean";


export default class EDashboard extends Component {

    render() {
        return (
            <React.Fragment>
                <Navbar/>
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
            <div className="dashboard-page">
                <div className="dashboard-grid">
                    <section className="dashboard-card"><Chart1Dean/></section>
                    <section className="dashboard-card"><Chart2/></section>
                    <section className="dashboard-card"><Chart3/></section>
                    <section className="dashboard-card"><Chart4Dean/></section>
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