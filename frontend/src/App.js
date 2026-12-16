import React from 'react'
import { Component } from 'react';
import Profile from "./profiles/profile";
import Form from "./Login/Form.js";
import { Route, Routes} from "react-router-dom";
import './App.css';
import QAreport from "./Reports/QAReport";
import Deanreport from "./Reports/DeanReport";
import QADashboard from "./Dashboards/QADashboard";
import DoctorDashboard from "./Dashboards/DoctorDashboard";
import EDashboard from "./Dashboards/EDashboard";
import Contact from "./SendEmail/contact";
import Dean from "./Reports/Dean";
import Doctor from "./Reports/Doctor";
import QA from "./Reports/QA";
import Year2017 from "./Reports/Year2017";
import Year2018 from "./Reports/Year2018";
import Year2019 from "./Reports/Year2019";
import Year2020 from "./Reports/Year2020";
import Year2021 from "./Reports/Year2021";
import Year2022 from "./Reports/Year2022";
import FailedStudent from "./Reports/FailedStudent";
import FailedStudent2017 from "./Reports/FailedStudent2017";
import FailedStudent2018 from "./Reports/FailedStudent2018";
import FailedStudent2019 from "./Reports/FailedStudent2019";
import FailedStudent2020 from "./Reports/FailedStudent2020";
import FailedStudent2021 from "./Reports/FailedStudent2021";
import FailedStudent2022 from "./Reports/FailedStudent2022";
import Logout from "./Logout";
import AppWrapper from "./Login/AppWrapper";
import DoctorDashboard2 from "./Dashboards/DoctorDashboard2";
import CourseByManyDoctors from "./Reports/CourseByManyDoctors";
import RelationExam from "./Reports/RelationExam";
import TeachingBoard from "./pages2/TeachingBoard";
import DoctorReport from "./Reports/DoctorReport";
import Doctor2 from "./Reports/Doctor2";
import DoctorReport2 from "./Reports/DoctorReport2";
import Chart24Doctor from "./Charts/chart24Doctor";
import Chart24Doctor2 from "./Charts/chart24Doctor2";
import DoctorReport3 from "./Reports/DoctorReport3";
import DoctorReport4 from "./Reports/DoctorReport4";
import DoctorReport5 from "./Reports/DoctorRepor5";
import DoctorReport6 from "./Reports/DoctorReport6";

class App extends Component {
 render(){
  return (

        <Routes>
            <Route path="/" element={ <Form/> } />
            <Route path="/Logout" element={ <Logout/> } />
            <Route path="/Login/AppWrapper" element={ <AppWrapper/> } />

            <Route path="/showProfile" element={ <Profile/> } />
            <Route path="/Reports/QAReport" element={ <QAreport/> } />
            <Route path="/Reports/DeanReport" element={ <Deanreport/> } />
            <Route path="/Reports/Year2017" element={ <Year2017/> } />
            <Route path="/Reports/Year2018" element={ <Year2018/> } />
            <Route path="/Reports/Year2019" element={ <Year2019/> } />
            <Route path="/Reports/Year2020" element={ <Year2020/> } />
            <Route path="/Reports/Year2021" element={ <Year2021/> } />
            <Route path="/Reports/Year2022" element={ <Year2022/> } />

            <Route path="/Reports/FailedStudent" element={ <FailedStudent/> } />
            <Route path="/Reports/FailedStudent2017" element={ <FailedStudent2017/> } />
            <Route path="/Reports/FailedStudent2018" element={ <FailedStudent2018/> } />
            <Route path="/Reports/FailedStudent2019" element={ <FailedStudent2019/> } />
            <Route path="/Reports/FailedStudent2020" element={ <FailedStudent2020/> } />
            <Route path="/Reports/FailedStudent2021" element={ <FailedStudent2021/> } />
            <Route path="/Reports/FailedStudent2022" element={ <FailedStudent2022/> } />
            <Route path="/Reports/CourseByManyDoctors" element={ <CourseByManyDoctors/> } />

            <Route path="/Reports/relationExam" element={ <RelationExam/> } />

            <Route path="/Reports/DoctorReport" element={ <DoctorReport/> } />
            <Route path="/Reports/DoctorReport2" element={ <DoctorReport2/> } />
            <Route path="/Reports/DoctorReport3" element={ <DoctorReport3/> } />
            <Route path="/Reports/DoctorReport4" element={ <DoctorReport4/> } />
            <Route path="/Reports/DoctorReport5" element={ <DoctorReport5/> } />
            <Route path="/Reports/DoctorReport6" element={ <DoctorReport6/> } />
            <Route path="/Dashboards/QADashboard" element={ <QADashboard/> } />
            {/*<Route path="/Dashboards/DoctorDashboard" element={ <DoctorDashboard/> } />*/}

            <Route path="/Dashboards/DoctorDashboard" element={ <Chart24Doctor/> } />
            <Route path="/Dashboards/DoctorDashboard2" element={ <Chart24Doctor2/> } />
            <Route path="/Dashboards/DoctorDashboard2" element={ <DoctorDashboard2/> } />
            <Route path="/Dashboards/ExecutiveDashboard" element={ <EDashboard/> } />
            <Route path="/SendEmail/contact" element={ <Contact/> } />
            <Route path="/TeachingBoard" element={ <TeachingBoard/> } />
            <Route path="/Dean" element={ <Dean/> } />
            <Route path="/Doctor" element={ <Doctor/> } />
            <Route path="/Doctor2" element={ <Doctor2/> } />
            <Route path="/QA" element={ <QA/> } />

        </Routes>


  );
 }

}
export default App;


