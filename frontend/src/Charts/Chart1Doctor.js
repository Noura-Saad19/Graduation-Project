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
import ChartFrame from '../components/ChartFrame';
import {translate as tr} from '../i18n';
export default class Chart1Doctor extends Component {
// /Dashboard/averageGPA
    static propTypes = {
        // The course to count. No course means an empty chart, not a request.
        course: PropTypes.string,
    };

    state = {
        error: false,
        data: [],
        loading: true
    }
    async componentDidMount(){
        await this.load(this.props.course);
    }
    async componentDidUpdate(prevProps){
        if (prevProps.course !== this.props.course) {
            await this.load(this.props.course);
        }
    }
    async load(course){
        // No course chosen yet: nothing to count, and no request worth making.
        if (!course) {
            this.setState({ data: [], loading: false });
            return;
        }

        await axios.post(`${API_BASE}/api/Dashboard/relationExamType`, { course1: course }).then(res => {
            const rows = (res.data && res.data.chart1) || [];

            this.setState({
                data: rows.map(row => ({
                    name: String(row.exam_type),
                    // The mark, not the number of students: the axis under this
                    // chart is "average final mark out of 100", and the count was
                    // being plotted on it as if it were a score.
                    uv: Number(row.avgFinalMark)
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
                <ChartFrame
                    k="charts.examByType"
                    title="Average final mark by exam type"
                    description="For the course chosen above: the average final mark of the students who sat each exam type."
                    unit="Vertical axis: average final mark out of 100. Horizontal axis: exam type."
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
                    <XAxis dataKey="name" label={{value: tr('charts.examType.xAxis', 'Exam type'), position: 'insideBottom', offset: -6}} />
                    <YAxis domain={[0, 100]} label={{value: tr('charts.examType.yAxis', 'Average final mark (0-100)'), angle: -90, position: 'insideLeft'}} />
                    <Tooltip />
                    <Area type="monotone" dataKey="uv" stroke="#8787FF" fill="rgba(135, 135, 255, 1)" />
                </AreaChart>
      </ResponsiveContainer>
                </ChartFrame>
            </div>
        );
    }
}
// export default Chart1;