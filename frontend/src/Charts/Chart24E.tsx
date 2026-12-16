import type {ChartStatus, MetricsPayload, MetricValue} from "./chartTypes";
import type {NoProps} from "../reportTypes";
import API_BASE from '../api';
import React, {Component} from "react";
import {PieChart, Pie, Cell,
  ResponsiveContainer
} from "recharts";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';

type Chart24EState = ChartStatus & {StudentPerformance: MetricValue; DoctorPerformance: MetricValue};

export default class Chart24E extends Component<NoProps, Chart24EState> {
    state: Chart24EState = {
        error: false,
        StudentPerformance: [],
        DoctorPerformance: [],
        loading: true

    }

    async componentDidMount() {
        try {
            const res = await axios.get<MetricsPayload<"StudentPerformance">>(`${API_BASE}/api/Dashboard/studentPerformance`);
            const res2 = await axios.get<MetricsPayload<"DoctorPerformance">>(`${API_BASE}/api/Dashboard/doctorPerformance`);

            this.setState({
                StudentPerformance: Number.parseInt(String(res.data.StudentPerformance[0].StudentPerformance), 10),
                DoctorPerformance: Number.parseInt(String(res2.data.DoctorPerformance[0].DoctorPerformance), 10),
                loading: false
            });
        } catch (e) {
            this.setState({ error: true, loading: false });
        }


    }


    render() {
        if (this.state.loading) {
            return <ChartLoading />;
        }

        if (this.state.error) {
            return <ChartFailed />;
        }

        const data1 = [
            {name: "Group A", value: 400},
        ];
        const data2 = [
            {name: "Group A", value: 400},
        ];

        const color1 = ["#20213D"];
        const color2 = ["#859BB0"];
        return (
            <div className="chart2">
                <div className="container1">
                    <div className="column-1 ms-5">
                        <h5>Students Performance</h5>
                        <h5>{this.state.StudentPerformance}%</h5>
                    </div>
                    <div className="column-3 ms-5">
                        <h5>Doctors Performance</h5>
                        <h5>{this.state.DoctorPerformance}%</h5>
                    </div>
                </div>
                <ResponsiveContainer width="100%" height={400}><PieChart height={400}>
                    <Pie
                        data={data1}
                        cx={140}
                        cy={100}
                        startAngle={60}
                        endAngle={Number(this.state.StudentPerformance)}
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data1.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={color1[index % color1.length]}/>
                        ))}
                    </Pie>
                    <Pie
                        data={data2}
                        cx={370}
                        cy={100}
                        startAngle={15}
                        endAngle={Number(this.state.DoctorPerformance)}
                        innerRadius={60}
                        outerRadius={80}
                        fill="#8884d8"
                        paddingAngle={5}
                        dataKey="value"
                    >
                        {data2.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={color2[index % color2.length]}/>
                        ))}
                    </Pie>
                </PieChart>
      </ResponsiveContainer>
            </div>
        );
    }
}
// export default Chart2;
