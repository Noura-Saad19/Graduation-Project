import API_BASE from '../api';
import React, {Component} from "react";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
import ChartFrame from '../components/ChartFrame';
import BarList from '../components/BarList';

export default class Chart4Dean extends Component {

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
        await axios.get(`${API_BASE}/api/Dashboard/getCSCount`).then(res =>
        {
            console.log(res);
            this.setState(
                {
                    CSDept: Number.parseInt(res.data.CSCount[0].CSStudents,10)
                }
            );

            console.log(this.state.CSDept);
        }).catch(() => this.setState({ error: true, loading: false }))

        await axios.get(`${API_BASE}/api/Dashboard/getISCount`).then(res =>
        {
            // console.log(res);
            this.setState({ISDept: Number.parseInt(res.data.ISCount[0].ISStudents, 10)});
            console.log(this.state.ISDept);
        });

        await axios.get(`${API_BASE}/api/Dashboard/getITCount`).then(res =>
        {
            this.setState({ITDept: Number.parseInt(res.data.ITCount[0].ITStudents, 10)});
            console.log(this.state.ITDept);
        });
        await axios.get(`${API_BASE}/api/Dashboard/getDSCount`).then(res =>
        {
            this.setState({DSDept: Number.parseInt(res.data.DSCount[0].DSStudents, 10)});
            console.log(this.state.DSDept);
        });
        await axios.get(`${API_BASE}/api/Dashboard/getAICount`).then(res =>
        {
            this.setState({AIDept: Number.parseInt(res.data.AICount[0].AIStudents, 10), loading: false});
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
            {label: 'CS', value: this.state.CSDept, display: String(this.state.CSDept)},
            {label: 'IS', value: this.state.ISDept, display: String(this.state.ISDept)},
            {label: 'IT', value: this.state.ITDept, display: String(this.state.ITDept)},
            {label: 'DS', value: this.state.DSDept, display: String(this.state.DSDept)},
            {label: 'AI', value: this.state.AIDept, display: String(this.state.AIDept)},
        ];
        const max = Math.max(1, ...rows.map((row) => Number(row.value) || 0));

        return (
            <div className="chart4 pb-4">
                <ChartFrame
                    k="charts.deptStudents"
                    title="Students per department"
                    description="How many students each department has in the warehouse."
                    unit="Bars are drawn against the largest department."
                >
                    <BarList rows={rows} max={max} unitLabel="Number of students." />
                </ChartFrame>
            </div>
        );
    }
}
