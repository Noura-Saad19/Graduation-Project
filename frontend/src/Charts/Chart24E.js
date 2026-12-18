import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
import ChartFrame from '../components/ChartFrame';
import Meter from '../components/Meter';
import {translate as tr} from '../i18n';

export default class Chart24E extends Component {
    state = {
        error: false,
        StudentPerformance: [],
        DoctorPerformance: [],
        loading: true

    }

    async componentDidMount() {
        try {
            const res = await axios.get(`${API_BASE}/api/Dashboard/studentPerformance`);
            const res2 = await axios.get(`${API_BASE}/api/Dashboard/doctorPerformance`);

            this.setState({
                StudentPerformance: Number.parseInt(res.data.StudentPerformance[0].StudentPerformance, 10),
                DoctorPerformance: Number.parseInt(res2.data.DoctorPerformance[0].DoctorPerformance, 10),
                loading: false
            });
        } catch (e) {
            this.setState({ error: true, loading: false });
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
            <div className="chart2">
                <ChartFrame
                    k="charts.deanRating"
                    title="Students and doctors, rated"
                    description="The average final mark of the students and the average score students gave their doctors, across the whole college."
                    unit="Each bar is a percentage out of 100."
                >
                    <Meter label={tr('charts.meter.students', "Students' average final mark")} value={this.state.StudentPerformance}/>
                    <Meter label={tr('charts.meter.doctors', 'Doctors, as rated by students')} value={this.state.DoctorPerformance}/>
                </ChartFrame>
            </div>
        );
    }
}
