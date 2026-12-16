import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
import ChartFrame from '../components/ChartFrame';
import BarList from '../components/BarList';

export default class Chart4 extends Component {

    state ={
        error: false,
            CSDept: [],
            ISDept: [],
            ITDept: [],
            DSDept: [],
            AIDept: [],
            loading: true
        }
    async componentDidMount(){
        await axios.get(`${API_BASE}/api/Dashboard/getCSPerformance`).then(res =>
        {
            console.log(res);
            this.setState(
                {
                    CSDept: Number.parseFloat(res.data.CSPerformance[0].CSStudents)
                }
                );

            console.log(this.state.CSDept);
        }).catch(() => this.setState({ error: true, loading: false }))

        await axios.get(`${API_BASE}/api/Dashboard/getISPerformance`).then(res =>
        {
            // console.log(res);
            this.setState({ISDept: Number.parseFloat(res.data.ISPerformance[0].ISStudents)});
            console.log(this.state.ISDept);
        });

        await axios.get(`${API_BASE}/api/Dashboard/getITPerformance`).then(res =>
        {
            this.setState({ITDept: Number.parseFloat(res.data.ITPerformance[0].ITStudents)});
            console.log(this.state.ITDept);
        });
        await axios.get(`${API_BASE}/api/Dashboard/getDSPerformance`).then(res =>
        {
            this.setState({DSDept: Number.parseFloat(res.data.DSPerformance[0].DSStudents)});
            console.log(this.state.DSDept);
        });
        await axios.get(`${API_BASE}/api/Dashboard/getAIPerformance`).then(res =>
        {
            this.setState({AIDept: Number.parseFloat(res.data.AIPerformance[0].AIStudents), loading: false});
            console.log(this.state.AIDept);
        });

    }



    render(){
        if (this.state.loading) {
            return <ChartLoading />;
        }

        if (this.state.error) {
            return <ChartFailed />;
        }

        const rows = [
            {label: 'CS', value: this.state.CSDept},
            {label: 'IS', value: this.state.ISDept},
            {label: 'IT', value: this.state.ITDept},
            {label: 'DS', value: this.state.DSDept},
            {label: 'AI', value: this.state.AIDept},
        ];

        return (
            <div className="chart4 pb-4">
                <ChartFrame
                    k="charts.deptGpa"
                    title="Average GPA by department"
                    description="The average grade point average of the students in each department."
                    unit="Each bar runs from 0 to 4, the GPA scale."
                >
                    <BarList rows={rows} max={4} unitLabel="Average GPA, 0 to 4." />
                </ChartFrame>
            </div>
        );
    }
}
