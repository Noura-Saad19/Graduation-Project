import API_BASE from '../api';






import React, {Component} from "react";

import Table from 'react-bootstrap/Table'
import Navbar from "../Navbar/Horizontal";
import {Route, Routes} from "react-router-dom";
import Home from "../pages";
import About from "../pages/about";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2} from "../pages2/Reports";
import TechnicalTeam from "../pages2/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import Doctor from "./Doctor";
import axios from "axios";
import Button from "react-bootstrap/Button";
export default class CourseByManyDoctors extends Component {

    constructor(props) {
        super(props);
        this.state = {
            course: "",
            Courses:[],
            Courses2:[]

        }
        this.handleClick = this.handleClick.bind(this);
    }

    async componentDidMount() {
        const res = await axios.get(`${API_BASE}/api/Reports/getAllCourses`);
        console.log(res);
        if (res.status === 200) {
            this.setState({
                Courses2: res.data.Courses,
                loading: false
            });
        }
        console.log(this.state.Courses2);
    }

    async handleClick(value) {
        const Datas = {
            course: value,

        };
        console.log(Datas);
       const response= await axios.post(`${API_BASE}/api/Reports/getScoreBySpecificCourse`, Datas);
       console.log(response);
       this.setState({
                Courses: response.data.data,
                loading: false
            });

        console.log(this.state.Courses);
    }
    render() {
        return (
            <React.Fragment>
                <Navbar/>
                <Routes>
                    <Route path='/sendEmail' element={< Home/>}/>
                    <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard/>}/>
                    <Route path='/about' element={< About/>}/>
                </Routes>
                <div className="container">
                    <div className="row pt-5">
                        <div className="col-sm-3">
                            <Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr  style={{
                                    backgroundColor: '#7A83DF'}}>
                                    <th>Courses</th>


                                </tr>
                                </thead>
                                <tbody>

                                {
                                    this.state.Courses2.map((item) =>
                                        <>
                                            <tr>
                                                <td><a onClick={this.handleClick.bind(this,item.CourseName)}>{item.CourseName}</a>
                                                    </td>

                                            </tr>
                                        </>
                                    )

                                }
                                </tbody>
                            </Table>
                        </div>
                        <div className="col-sm-9">
                            <Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr  style={{
                                    backgroundColor: '#7A83DF'}}>
                                    <th>Doctor Name</th>
                                    <th>Student Performance</th>
                                    <th>Doctor Performance</th>
                                    <th>TA Performance</th>
                                </tr>
                                </thead>
                                <tbody>

                                {
                                    this.state.Courses.map((item) =>
                                        <>
                                            <tr>
                                                <td>{item.DrName}</td>
                                                <td>{item.StudentScore} % </td>
                                                <td>{item.DRScore} % </td>
                                                <td>{item.TAScore} % </td>
                                            </tr>
                                        </>
                                    )

                                }
                                </tbody>
                            </Table>
                        </div>

                    </div>


                </div>
                <Navbar2/>
                <Routes>
                    <Route path='/Doctor' exact component={< Doctor/>}/>
                    <Route path='/Reports/Report1' exact component={< Report1/>}/>
                    <Route path='/Reports/Report2' exact component={< Report2/>}/>
                    <Route path='/TechnicalTeam' exact component={< TechnicalTeam/>}/>
                </Routes>
            </React.Fragment>
        );
    }
}







