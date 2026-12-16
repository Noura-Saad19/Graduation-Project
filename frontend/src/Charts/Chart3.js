import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";

import { ChartLoading, ChartFailed } from './ChartStates';
import {withI18n} from '../i18n';
import {FiUsers} from "react-icons/fi";
import {FaChalkboardTeacher} from "react-icons/fa";
import {IoIosPeople} from "react-icons/io";
import {FcDepartment} from "react-icons/fc";

// function Chart3(){

class Chart3 extends Component {
    state = {
        error: false,
        Students: [],
        Doctors: [],
        TAs: [],
        Departments: [],
        loading: true

    }

    async componentDidMount() {
        // The four counts together, so a failure in one of them does not leave the
        // other three blank: the catch used to hang off the first setState, which
        // returns nothing, so the error was thrown there and the three requests
        // below it never ran.
        try {
            const [students, doctors, tas, departments] = await Promise.all([
                axios.get(`${API_BASE}/api/Dashboard/getStudentsCount`),
                axios.get(`${API_BASE}/api/Dashboard/getDoctorsCount`),
                axios.get(`${API_BASE}/api/Dashboard/getTAsCount`),
                axios.get(`${API_BASE}/api/Dashboard/getDepartmentsCount`),
            ]);

            this.setState({
                Students: students.data.Students,
                Doctors: doctors.data.Doctors,
                TAs: tas.data.TAs,
                Departments: departments.data.Departments,
                loading: false
            });
        } catch (e) {
            this.setState({ error: true, loading: false });
        }
    }

    render() {
        const {t} = this.props.i18n;

        if (this.state.loading) {
            return <ChartLoading />;
        }

        if (this.state.error) {
            return <ChartFailed />;
        }
        return (
            <div className="chart3">
                <div className="chart3__head">
                    <h5>{t('charts.counts.title', 'What the warehouse holds')}</h5>
                    <p>
                        {t('charts.counts.body', 'One row per student per course, across the years the data covers. The four counts below are the size of that data: how many students, doctors and teaching assistants it describes, and how many departments they sit in.')}
                    </p>
                </div>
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
                                    <h5 className="ps-3">{t('common.students', 'Students')}</h5>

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
                            <h5 className="ps-3">{t('common.doctors', 'Doctors')}</h5>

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
                            <h5 className="ps-3">{t('common.assistants', 'TAs')}</h5>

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
                            <h5 className="ps-3">{t('common.departments', 'Departments')}</h5>

                        </p>

                        </div>
                    </div>
                </div>
            </div>
        );
    }
}

// export default Chart3;

export default withI18n(Chart3);
