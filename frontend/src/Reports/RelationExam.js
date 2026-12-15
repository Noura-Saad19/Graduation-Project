import API_BASE from '../api';
import React, {Component} from "react";

import Table from 'react-bootstrap/Table'
import Navbar from "../Navbar/Horizontal";
import {Route, Routes} from "react-router-dom";
import Home from "../pages";
import About from "../pages/about";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2} from "../pages2/Reports";
import TechnicalTeam from "../pages2/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import Doctor from "./Doctor";
import axios from "axios";
import Button from "react-bootstrap/Button";
export default class RelationExam extends Component {

    constructor(props) {
        super(props);
        this.state = {
            course: "",

        }
        this.handleClick = this.handleClick.bind(this);
        // this.setState=(this.handleClick);
    }


    async handleClick(value) {
        const Datas = {
            course: value,
            // course2:value
        };
        console.log(Datas);
        await axios.post(`${API_BASE}/api/Reports/examRelation`, Datas).then(response => {
            console.log(response.data);
            // localStorage.setItem("TAper", response.data.TAper);
        });
    }
    render() {
        var k = JSON.parse(localStorage.getItem("c"));
        return (
            <React.Fragment>
                <Navbar/>
                <Routes>
                    <Route path='/sendEmail' element={< Home/>}/>
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard/>}/>
                    <Route path='/about' element={< About/>}/>
                </Routes>
                <div className="container">
                    <div className="row">

                        <Button className="btn-primary" type="submit" onClick={this.handleClick.bind(this,k[0][0].CourseName)}>Show</Button>
                    </div>

                </div>
                <Navbar2/>
                <Routes>
                    <Route path='/Doctor' exact component={< Doctor/>}/>
                    <Route path='/Reports/Report1' exact component={< Report1/>}/>
                    <Route path='/Reports/Report2' exact component={< Report2/>}/>
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam/>}/>
                </Routes>
            </React.Fragment>
        );
    }
}