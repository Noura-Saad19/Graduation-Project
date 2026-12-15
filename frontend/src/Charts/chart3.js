import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
import {FiUsers} from "react-icons/fi";
import {FaChalkboardTeacher} from "react-icons/fa";
import {IoIosPeople} from "react-icons/io";
import {FcDepartment} from "react-icons/fc";

// function Chart3(){

export default class Chart3 extends Component {
    state = {
        error: false,
        Students: [],
        Doctors: [],
        TAs: [],
        Departments: [],
        loading: true

    }

    async componentDidMount() {
        const res = await axios.get(`${API_BASE}/api/Dashboard/getStudentsCount`);
        const result = await axios.get(`${API_BASE}/api/Dashboard/getDoctorsCount`);
        const result1 = await axios.get(`${API_BASE}/api/Dashboard/getTAsCount`);
        const result2 = await axios.get(`${API_BASE}/api/Dashboard/getDepartmentsCount`);
        if (res.status === 200) {
            this.setState({
                Students: res.data.Students,
                loading: false
            }).catch(() => this.setState({ error: true, loading: false }))

        }
        if (result.status === 200) {
            this.setState({
                Doctors: result.data.Doctors,
                loading: false
            });

        }
        if (result1.status === 200) {
            this.setState({
                TAs: result1.data.TAs,
                loading: false
            });

        }
        if (result2.status === 200) {
            this.setState({
                Departments: result2.data.Departments,
                loading: false
            });

        }
    }

    render() {
        if (this.state.loading) {
            return <ChartLoading />;
        }

        if (this.state.error) {
            return <ChartFailed />;
        }
        return (
            <div className="chart3">
                <div className="container1 pb-3">
                    <div className="row">
                        <div className="col-sm-12 d-flex justify-content-between align-items-center">
                            <FiUsers style={{fontSize: '60px', color: '#555'}}/><p>
                                    {
                                        this.state.Students.map((item) =>
                                            <>
                                                <h5 className="ps-3">{item.Students}</h5>
                                            </>
                                        )
                                    }
                                    <h5 className="ps-3">Students</h5>

                                </p>
                        </div>
                    </div>
                </div>
                <div className="container1 pb-3">
                    <div className="row">
                        <div className="col-sm-12 d-flex justify-content-between align-items-center">
                            <FaChalkboardTeacher style={{fontSize: '60px', color: '#555'}}/><p>
                            {
                                this.state.Doctors.map((item) =>
                                    <>
                                        <h5 className="ps-3">{item.Doctors}</h5>
                                    </>
                                )
                            }
                            <h5 className="ps-3">Doctors</h5>

                        </p>
                        </div>
                    </div>
                </div>
                <div className="container1 pb-3">
                    <div className="row">

                        <div className="col-sm-12 d-flex justify-content-between align-items-center">
                            <IoIosPeople style={{fontSize: '70px', color: '#555'}}/><p>
                            {
                                this.state.TAs.map((item) =>
                                    <>
                                        <h5 className="ps-3">{item.TAs}</h5>
                                    </>
                                )
                            }
                            <h5 className="ps-3">TAs</h5>

                        </p>
                        </div>
                    </div>
                </div>
                <div className="container1 pb-3">
                    <div className="row">

                        <div className="col-sm-12 d-flex justify-content-between align-items-center">
                            <FcDepartment style={{fontSize: '70px', color: '#555'}}/><p>
                            {
                                this.state.Departments.map((item) =>
                                    <>
                                        <h5 className="ps-3">{item.Departments}</h5>
                                    </>
                                )
                            }
                            <h5 className="ps-3">Departments</h5>

                        </p>

                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

// export default Chart3;