// import React, {Component, useState} from "react";
// import Table from 'react-bootstrap/Table'
// import Navbar from "../Navbar/Horizontal";
// import {Route, Routes} from "react-router-dom";
// import Home from "../pages";
// import About from "../pages/about";
// import Navbar2 from "../Navbar/Vertical2/Navbar2";
// import {Report1, Report2, Reports} from "../pages2/Reports";
// import TechnicalTeam from "../pages2/TechnicalTeam";
// import DoctorDashboard from "../Dashboards/DoctorDashboard";
// import Doctor from "./Doctor";
// // import 'bootstrap/dist/css/bootstrap.css';
// import Form from 'react-bootstrap/Form';
// import Button from 'react-bootstrap/Button';
// import LoginForm from "../Login/LoginForm";
// import axios from "axios";
//
// // export default class CourseByManyDoctors extends Component {
// const CourseByManyDoctors = () => {
//
//
//     const [user, setUser] = useState({
//         course: ""
//     });
//     // console.log("hi1");
//     const {course} = user;
//
//     const onInputChange = e => {
//         setUser({...user, [e.target.name]: e.target.value});
//     };
//     // console.log("hi2");
//     // console.log(this.state.user);
//
//     const Show = () => {
//         if (user.course === '') {
//             alert('Course Field is empty')
//         }
//         // console.log(user);
//         // console.log("hi3");
//         axios.post("http://127.0.0.1:8000/api/Reports/getScoreBySpecificCourse", user).then(response => {
//             console.log("hi4");
//             console.log(response);
//             if (response.data === null) {
//                 alert("Credentials Are Wrong");
//             } else {
//                 console.log(response);
//
//                 this.setState(
//                     {
//
//
//
//
//                     }
//                 );
//             }
//
//         });
//
//
//
//
//     }
//
//     return (
//         <React.Fragment>
//             <Navbar/>
//             <Routes>
//                 <Route path='/sendEmail' element={< Home/>}/>
//                 <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard/>}/>
//                 <Route path='/about' element={< About/>}/>
//             </Routes>
//             <div className="container">
//                 <div className="row">
//                     <div className="col-sm-12">
//
//                         {/*<form className="w-25">*/}
//                         {/*    <div className="form-group pt-5 pb-3">*/}
//                         {/*        <label className="pb-3 ">Enter Course</label>*/}
//                         {/*        <input type="text" name="course" value={course} onChange={e => onInputChange(e)} className="form-control"*/}
//                         {/*               placeholder="Enter Course"/>*/}
//
//                         {/*    </div>*/}
//                         {/*    <button type="submit"*/}
//                         {/*            onClick={() => {Show()}}*/}
//                         {/*            className="btn btn-primary ">Show</button>*/}
//                         {/*</form>*/}
//
//
//
//                         {/*<div className="Form">*/}
//                         {/*    <div className="Form-inputs w-75 p-5 border border-0 rounded-2 " >*/}
//                         {/*        <label className="Form-label"/>*/}
//                         {/*        <input name="course1" value={course1} type="text" onChange={e => onInputChange(e)}*/}
//                         {/*               className='Form-input'*/}
//                         {/*               placeholder="Enter Course"*/}
//                         {/*        />*/}
//
//                         {/*    </div>*/}
//
//                         {/*    <button onClick={() => {*/}
//                         {/*        Show()*/}
//                         {/*    }} className='Form-input-btn  btn-primary'>*/}
//                         {/*        Show*/}
//                         {/*    </button>*/}
//                         {/*</div>*/}
//                         {/*    <div style={{*/}
//                         {/*        display: 'block',*/}
//                         {/*        width: 500,*/}
//                         {/*        padding: 30*/}
//                         {/*    }}>*/}
//
//                         {/*<Form >*/}
//                         {/*    <Form.Group className="pb-4">*/}
//                         {/*        <Form.Control  name="course1" value={course1} type="text"*/}
//                         {/*                      placeholder="Enter Course"*/}
//                         {/*            onChange={e => onInputChange(e)}*/}
//                         {/*        />*/}
//                         {/*    </Form.Group>*/}
//                         {/*    <Button onClick={() => {*/}
//                         {/*        Show()*/}
//                         {/*    }} variant="primary" type="submit">*/}
//                         {/*        Show*/}
//                         {/*    </Button>*/}
//                         {/*</Form>*/}
//                     </div>
//                 </div>
//             </div>
//             {/*</div>*/}
//             <Navbar2/>
//             <Routes>
//                 <Route path='/Doctor' exact component={< Doctor/>}/>
//                 <Route path='/Reports/Report1' exact component={< Report1/>}/>
//                 <Route path='/Reports/Report2' exact component={< Report2/>}/>
//                 <Route path='/TechnicalTeam' exact component={< TechnicalTeam/>}/>
//             </Routes>
//         </React.Fragment>
//     );
//
// }
//
// export default CourseByManyDoctors