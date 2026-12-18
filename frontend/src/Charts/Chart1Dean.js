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
import ChartFrame from '../components/ChartFrame';
import {translate as tr} from '../i18n';
export default class Chart1Dean extends Component {
// /Dashboard/averageGPA
    state = {
        error: false,
        data: [],
        loading: true
    }
    async componentDidMount(){
        // One point per row the API returns, in year order. The API decides how
        // many years there are; nothing here assumes a fixed set of five.
        try {
            const res = await axios.get(`${API_BASE}/api/Dashboard/relationBetSuccessYears`);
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
                <ChartFrame
                    k="charts.failedByYear"
                    title="Failed course results, by year"
                    description="How many course results came out below the pass mark in each academic year: one result is one student in one course."
                    unit="Vertical axis: number of failing results. Horizontal axis: academic year."
                >
                <ResponsiveContainer width="100%" height={380}><AreaChart
                    height={400}
                    data={data}
                    margin={{
                        top: 10,
                        right: 30,
                        left: 0,
                        bottom: 26
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" label={{value: tr('charts.failedByYear.xAxis', 'Academic year'), position: 'insideBottom', offset: -6}} />
                    <YAxis label={{value: tr('charts.failedByYear.yAxis', 'Failing results'), angle: -90, position: 'insideLeft'}} />
                    <Tooltip />
                    <Area type="monotone" dataKey="uv" stroke="#8787FF" fill="rgba(135, 135, 255, 1)"
                          isAnimationActive={false} />
                </AreaChart>
      </ResponsiveContainer>
                </ChartFrame>
            </div>
        );
    }
}
// export default Chart1;