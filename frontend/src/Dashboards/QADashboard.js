import "../App.css";
import React, {Component} from "react";
import Chart1 from "../Charts/Chart1";
import Chart2 from "../Charts/Chart2";
import Chart3 from "../Charts/Chart3";
import Chart4 from "../Charts/Chart4";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Route, Routes} from "react-router-dom";
import {Report1, Report2, Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import Navbar from "../Navbar/Horizontal/Navbar";
import Home from "../pages/Home";
import DoctorDashboard from "./DoctorDashboard";
import About from "../pages/About";
import Profile from "../profiles/profile";

export default class QADashboard extends Component {

    render() {
        return (
            <React.Fragment>
                <Navbar/>
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
            <div className="container1 dashboard-page">
                <div class="row ">
                    <div className="col-sm-12 ">
                    <div class="col1 bg-white mb-5 ">
                        <Chart1/>
                    </div>
                    <div class="col11 bg-white">
                        <Chart2/>
                    </div>
                </div>
                </div>
                <div class="row ">
                    <div className="col-sm-12 ">
                    <div class="col2 bg-white mb-5 w-100">
                        <Chart3/>
                    </div>
                    <div class="col22 bg-white  w-100">
                        <Chart4/>
                    </div>
                </div>
                </div>
            </div>

        <Navbar2/>
        <Routes>
            <Route path='/showProfile' exact component={< Profile />} />
            <Route path='/Reports' exact component={< Reports />} />
            <Route path='/Reports/Report1' exact component={< Report1 />} />
            <Route path='/Reports/Report2' exact component={< Report2 />} />
            <Route path='/TechnicalTeam' exact component={< TechnicalTeam />} />
        </Routes>
    </React.Fragment>
        );
    }
}
