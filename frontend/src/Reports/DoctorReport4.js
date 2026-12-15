import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import Table from 'react-bootstrap/Table'
import PagedTable from "../components/PagedTable";
import Navbar from "../Navbar/Horizontal";
import {Route, Routes} from "react-router-dom";
import Home from "../pages";
import About from "../pages/about";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Reports} from "../pages2/Reports";
import TechnicalTeam from "../pages2/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";

export default class DoctorReport4 extends Component {

    constructor(props) {
        super(props);
        this.state = {
            course:"",
            Courses:[]
        }
        this.handleClick = this.handleClick.bind(this);
    }


    async handleClick(value) {
        const Datas = {
            course: value,
        };
        console.log(Datas);

        const response= await axios.post(`${API_BASE}/api/Reports/DoctorReport2`, Datas);
        console.log(response);
        this.setState({
            Courses: response.data.data,
            loading: false
        });
        console.log(response.data.data);

    }
    render(){

        if (this.state.loading) {
            return <h4>Loading Data...</h4>
        }
        var k = JSON.parse(localStorage.getItem("c"));
        return (
            <React.Fragment>
                <Navbar/>
                <Routes>
                    <Route path='/sendEmail' element={< Home />} />
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard />} />
                    <Route path='/about' element={< About />} />
                </Routes>
                <div className="container">
                    <div className="row pt-5">
                        <div className="col-sm-3">

                            <Table className="w-75 " striped bordered hover responsive="sm">
                                <thead>
                                <tr style={{
                                    backgroundColor: '#5C66D0', textAlign: "center"
                                }}>
                                    <th>Courses</th>
                                </tr>
                                </thead>
                                <tbody>
                                <>
                                    <tr>

                                        <>
                                            <td>
                                                <a name="course1"
                                                   onClick={this.handleClick.bind(this, k[0][0].CourseName)}
                                                >
                                                    {

                                                        k[0][0].CourseName
                                                    }
                                                </a>
                                            </td>
                                        </>
                                    </tr>

                                    <tr>

                                        <>
                                            <td>
                                                <a name="course1"
                                                   onClick={this.handleClick.bind(this, k[0][1].CourseName)}
                                                >
                                                    {

                                                        k[0][1].CourseName
                                                    }
                                                </a>
                                            </td>
                                        </>
                                    </tr>


                                </>

                                </tbody>
                            </Table>

                        </div>
                        <div className="col-sm-9 ">
                            <PagedTable rows={this.state.Courses}>{rows => (
<Table className="w-75 " striped bordered hover responsive="sm">
                                <thead>
                                <tr style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th className="text-end">Student Performance</th>
                                    <th className="text-end">Attendance Percentage</th>


                                </tr>
                                </thead>
                                <tbody>

                                {
                                    rows.map((item) =>
                                        <>
                                            <tr>
                                                <td className="text-end"> {item.StudentsPerformance}</td>
                                                <td className="text-end">{item.AttendancePercentage}</td>


                                            </tr>
                                        </>
                                    )

                                }
                                </tbody>
                            </Table>)}</PagedTable>
                        </div>
                    </div>
                </div>
                <Navbar2/>
                <Routes>
                    <Route path='/Reports' exact component={< Reports />} />
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam />} />
                </Routes>
            </React.Fragment>
        );
    }
}