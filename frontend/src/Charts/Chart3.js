import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";

import { ChartLoading, ChartFailed } from './ChartStates';
import {withI18n} from '../i18n';
import {FiUsers} from "react-icons/fi";
import {FaChalkboardTeacher} from "react-icons/fa";
import {IoIosPeople} from "react-icons/io";
import {FcDepartment} from "react-icons/fc";
import './Chart3.css';

const format = (value) => new Intl.NumberFormat('en-US').format(Number(value));

/**
 * What the warehouse holds: four counts, as four tiles.
 *
 * Each count used to be its own row of a Bootstrap grid, with a 60px icon and
 * the number and the label pushed apart by space-between, so four numbers that
 * belong together were read one screen at a time. They are one grid now, and
 * each tile states what it counts.
 */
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
        // other three blank.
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

        const tiles = [
            {
                key: 'students',
                icon: <FiUsers/>,
                value: this.state.Students[0] && this.state.Students[0].Students,
                label: t('common.students', 'Students'),
                hint: t('charts.counts.students', 'With a GPA, a department and a year'),
            },
            {
                key: 'doctors',
                icon: <FaChalkboardTeacher/>,
                value: this.state.Doctors[0] && this.state.Doctors[0].Doctors,
                label: t('common.doctors', 'Doctors'),
                hint: t('charts.counts.doctors', 'Teaching staff across the departments'),
            },
            {
                key: 'tas',
                icon: <IoIosPeople/>,
                value: this.state.TAs[0] && this.state.TAs[0].TAs,
                label: t('common.assistants', 'TAs'),
                hint: t('charts.counts.tas', 'Teaching assistants the students rated'),
            },
            {
                key: 'departments',
                icon: <FcDepartment/>,
                value: this.state.Departments[0] && this.state.Departments[0].Departments,
                label: t('common.departments', 'Departments'),
                hint: t('charts.counts.departments', 'Departments the courses belong to'),
            },
        ];

        return (
            <div className="chart3">
                <div className="chart3__head">
                    <h5>{t('charts.counts.title', 'What the warehouse holds')}</h5>
                    <p>
                        {t('charts.counts.body', 'One row per student per course, across the years the data covers. The four counts below are the size of that data: how many students, doctors and teaching assistants it describes, and how many departments they sit in.')}
                    </p>
                </div>
                <ul className="kpi-grid">
                    {tiles.map((tile) => (
                        <li className="kpi" key={tile.key}>
                            <span className="kpi__icon" aria-hidden="true">{tile.icon}</span>
                            <span className="kpi__value">{tile.value === undefined ? '—' : format(tile.value)}</span>
                            <span className="kpi__label">{tile.label}</span>
                            <span className="kpi__hint">{tile.hint}</span>
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
}

export default withI18n(Chart3);
