import type {AreaChartState} from "./chartTypes";
import type {NoProps, ReportNumber} from "../reportTypes";
import API_BASE from '../api';
import React, {Component} from "react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
,
  ResponsiveContainer
} from "recharts";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
export default class Chart1Dean extends Component<NoProps, AreaChartState> {
// /Dashboard/averageGPA
    state: AreaChartState = {
        error: false,
        data: [],
        loading: true
    }
    async componentDidMount(){
        // One point per row the API returns, in year order. The API decides how
        // many years there are; nothing here assumes a fixed set of five.
        try {
            const res = await axios.get<{chart1: {Years: ReportNumber; countFailed: ReportNumber}[]}>(`${API_BASE}/api/Dashboard/relationBetSuccessYears`);
            const rows = (res.data && res.data.chart1) || [];

            this.setState({
                data: rows
                    .map(row => ({
                        name: String(row.Years),
                        uv: Number(row.countFailed)
                    }))
                    .sort((a, b) => a.name.localeCompare(b.name)),
                loading: false
            });
        } catch (e) {
            this.setState({ error: true, loading: false });
        }
    }
    render(){
        if (this.state.loading) {
            return <ChartLoading />;
        }

        if (this.state.error) {
            return <ChartFailed />;
        }
// function Chart1(){
        const data = this.state.data;

        return (
            <div className="chart1 pt-4">
                <div className="container1">
                    <div className="column-1 ps-5 ">
                        <h4>Failed course results, by year</h4>
                    </div>

                    <div className="dash"></div>
                </div>

                <ResponsiveContainer width="100%" height={400}><AreaChart
                    height={400}
                    data={data}
                    margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 0
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="uv" stroke="#8787FF" fill="rgba(135, 135, 255, 1)"
                          isAnimationActive={false} />
                </AreaChart>
      </ResponsiveContainer>
            </div>
        );
    }
}
// export default Chart1;