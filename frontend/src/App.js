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
import DoctorHome from "./Dashboards/DoctorHome";
import EDashboard from "./Dashboards/EDashboard";
import Contact from "./SendEmail/Contact";
import Dean from "./Reports/Dean";
import Doctor from "./Reports/Doctor";
import QA from "./Reports/QA";
import {YearReportPage} from "./Reports/YearReport";
import {FailedStudentsReportPage} from "./Reports/FailedStudentsReport";
import FailedStudent from "./Reports/FailedStudent";
import Logout from "./Logout";
import PasswordForm from "./Login/PasswordForm";
import AppWrapper from "./Login/AppWrapper";
import CourseByManyDoctors from "./Reports/CourseByManyDoctors";
import RelationExam from "./Reports/RelationExam";
import TeachingBoard from "./pages/TeachingBoard";
import NotFound from "./pages/NotFound";
import About from "./pages/About";
import ImportSheet from "./pages/ImportSheet";
import DoctorReport from "./Reports/DoctorReport";
import Doctor2 from "./Reports/Doctor2";
import DoctorReport2 from "./Reports/DoctorReport2";
import Chart24Doctor from "./Charts/Chart24Doctor";
import DoctorReport3 from "./Reports/DoctorReport3";
import DoctorReport4 from "./Reports/DoctorReport4";
import DoctorReport5 from "./Reports/DoctorReport5";
import DoctorReport6 from "./Reports/DoctorReport6";

class App extends Component {
 render(){
  return (

        <Routes>
            <Route path="/" element={ <Form/> } />
            <Route path="/forgot-password" element={<PasswordForm key="forgot" mode="forgot"/>} />
            <Route path="/reset-password" element={<PasswordForm key="reset" mode="reset"/>} />
            <Route path="/change-password" element={<PasswordForm key="change" mode="change"/>} />
            <Route path="/Logout" element={ <Logout/> } />
            <Route path="/Login/AppWrapper" element={ <AppWrapper/> } />

            <Route path="/showProfile" element={ <Profile/> } />
            <Route path="/Reports/QAReport" element={ <QAreport/> } />
            <Route path="/Reports/DeanReport" element={ <Deanreport/> } />
            {/* One page per report, the year in the address: /Reports/Year/2019,
                /Reports/FailedStudents/2019. They used to be twelve pages, six
                copies of each. */}
            <Route path="/Reports/Year/:year" element={ <YearReportPage/> } />

            <Route path="/Reports/FailedStudent" element={ <FailedStudent/> } />
            <Route path="/Reports/FailedStudents/:year" element={ <FailedStudentsReportPage/> } />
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

            <Route path="/Dashboards/DoctorDashboard" element={ <DoctorHome/> } />

            <Route path="/Dashboards/ExecutiveDashboard" element={ <EDashboard/> } />
            <Route path="/SendEmail/contact" element={ <Contact/> } />
            <Route path="/about" element={ <About/> } />
            <Route path="/Imports" element={ <ImportSheet/> } />
            <Route path="/TeachingBoard" element={ <TeachingBoard/> } />
            <Route path="/Dean" element={ <Dean/> } />
            <Route path="/Doctor" element={ <Doctor/> } />
            <Route path="/Doctor2" element={ <Doctor2/> } />
            <Route path="/QA" element={ <QA/> } />
            <Route path="*" element={ <NotFound/> } />

        </Routes>


  );
 }

}
export default App;


