import type {AreaChartState} from "./chartTypes";
import type {ExamTypeRow} from "../reportTypes";
import API_BASE from '../api';
import React, {Component} from "react";
import PropTypes from "prop-types";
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
export default class Chart1Doctor extends Component<{course?: string}, AreaChartState> {
// /Dashboard/averageGPA
    static propTypes = {
        // The course to count. No course means an empty chart, not a request.
        course: PropTypes.string,
    };

    state: AreaChartState = {
        error: false,
        data: [],
        loading: true
    }
    async componentDidMount(){
        await this.load(this.props.course);
    }
    async componentDidUpdate(prevProps: {course?: string}){
        if (prevProps.course !== this.props.course) {
            await this.load(this.props.course);
        }
    }
    async load(course?: string){
        // No course chosen yet: nothing to count, and no request worth making.
        if (!course) {
            this.setState({ data: [], loading: false });
            return;
        }

        await axios.post<{chart1: ExamTypeRow[]}>(`${API_BASE}/api/Dashboard/relationExamType`, { course1: course }).then(res => {
            const rows = (res.data && res.data.chart1) || [];

            this.setState({
                data: rows.map(row => ({
                    name: String(row.exam_type),
                    uv: Number(row.avgFinalWork)
                })),
                loading: false
            });
        }).catch(() => {
            this.setState({ loading: false });
        });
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
                        <h4> Relation between passed students and examType</h4>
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
                    <Area type="monotone" dataKey="uv" stroke="#8787FF" fill="rgba(135, 135, 255, 1)" />
                </AreaChart>
      </ResponsiveContainer>
            </div>
        );
    }
}
// export default Chart1;