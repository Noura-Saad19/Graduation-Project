import type {ChartStatus, MetricsPayload, MetricValue} from "./chartTypes";
import type {NoProps} from "../reportTypes";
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

type Chart4State = ChartStatus & Record<"CSDept" | "ISDept" | "ITDept" | "DSDept" | "AIDept", MetricValue>;

export default class Chart4 extends Component<NoProps, Chart4State> {

    state: Chart4State = {
        error: false,
            CSDept: [],
            ISDept: [],
            ITDept: [],
            DSDept: [],
            AIDept: [],
            loading: true
        }
    async componentDidMount(){
        await axios.get<MetricsPayload<"CSPerformance", "CSStudents">>(`${API_BASE}/api/Dashboard/getCSPerformance`).then(res =>
        {
            console.log(res);
            this.setState(
                {
                    CSDept: Number.parseInt(String(res.data.CSPerformance[0].CSStudents), 10)
                }
                );

            console.log(this.state.CSDept);
        }).catch(() => this.setState({ error: true, loading: false }))

        await axios.get<MetricsPayload<"ISPerformance", "ISStudents">>(`${API_BASE}/api/Dashboard/getISPerformance`).then(res =>
        {
            // console.log(res);
            this.setState({ISDept: Number.parseInt(String(res.data.ISPerformance[0].ISStudents), 10)});
            console.log(this.state.ISDept);
        });

        await axios.get<MetricsPayload<"ITPerformance", "ITStudents">>(`${API_BASE}/api/Dashboard/getITPerformance`).then(res =>
        {
            this.setState({ITDept: Number.parseInt(String(res.data.ITPerformance[0].ITStudents), 10)});
            console.log(this.state.ITDept);
        });
        await axios.get<MetricsPayload<"DSPerformance", "DSStudents">>(`${API_BASE}/api/Dashboard/getDSPerformance`).then(res =>
        {
            this.setState({DSDept: Number.parseInt(String(res.data.DSPerformance[0].DSStudents), 10)});
            console.log(this.state.DSDept);
        });
        await axios.get<MetricsPayload<"AIPerformance", "AIStudents">>(`${API_BASE}/api/Dashboard/getAIPerformance`).then(res =>
        {
            this.setState({AIDept: Number.parseInt(String(res.data.AIPerformance[0].AIStudents), 10), loading: false});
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
        {
          name: "IS",
          IS: this.state.ISDept
        },
        {
          name: "IT",
          IT: this.state.ITDept
        },
        {
          name: "CS",
          CS: this.state.CSDept
        },
        {
          name: "DS",
          DS: this.state.DSDept
        },
        {
          name: "AI",
          AI: this.state.AIDept
        }
      ];   
    return (
      <div className="chart4 pb-4">
        <ResponsiveContainer width="100%" height={400}><BarChart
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
      <XAxis dataKey="name" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Bar dataKey="IS" stackId="a" fill="#165146" />
      <Bar dataKey="IT" stackId="a" fill="#365068" />
      <Bar dataKey="CS" stackId="a" fill="#622727" />
      <Bar dataKey="DS" stackId="a" fill="#1E174E" />
      <Bar dataKey="AI" stackId="a" fill="#694568" />
    </BarChart>
      </ResponsiveContainer>
    </div>
    );
}
}
// export default Chart4;

