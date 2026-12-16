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

export default class Chart1 extends Component<NoProps, AreaChartState> {
    state: AreaChartState = {
        error: false,
        data: [],
        loading: true
    }

    async componentDidMount(){
        // One point per row the API returns, in year order. The API decides how
        // many years there are; nothing here assumes a fixed set, and the
        // average is plotted as it comes back rather than cut to a whole number.
        await axios.get<{chart1: {StudentYears: ReportNumber; StudentGPAs: ReportNumber}[]}>(`${API_BASE}/api/Dashboard/averageGPA`).then(res =>
        {
            const rows = (res.data && res.data.chart1) || [];

            this.setState({
                data: rows
                    .map(row => ({
                        name: String(row.StudentYears),
                        uv: Number(row.StudentGPAs)
                    }))
                    .sort((a, b) => a.name.localeCompare(b.name)),
                loading: false
            });
        }).catch(() => this.setState({ error: true, loading: false }));
    }

    render(){
        if (this.state.loading) {
            return <ChartLoading />;
        }

        if (this.state.error) {
            return <ChartFailed />;
        }
    const data = this.state.data;


        return (
      <div className="chart1 pt-4 ">
        <div className="container1 ">
            <div className="column-1 ps-5 ">
              <h4>Average of GPAs over years </h4>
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
        <Area type="monotone" dataKey="uv" stroke="#8787FF" fill="#8884d8" />
      </AreaChart>
      </ResponsiveContainer>
      </div>
    );
}
}
// export default Chart1;