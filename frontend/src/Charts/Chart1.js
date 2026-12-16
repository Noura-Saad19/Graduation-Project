import API_BASE from '../api';
import React, {Component} from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
import ChartFrame from '../components/ChartFrame';

export default class Chart1 extends Component {
    state = {
        error: false,
        data: [],
        loading: true
    }

    async componentDidMount(){
        // One point per row the API returns, in year order. The API decides how
        // many years there are; nothing here assumes a fixed set, and the
        // average is plotted as it comes back rather than cut to a whole number.
        await axios.get(`${API_BASE}/api/Dashboard/averageGPA`).then(res =>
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
            <div className="chart1 pt-4">
                <ChartFrame
                    k="charts.gpa"
                    title="Average GPA by year"
                    description="The average grade point average of the students in each academic year, across the whole faculty."
                    unit="Vertical axis: average GPA on the 0 to 4 scale. Horizontal axis: academic year."
                    footnote="The yearly averages sit within a hundredth of a point of each other, so the line is nearly flat on purpose. The exact average is written above each point; the axis keeps its full 0 to 4 range rather than zooming in, which would make a hundredth of a point look like a trend."
                >
                    <ResponsiveContainer width="100%" height={380}>
                        <LineChart
                            data={data}
                            margin={{top: 24, right: 40, left: 20, bottom: 30}}
                        >
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                                dataKey="name"
                                label={{value: 'Academic year', position: 'insideBottom', offset: -18}}
                            />
                            <YAxis
                                domain={[0, 4]}
                                ticks={[0, 1, 2, 3, 4]}
                                label={{value: 'Average GPA (0-4)', angle: -90, position: 'insideLeft', offset: -5}}
                            />
                            <Tooltip formatter={(value) => [Number(value).toFixed(4), 'Average GPA']} />
                            <Line
                                type="monotone"
                                dataKey="uv"
                                stroke="#5C66D0"
                                strokeWidth={2}
                                dot={{r: 4}}
                                isAnimationActive={false}
                                label={{position: 'top', fontSize: 12, fill: '#3d4258',
                                    formatter: (value) => Number(value).toFixed(4)}}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartFrame>
            </div>
        );
    }
}
