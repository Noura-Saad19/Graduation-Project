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

export default class chart1 extends Component {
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
        await axios.get(`${API_BASE}/api/Dashboard/averageGPA`).then(res =>
        {
            console.log(res);
            this.setState(
                {

                    average2017: Number.parseInt(res.data.chart1[1].StudentGPAs,10),
                    years2017: res.data.chart1[1].StudentYears,

                    average2018: Number.parseInt(res.data.chart1[2].StudentGPAs,10),
                    years2018: res.data.chart1[2].StudentYears,

                    average2019: Number.parseInt(res.data.chart1[4].StudentGPAs,10),
                    years2019: res.data.chart1[4].StudentYears,

                    average2020: Number.parseInt(res.data.chart1[3].StudentGPAs,10),
                    years2020: res.data.chart1[3].StudentYears,

                    average2021: Number.parseInt(res.data.chart1[0].StudentGPAs,10),
                    years2021: res.data.chart1[0].StudentYears,


                }
            );

            // console.log(this.state.average);
            // console.log(this.state.years);
        });




    }
    render(){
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
      <div className="chart1 pt-4 ">
        <div className="container1 ">
            <div className="column-1 ps-5 ">
              <h4>Average of GPAs over years </h4>
            </div>
            <div class="dash"></div>
        </div>
        
        <AreaChart
        width={650}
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
      </div>
    );
}
}
// export default Chart1;