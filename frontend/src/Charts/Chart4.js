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
                    CSDept: Number.parseInt(res.data.CSPerformance[0].CSStudents,10)
                }
                );

            console.log(this.state.CSDept);
        }).catch(() => this.setState({ error: true, loading: false }))

        await axios.get(`${API_BASE}/api/Dashboard/getISPerformance`).then(res =>
        {
            // console.log(res);
            this.setState({ISDept: Number.parseInt(res.data.ISPerformance[0].ISStudents, 10)});
            console.log(this.state.ISDept);
        });

        await axios.get(`${API_BASE}/api/Dashboard/getITPerformance`).then(res =>
        {
            this.setState({ITDept: Number.parseInt(res.data.ITPerformance[0].ITStudents, 10)});
            console.log(this.state.ITDept);
        });
        await axios.get(`${API_BASE}/api/Dashboard/getDSPerformance`).then(res =>
        {
            this.setState({DSDept: Number.parseInt(res.data.DSPerformance[0].DSStudents, 10)});
            console.log(this.state.DSDept);
        });
        await axios.get(`${API_BASE}/api/Dashboard/getAIPerformance`).then(res =>
        {
            this.setState({AIDept: Number.parseInt(res.data.AIPerformance[0].AIStudents, 10), loading: false});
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
        {name: "IS", gpa: this.state.ISDept},
        {name: "IT", gpa: this.state.ITDept},
        {name: "CS", gpa: this.state.CSDept},
        {name: "DS", gpa: this.state.DSDept},
        {name: "AI", gpa: this.state.AIDept}
      ];   
    return (
      <div className="chart4 pb-4">
        <ChartFrame
            title="Average GPA by department"
            description="The average grade point average of the students in each department."
            unit="Vertical axis: average GPA on the 0 to 4 scale. Horizontal axis: department."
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
      <YAxis domain={[0, 4]} label={{value: 'Average GPA (0-4)', angle: -90, position: 'insideLeft'}} />
      <Tooltip />
      <Bar dataKey="gpa" fill="#5C66D0" name="Average GPA" />
    </BarChart>
      </ResponsiveContainer>
        </ChartFrame>
    </div>
    );
}
}
// export default Chart4;

