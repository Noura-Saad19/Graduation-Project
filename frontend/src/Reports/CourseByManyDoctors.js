import API_BASE from '../api';






import React, {Component} from "react";

import Table from 'react-bootstrap/Table'
import PagedTable from "../components/PagedTable";
import Navbar from "../Navbar/Horizontal/Navbar";
import PageIntro from "../components/PageIntro";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import Doctor from "./Doctor";
import axios from "axios";
import Button from "react-bootstrap/Button";
import {translate as tr} from '../i18n';
export default class CourseByManyDoctors extends Component {

    constructor(props) {
        super(props);
        this.state = {
        error: false,
            course: "",
            Courses:[],
            Courses2:[]

        }
        this.handleClick = this.handleClick.bind(this);
    }

    async componentDidMount() {
        try {
            const res = await axios.get(`${API_BASE}/api/Reports/getAllCourses`);
            console.log(res);
            if (res.status === 200) {
                this.setState({
                    Courses2: res.data.Courses,
                    loading: false
                });
            }
            console.log(this.state.Courses2);
        } catch (e) {
            // The API is down or answered with an error: say so, instead of
            // leaving the page on its loading message for ever.
            this.setState({error: true, loading: false});
        }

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
        if (this.state.error) {
            return (
                <React.Fragment>
                    <Navbar/>
                    <div className="container">
                        <div className="chart-state chart-state--failed">
                            {tr('report.error.load', 'This report could not be loaded. Check that the API is running, then reload the page.')}
                        </div>
                    </div>
                    <Navbar2/>
                </React.Fragment>
            );
        }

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
                            <input
                                type="search"
                                className="form-control mb-3"
                                placeholder="Search courses"
                                value={this.state.search || ''}
                                onChange={e => this.setState({search: e.target.value})}
                            />
                            <PagedTable rows={this.state.Courses2.filter(item => {
                                const term = (this.state.search || '').trim().toLowerCase();

                                return term === '' || String(item.course_name).toLowerCase().includes(term);
                            })}>{rows => (
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr  style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th>{tr('hdr.courses', 'Courses')}</th>


                                </tr>
                                </thead>
                                <tbody>

                                {
                                    rows.map((item) =>
                                        <>
                                            <tr>
                                                <td><a onClick={this.handleClick.bind(this,item.course_name)}>{item.course_name}</a>
                                                    </td>

                                            </tr>
                                        </>
                                    )

                                }
                                </tbody>
                            </Table>)}</PagedTable>
                        </div>
                        <div className="col-sm-9">
                            <PagedTable rows={this.state.Courses}>{rows => (
<Table className="w-75 ms-5" striped bordered hover responsive="sm">
                                <thead>
                                <tr  style={{
                                    backgroundColor: '#5C66D0'}}>
                                    <th>{tr('hdr.doctor_name', 'Doctor Name')}</th>
                                    <th className="text-end">{tr('hdr.student_performance', 'Student Performance')}</th>
                                    <th className="text-end">Doctor Performance</th>
                                    <th className="text-end">TA Performance</th>
                                </tr>
                                </thead>
                                <tbody>

                                {
                                    rows.map((item) =>
                                        <>
                                            <tr>
                                                <td>{item.doctor_name}</td>
                                                <td className="text-end">{item.StudentScore} % </td>
                                                <td className="text-end">{item.DRScore} % </td>
                                                <td className="text-end">{item.TAScore} % </td>
                                            </tr>
                                        </>
                                    )

                                }
                                </tbody>
                            </Table>)}</PagedTable>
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
// import Navbar from "../Navbar/Horizontal/Navbar";
// import {Route, Routes} from "react-router-dom";
// import Home from "../pages/Home";
// import About from "../pages/About";
// import Navbar2 from "../Navbar/Vertical2/Navbar2";
// import {Report1, Report2, Reports} from "../pages/Reports";
// import TechnicalTeam from "../pages/TechnicalTeam";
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
<PageIntro
                    k="reports.courseDoctors"
    title="One course, every doctor who taught it"
    summary="Pick a course on the left. Each doctor who taught it appears with the average mark of their students and the scores students gave them and their teaching assistants."
    columns={[['Doctor Name', "A doctor who taught the course."], ['Student Performance', "Average final mark of that doctor’s students, out of 100."], ['Doctor Performance', "Average score students gave that doctor, as a percentage."], ['TA Performance', "Average score students gave that doctor’s teaching assistant, as a percentage."]]}
    takeaway="With the same course in every row, the differences between rows are the teaching, not the syllabus."
/>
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