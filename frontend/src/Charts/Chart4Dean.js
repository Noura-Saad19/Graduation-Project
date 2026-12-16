import API_BASE from '../api';
import React, {Component} from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
,
  ResponsiveContainer
} from "recharts";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
import ChartFrame from '../components/ChartFrame';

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
// function Chart4(){
        const data = [
        {name: "IS", students: this.state.ISDept},
        {name: "IT", students: this.state.ITDept},
        {name: "CS", students: this.state.CSDept},
        {name: "DS", students: this.state.DSDept},
        {name: "AI", students: this.state.AIDept}
      ];
        return (
            <div className="chart4 pb-4">
                <ChartFrame
                    title="Students per department"
                    description="How many students each department has in the warehouse."
                    unit="Vertical axis: number of students. Horizontal axis: department."
                >
                <ResponsiveContainer width="100%" height={380}><BarChart
                    height={300}
                    data={data}
                    margin={{
                        top: 20,
                        right: 30,
                        left: 20,
                        bottom:5
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" label={{value: 'Department', position: 'insideBottom', offset: -6}} />
                    <YAxis label={{value: 'Students', angle: -90, position: 'insideLeft'}} />
                    <Tooltip />
                    <Bar dataKey="students" fill="#5C66D0" name="Students" />
                </BarChart>
      </ResponsiveContainer>
                </ChartFrame>
            </div>
        );
    }
}
// export default Chart4;

