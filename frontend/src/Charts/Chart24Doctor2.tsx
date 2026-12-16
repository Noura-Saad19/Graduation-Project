import type {NoProps, ReportNumber} from "../reportTypes";
import API_BASE from '../api';
import {doctorCourses} from '../courses';
import React, {Component} from "react";
import {PieChart, Pie, Cell,
  ResponsiveContainer
} from "recharts";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
import Navbar from "../Navbar/Horizontal/Navbar";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
// import DoctorDashboard from "../Dashboards/DoctorDashboard";
import About from "../pages/About";
import Table from "react-bootstrap/Table";
import Chart1Doctor from "./Chart1Doctor";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import TechnicalTeam from "../pages/TechnicalTeam";
import Chart24Doctor from "./Chart24Doctor";
import DoctorReport2 from "../Reports/DoctorReport2";

type CourseDashboardState = {error: boolean; course1: string; TAper: ReportNumber; Attendper: ReportNumber; Studentper: ReportNumber; loading?: boolean};

export default class Chart24Doctor2 extends Component<NoProps, CourseDashboardState> {
    //
    // state = {
    //     StudentPerformanceForCourse: [],
    //     TAPerformanceForCourse: [],
    //     AttendancePercentageForCourse:[],
    //     loading: true
    //
    // }
    // async componentDidMount() {
    //     // await axios.get('http://127.0.0.1:8000/api/Dashboard/studentPerformanceForCourse').then(res => {
    //     //     // console.log(res);
    //     //     this.setState({
    //     //         StudentPerformanceForCourse: Number.parseInt(res.data.studentPerformanceForCourse[0].StudentPerformanceForCourse, 10)
    //     //     }).catch(() => this.setState({ error: true, loading: false }))
    //     //     // console.log(this.state.StudentPerformanceForCourse);
    //     // });
    //
    //     // await axios.get('http://127.0.0.1:8000/api/Dashboard/TAPerformanceForCourse').then(res => {
    //     //     this.setState({TAPerformanceForCourse: Number.parseInt(res.data.TAPerformanceForCourse[0].TAPerformanceForCourse, 10)});
    //     //     // console.log(this.state.TAPerformanceForCourse);
    //     // });
    //
    //     // await axios.get('http://127.0.0.1:8000/api/Dashboard/attendancePercentageForCourse').then(res => {
    //     //     // console.log(res);
    //     //     this.setState({
    //     //         AttendancePercentageForCourse: Number.parseInt(res.data.attendancePercentageForCourse[0].AtendancePercentage, 10)
    //     //     });
    //     //     // console.log(this.state.AttendancePercentageForCourse);
    //     // });
    //
    // }
    pct(value: ReportNumber) {
        // A percentage shown to one decimal, not cut to a whole number: 66.7
        // stays 66.7. The pie's angle still takes the value itself. With no
        // course chosen there is no value, and the page says so rather than
        // showing a percent sign with nothing in front of it.
        if (value === '' || value === null || isNaN(Number(value))) {
            return 'n/a';
        }

        return Number(value).toFixed(1) + ' %';
    }

    constructor(props: NoProps) {
        super(props);
        this.state = {
            error: false,
            course1: "",
            TAper: "",
            Attendper:"",
            Studentper:""


        }
        this.handleClick = this.handleClick.bind(this);
    }

    componentDidMount() {
        // One course is not a choice: load it, rather than asking the doctor to
        // pick the only option every time they open the dashboard.
        const courses = doctorCourses();

        if (courses.length === 1) {
            this.handleClick(courses[0].course_name);
        }
    }


