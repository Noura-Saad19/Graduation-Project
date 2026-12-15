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
    state ={
        ExamType: [],
        avgFinalWork:[],
        ExamType1: [],
        avgFinalWork1:[],
        ExamType2: [],
        avgFinalWork2:[],
        ExamType3: [],
        avgFinalWork3:[],

        loading: true
    }
    async componentDidMount(){
        await axios.get(`${API_BASE}/api/Dashboard/relationExamType`).then(res =>
        {
            console.log(res);
            this.setState(
                {

                    ExamType: res.data.chart1[0].ExamType,
                    avgFinalWork: res.data.chart1[0].avgFinalWork,

                    ExamType1: res.data.chart1[1].ExamType,
                    avgFinalWork1:  res.data.chart1[1].avgFinalWork,

                    ExamType2:res.data.chart1[2].ExamType,
                    avgFinalWork2:  res.data.chart1[0].avgFinalWork,

                    ExamType3:res.data.chart1[3].ExamType,
                    avgFinalWork3:  res.data.chart1[3].avgFinalWork,


                }
            );

        });
    }
    render(){
// function Chart1(){
        const data = [
            {
                name: this.state.ExamType,
                uv: this.state.avgFinalWork
            },
            {
                name: this.state.ExamType1,
                uv: this.state.avgFinalWork1
            },
            {
                name: this.state.ExamType2,
                uv: this.state.avgFinalWork2
            },
            {
                name: this.state.ExamType3,
                uv: this.state.avgFinalWork3
            }
        ];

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