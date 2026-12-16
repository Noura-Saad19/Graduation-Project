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

type Chart4DeanState = ChartStatus & Record<"CSDept" | "ISDept" | "ITDept" | "DSDept" | "AIDept", MetricValue>;

export default class Chart4Dean extends Component<NoProps, Chart4DeanState> {

    state: Chart4DeanState = {
        error: false,
        CSDept: [],
        ISDept: [],
        ITDept: [],
        DSDept: [],
        AIDept: [],
        loading: true
    }
    async componentDidMount(){
        await axios.get<MetricsPayload<"CSCount", "CSStudents">>(`${API_BASE}/api/Dashboard/getCSCount`).then(res =>
        {
            console.log(res);
            this.setState(
                {
                    CSDept: Number.parseInt(String(res.data.CSCount[0].CSStudents), 10)
                }
            );

            console.log(this.state.CSDept);
        }).catch(() => this.setState({ error: true, loading: false }))

        await axios.get<MetricsPayload<"ISCount", "ISStudents">>(`${API_BASE}/api/Dashboard/getISCount`).then(res =>
        {
            // console.log(res);
            this.setState({ISDept: Number.parseInt(String(res.data.ISCount[0].ISStudents), 10)});
            console.log(this.state.ISDept);
        });

        await axios.get<MetricsPayload<"ITCount", "ITStudents">>(`${API_BASE}/api/Dashboard/getITCount`).then(res =>
        {
            this.setState({ITDept: Number.parseInt(String(res.data.ITCount[0].ITStudents), 10)});
            console.log(this.state.ITDept);
        });
        await axios.get<MetricsPayload<"DSCount", "DSStudents">>(`${API_BASE}/api/Dashboard/getDSCount`).then(res =>
        {
            this.setState({DSDept: Number.parseInt(String(res.data.DSCount[0].DSStudents), 10)});
            console.log(this.state.DSDept);
        });
        await axios.get<MetricsPayload<"AICount", "AIStudents">>(`${API_BASE}/api/Dashboard/getAICount`).then(res =>
        {
            this.setState({AIDept: Number.parseInt(String(res.data.AICount[0].AIStudents), 10), loading: false});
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

