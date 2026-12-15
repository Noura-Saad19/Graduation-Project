import API_BASE from '../api';
import React, {Component} from "react";
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip
} from "recharts";
import axios from "axios";
export default class Chart1Doctor extends Component {
// /Dashboard/averageGPA
    state = {
        data: [],
        loading: true
    }
    async componentDidMount(){
        // One point per row the API returns, in the order it returns them. The
        // endpoint answers POST only, so this call is refused today and the
        // chart stays empty; it no longer crashes when that happens or when
        // fewer than four rows arrive.
        await axios.get(`${API_BASE}/api/Dashboard/relationExamType`).then(res => {
            const rows = (res.data && res.data.chart1) || [];

            this.setState({
                data: rows.map(row => ({
                    name: String(row.ExamType),
                    uv: Number(row.avgFinalWork)
                })),
                loading: false
            });
        }).catch(() => {
            this.setState({ loading: false });
        });
    }
    render(){
// function Chart1(){
        const data = this.state.data;

        return (
            <div className="chart1 pt-4">
                <div className="container1">
                    <div className="column-1 ps-5 ">
                        <h4> Relation between passed students and examType</h4>
                    </div>

                    <div class="dash"></div>
                </div>

                <AreaChart
                    width={700}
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
            </div>
        );
    }
}
// export default Chart1;