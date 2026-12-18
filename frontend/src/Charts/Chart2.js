import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
import ChartFrame from '../components/ChartFrame';
import Meter from '../components/Meter';
import {translate as tr} from '../i18n';
export default class Chart2 extends Component {

    state={
        error: false,
        StudentPerformance:[],
        DoctorPerformance:[],
        TAPerformance:[],
        loading:true

    }
    async componentDidMount(){
        await axios.get(`${API_BASE}/api/Dashboard/studentPerformance`).then(res =>
        {
            // console.log(res);
            this.setState({StudentPerformance: Number.parseInt(res.data.StudentPerformance[0].StudentPerformance, 10)});
            // console.log(this.state.StudentPerformance);
        }).catch(() => this.setState({ error: true, loading: false }));

        await axios.get(`${API_BASE}/api/Dashboard/TAPerformance`).then(res =>
        {
            this.setState({TAPerformance: Number.parseInt(res.data.TAPerformance[0].TAPerformance, 10)});
            // console.log(this.state.TAPerformance);
        });

        await axios.get(`${API_BASE}/api/Dashboard/doctorPerformance`).then(res =>
        {
            this.setState({DoctorPerformance: Number.parseInt(res.data.DoctorPerformance[0].DoctorPerformance, 10), loading: false});
            // console.log(this.state.DoctorPerformance);
        });


    }
    // async componentDidMount(){
    //     const res=await axios.get('http://127.0.0.1:8000/api/Dashboard/studentPerformance');
    //
    //     console.log(res.data.StudentPerformance[0].StudentPerformance);
    //     let result=Number.parseInt(res.data.StudentPerformance[0].StudentPerformance, 10);
    //
    //     console.log(result);
    //     if(res.status === 200)
    //     {
    //         // console.log(res.data.StudentPerformance)
    //         // this.setState({
    //         //     StudentPerformance:Number.parseInt(res.data.StudentPerformance[0].StudentPerformance, 10),
    //         //     // res.data.StudentPerformance,
    //         //     loading:false
    //         // });
    //         this.setState({StudentPerformance: Number.parseInt(res.data.StudentPerformance[0].StudentPerformance, 10)});
    //
    //         console.log(this.state.StudentPerformance);
    //     }
    // }


    render(){
        if (this.state.loading) {
            return <ChartLoading />;
        }

        if (this.state.error) {
            return <ChartFailed />;
        }

        return (
            <div className="chart2">
                <ChartFrame
                    k="charts.rating"
                    title="How the teaching is rated, and how the students do"
                    description="Three averages from the whole warehouse: the students' final marks, and the scores students gave their teaching assistants and their doctors."
                    unit="Each bar is a percentage out of 100."
                >
                    <Meter label={tr('charts.meter.students', "Students' average final mark")} value={this.state.StudentPerformance}/>
                    <Meter label={tr('charts.meter.tas', 'Teaching assistants, as rated by students')} value={this.state.TAPerformance}/>
                    <Meter label={tr('charts.meter.doctors', 'Doctors, as rated by students')} value={this.state.DoctorPerformance}/>
                </ChartFrame>
            </div>
        );
    }
}