    async handleClick(value: string) {

        const Datas = {
            course1: value,
            // course2:value
        };
        console.log(Datas);

        console.log(Datas.course1);

        const response=   await axios.post<{TAper: ReportNumber}>(`${API_BASE}/api/Dashboard/TAPerformanceForCourse`, Datas);
        this.setState({
            course1: value,
            TAper: response.data.TAper,
            loading: false
        });
        // localStorage.setItem("TAper", response.data.TAper);

        const response1=  await axios.post<{Attendper: ReportNumber}>(`${API_BASE}/api/Dashboard/attendancePercentageForCourse`, Datas);
        console.log(response1.data);
        // localStorage.setItem("Attendper", response1.data.Attendper);
        this.setState({
            Attendper: response1.data.Attendper,
            loading: false
        });

        const response2=   await axios.post<{Studentper: ReportNumber}>(`${API_BASE}/api/Dashboard/studentPerformanceForCourse`, Datas);
        this.setState({
            Studentper: response2.data.Studentper,
            loading: false
        });
        console.log(response2.data);
        // localStorage.setItem("Studentper", response.data.Studentper);

    }
    render() {
        if (this.state.loading) {
            return <ChartLoading />;
        }

        if (this.state.error) {
            return <ChartFailed />;
        }
        // const TAper=Number.parseInt(localStorage.getItem('TAper'),10);
        // const attendanceper=Number.parseInt(localStorage.getItem('Attendper'),10);
        // const studentper=Number.parseInt(localStorage.getItem('Studentper'),10);
        var k = JSON.parse(localStorage.getItem("c") ?? "null");
        const courses = doctorCourses();

        const data1 = [
            {
                name: "Group A",
                value: this.state.Studentper
                // this.state.StudentPerformanceForCourse
            },
        ];
        const data2 = [
            {name: "Group A", value: this.state.TAper
                // this.state.TAPerformanceForCourse
            },
        ];
        const data3 = [
            { name: "Group A", value: this.state.Attendper
                // this.state.AttendancePercentageForCourse
            },
        ];

        const color1 = ["#20213D"];
        const color2 = ["#859BB0"];
        const color3 = ["#A1D4DB"];

        return (
            <React.Fragment>
                <Navbar/>
                <Routes>
                    <Route path='/sendEmail' element={< Home/>}/>
                    <Route path='/Dashboards/DoctorDashboard' element={< Chart24Doctor/>}/>
                    <Route path='/about' element={< About/>}/>
                </Routes>
                <div className="container1 mt-5">
                    <div className="row ">
                        <div className="col-md-4">

                            <Table className="courseName w-75 me-2" striped bordered hover responsive="sm">
                                <thead>
                                <tr style={{
                                    backgroundColor: '#5C66D0', textAlign: "center"
                                }}>
                                    <th>Courses</th>
                                </tr>
                                </thead>
                                <tbody>
                                {courses.map((course) => (
                                    <tr key={course.course_name}>
                                        <td>
                                            <a
                                               onClick={this.handleClick.bind(this, course.course_name)}
                                            >
                                                {course.course_name}
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </Table>


                        </div>
                        <div className="col-md-8 ">
                            <div className="col-one bg-white mb-5 w-100">
                                <Chart1Doctor course={this.state.course1}/>
                            </div>
                            <div className="col-two bg-white  w-100">
                                <div className="chart2">
                                    <div className="container1">
                                        <div className="column-1">
                                            <h5>Students Performance</h5>
                                            <h5>{this.pct(this.state.Studentper)}</h5>
                                        </div>
                                        <div className="column-2">
                                            <h5>Teacher Assistants Performance</h5>
                                            <h5>{this.pct(this.state.TAper)}</h5>
                                        </div>
                                        <div className="column-3">
                                            <h5>Attendance Percentage</h5>
                                            <h5>{this.pct(this.state.Attendper)}</h5>
                                        </div>
                                    </div>
                                    <ResponsiveContainer width="100%" height={400}><PieChart height={400}>
                                        <Pie
                                            data={data1}
                                            cx={90}
                                            cy={100}
                                            startAngle={60}
                                            endAngle={Number(this.state.Studentper)}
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
                                            cx={300}
                                            cy={100}
                                            startAngle={15}
                                            endAngle={Number(this.state.TAper)}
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
                                        <Pie
                                            data={data3}
                                            cx={560}
                                            cy={100}
                                            startAngle={10}
                                            endAngle={Number(this.state.Attendper)}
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
                            </div>
                        </div>
                    </div>
                </div>
                <Navbar2/>
                <Routes>
                    <Route path='/Reports/DoctorReport2'/>
                    <Route path='/TechnicalTeam'/>
                </Routes>
            </React.Fragment>

        );
    }
}
// export default Chart2;
