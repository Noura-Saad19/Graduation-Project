import type {ChartStatus, MetricsPayload, MetricValue} from "./chartTypes";
import type {NoProps} from "../reportTypes";
import API_BASE from '../api';
import React, {Component} from "react";
import { PieChart, Pie, Cell ,
  ResponsiveContainer
} from "recharts";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
type Chart2State = ChartStatus & {StudentPerformance: MetricValue; DoctorPerformance: MetricValue; TAPerformance: MetricValue};

export default class Chart2 extends Component<NoProps, Chart2State> {

    state: Chart2State = {
        error: false,
        StudentPerformance:[],
        DoctorPerformance:[],
        TAPerformance:[],
        loading:true

    }
    async componentDidMount(){
        await axios.get<MetricsPayload<"StudentPerformance">>(`${API_BASE}/api/Dashboard/studentPerformance`).then(res =>
        {
            // console.log(res);
            this.setState({StudentPerformance: Number.parseInt(String(res.data.StudentPerformance[0].StudentPerformance), 10)});
            // console.log(this.state.StudentPerformance);
        }).catch(() => this.setState({ error: true, loading: false }));

        await axios.get<MetricsPayload<"TAPerformance">>(`${API_BASE}/api/Dashboard/TAPerformance`).then(res =>
        {
            this.setState({TAPerformance: Number.parseInt(String(res.data.TAPerformance[0].TAPerformance), 10)});
            // console.log(this.state.TAPerformance);
        });

        await axios.get<MetricsPayload<"DoctorPerformance">>(`${API_BASE}/api/Dashboard/doctorPerformance`).then(res =>
        {
            this.setState({DoctorPerformance: Number.parseInt(String(res.data.DoctorPerformance[0].DoctorPerformance), 10), loading: false});
            // console.log(this.state.DoctorPerformance);
        });


    }
    // async componentDidMount(){
    //     const res=await axios.get('http://127.0.0.1:8000/api/Dashboard/studentPerformance');
    //
    //     console.log(res.data.StudentPerformance[0].StudentPerformance);
    //     let result=Number.parseInt(String(res.data.StudentPerformance[0].StudentPerformance), 10);
    //
    //     console.log(result);
    //     if(res.status === 200)
    //     {
    //         // console.log(res.data.StudentPerformance)
    //         // this.setState({
    //         //     StudentPerformance:Number.parseInt(String(res.data.StudentPerformance[0].StudentPerformance), 10),
    //         //     // res.data.StudentPerformance,
    //         //     loading:false
    //         // });
    //         this.setState({StudentPerformance: Number.parseInt(String(res.data.StudentPerformance[0].StudentPerformance), 10)});
    //
    //         console.log(this.state.StudentPerformance);
    //     }
    // }


    render(){
        if (this.state.loading) {
            return <ChartLoading />;
        }

        if (this.state.error) {
            return <ChartFailed />;
        }
    const data1 = [
      {
          name: "Group A",
          value:this.state.StudentPerformance
      },

    ];

    const data2 = [
      { name: "Group A", value: this.state.TAPerformance },
    ];
    const data3 = [
      { name: "Group A", value: this.state.DoctorPerformance },
    ];
    const color1 = ["#20213D"];
    const color2 = ["#859BB0"];
    const color3 = ["#A1D4DB"];


        return (


      <div className="chart2">
        <div className="container1">

            <div className="column-1">
              <h5>Students Performance</h5>
                <h5>{this.state.StudentPerformance} %</h5>
            </div>
            <div className="column-2">
              <h5>Teacher Assistants Performance</h5>
                <h5>{this.state.TAPerformance} %</h5>

            </div>
            <div className="column-3">
              <h5>Doctors Performance</h5>
                <h5>{this.state.DoctorPerformance} %</h5>
            </div>
        </div>

    <ResponsiveContainer width="100%" height={400}><PieChart height={400}>

      <Pie
        data={data1}
        cx={110}
        cy={100}
        startAngle={0}
        endAngle={Number(this.state.StudentPerformance)}
        innerRadius={60}
        outerRadius={80}
        fill="#8884d8"
        paddingAngle={5}
        dataKey="value"
      >

        {
            data1.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={color1[index % color1.length]} />
                )
            )
        }
      </Pie>

      <Pie
        data={data2}
        cx={330}
        cy={110}
        startAngle={15}
        endAngle={Number(this.state.TAPerformance)}
        innerRadius={60}
        outerRadius={80}
        fill="#8884d8"
        paddingAngle={5}
        dataKey="value"
      >
        {
            data2.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={color2[index % color2.length]} />
                )
            )
        }
      </Pie>

        <Pie
        data={data3}
        cx={580}
        cy={110}
        startAngle={10}
        endAngle={Number(this.state.DoctorPerformance)}
        innerRadius={60}
        outerRadius={80}
        fill="#8884d8"
        paddingAngle={5}
        dataKey="value"
      >
        {data3.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={color3[index % color3.length]} />
        ))}
      </Pie>

    </PieChart>
      </ResponsiveContainer>
    </div>
    );
}
}
// export default Chart2;
