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
export default class Chart1Dean extends Component {
// /Dashboard/averageGPA
    state ={
        average2017: [],
        years2017:[],
        average2018: [],
        years2018:[],
        average2019: [],
        years2019:[],
        average2020: [],
        years2020:[],
        average2021: [],
        years2021:[],
        loading: true
    }
    async componentDidMount(){
        await axios.get(`${API_BASE}/api/Dashboard/relationBetSuccessYears`).then(res =>
        {
            console.log(res);
            this.setState(
                {

                    average2017: Number.parseInt(res.data.chart1[0].countSuccess,10),
                    years2017: res.data.chart1[0].Years,

                    average2018: Number.parseInt(res.data.chart1[1].countSuccess,10),
                    years2018: res.data.chart1[1].Years,

                    average2019: Number.parseInt(res.data.chart1[2].countSuccess,10),
                    years2019: res.data.chart1[2].Years,

                    average2020: Number.parseInt(res.data.chart1[3].countSuccess,10),
                    years2020: res.data.chart1[3].Years,

                    average2021: Number.parseInt(res.data.chart1[4].countSuccess,10),
                    years2021: res.data.chart1[4].Years,
                }
            );

        });
    }
    render(){
// function Chart1(){
        const data = [
            {
                name: this.state.years2017,
                uv: this.state.average2017
            },
            {
                name: this.state.years2018,
                uv: this.state.average2018
            },
            {
                name: this.state.years2019,
                uv: this.state.average2019
            },
            {
                name: this.state.years2020,
                uv: this.state.average2020
            },
            {
                name: this.state.years2021,
                uv: this.state.average2021
            },
        ];

        return (
            <div className="chart1 pt-4">
                <div className="container1">
                    <div className="column-1 ps-5 ">
                        <h4>Number of students have not Successeded Over Years</h4>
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