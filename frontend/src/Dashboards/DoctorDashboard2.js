// import "../App.css";
// import React, {Component, useState} from "react";
// import Chart1 from "../Charts/Chart1";
// import Chart2 from "../Charts/Chart24Doctor";
// import Table from "react-bootstrap/Table";
// import Navbar2 from "../Navbar/Vertical2/Navbar2";
// import {Route, Routes} from "react-router-dom";
// import {Report1, Report2, Reports} from "../pages/Reports";
// import TechnicalTeam from "../pages/TechnicalTeam";
// import Navbar from "../Navbar/Horizontal/Navbar";
// import Home from "../pages/Home";
// import About from "../pages/About";
// import axios from "axios";
// import DoctorDashboard from "./DoctorDashboard";
// import Chart1Doctor from "../Charts/Chart1Doctor";
//
//
// export default class DoctorDashboard2 extends Component {
// // class App extends Component {
// // export default function App() {
//
// // const DoctorDashboard = () => {
//
//     constructor(props) {
//         super(props);
//         this.state = {
//             course1: "",
//             course2: ""
//         }
//         this.handleClick = this.handleClick.bind(this);
//         // this.setState=(this.handleClick);
//     }
//
//
//     async handleClick(value) {
//
//         const Datas = {
//             course1: value,
//             // course2:value
//         };
//         console.log(Datas);
//
//         console.log(Datas.course1);
//         // const [data, setData] = useState({
//         //     triggerUpdate: false,
//         // })
//         // useEffect(() => {
//         //     if(data.triggerUpdate) {
//         //         let items = response.data.TAper
//         //             setData({ items: items, triggerUpdate: false })
//         //             }
//         //             }, [triggerUpdate])
//         await axios.post("http://127.0.0.1:8000/api/Dashboard/TAPerformanceForCourse", Datas).then(response => {
//             console.log(response.data);
//             localStorage.setItem("TAper", response.data.TAper);
//
//         });
//         await axios.post("http://127.0.0.1:8000/api/Dashboard/attendancePercentageForCourse", Datas).then(response => {
//             console.log(response.data);
//             localStorage.setItem("Attendper", response.data.Attendper);
//         });
//         await axios.post("http://127.0.0.1:8000/api/Dashboard/studentPerformanceForCourse", Datas).then(response => {
//             console.log(response.data);
//             localStorage.setItem("Studentper", response.data.Studentper);
//         });
//     }
//
//     render() {
//         var k = JSON.parse(localStorage.getItem("c"));
//         console.log(k[0][0].CourseName);
//         // console.log(k[0][1].CourseName);
//         return (
//
//             <React.Fragment>
//                 <Navbar/>
//                 <Routes>
//                     <Route path='/sendEmail' element={< Home/>}/>
//                     <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard/>}/>
//                     <Route path='/about' element={< About/>}/>
//                 </Routes>
//                 <div className="container1 mt-5">
//                     <div className="row ">
//                         <div className="col-md-4">
// {/*                            /!*<h5 className=" w-75 me-5">Courses</h5>*!/*/}
// {/*                            <><*/}
// {/*                                h5 className=" w-75 me-5">*/}
// {/*                                <a name="course1"*/}
// {/*                                   onClick={this.handleClick.bind(this, k[0][0].CourseName)}*/}
// {/*                                >*/}
// {/*                                    {*/}
//
// {/*                                        k[0][0].CourseName*/}
// {/*                                    }*/}
// {/*                                </a>*/}
// {/*</h5>*/}
// {/*                            </>*/}
//
//
//                             <Table className="courseName w-75 me-2" striped bordered hover responsive="sm">
//                                 <thead>
//                                 <tr style={{
//                                     backgroundColor: '#5C66D0', textAlign: "center"
//                                 }}>
//                                     <th>Courses</th>
//                                 </tr>
//                                 </thead>
//                                 <tbody>
//                                 <>
//                                     <tr>
//
//                                         <>
//                                             <td>
//                                                 <a name="course1"
//                                                    onClick={this.handleClick.bind(this, k[0][0].CourseName)}
//                                                 >
//                                                     {
//
//                                                         k[0][0].CourseName
//                                                     }
//                                                 </a>
//                                             </td>
//                                         </>
//                                     </tr>
//
//                                  </>
//
//                                 </tbody>
//                             </Table>
//
//
//                         </div>
//                         {/*<h5 className="courseName">{localStorage.getItem('Courses')}</h5>*/}
//                         <div className="col-md-8 ">
//                             <div className="col-one bg-white mb-5 w-100">
//                                 <Chart1Doctor/>
//                             </div>
//                             <div className="col-two bg-white  w-100">
//                                 <Chart2/>
//                             </div>
//                         </div>
//                     </div>
//                 </div>
//                 <Navbar2/>
//                 <Routes>
//                     <Route path='/Reports' exact component={< Reports/>}/>
//                     <Route path='/Reports/Report1' exact component={< Report1/>}/>
//                     <Route path='/Reports/Report2' exact component={< Report2/>}/>
//                     <Route path='/TechnicalTeam' exact component={< TechnicalTeam/>}/>
//                 </Routes>
//             </React.Fragment>
//
//         );
//     }
//
// }
//
