import React from 'react'
import { Component } from 'react';
import Profile from "./profiles/profile";
import Form from "./Login/Form.js";
import { Route, Routes, Navigate } from "react-router-dom";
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
import PivotAnalysis from "./pages/PivotAnalysis";
import EarlyWarning from "./pages/EarlyWarning";
import ExamDifficulty from "./pages/ExamDifficulty";
import OnlyForRoles from "./components/OnlyForRoles";
import DoctorReport from "./Reports/DoctorReport";
import Chart24Doctor from "./Charts/Chart24Doctor";
import DoctorReport4 from "./Reports/DoctorReport4";
import DoctorReport5 from "./Reports/DoctorReport5";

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
            <Route path="/Reports/QAReport" element={ <OnlyForRoles roles={['qa']}><QAreport/></OnlyForRoles> } />
            <Route path="/Reports/DeanReport" element={ <OnlyForRoles roles={['dean']}><Deanreport/></OnlyForRoles> } />
            {/* One page per report, the year in the address: /Reports/Year/2019,
                /Reports/FailedStudents/2019. They used to be twelve pages, six
                copies of each. */}
            <Route path="/Reports/Year/:year" element={ <YearReportPage/> } />

            <Route path="/Reports/FailedStudent" element={ <FailedStudent/> } />
            <Route path="/Reports/FailedStudents/:year" element={ <FailedStudentsReportPage/> } />
            <Route path="/Reports/CourseByManyDoctors" element={ <CourseByManyDoctors/> } />

            <Route path="/Reports/relationExam" element={ <RelationExam/> } />

            <Route path="/Reports/DoctorReport" element={ <DoctorReport/> } />
            {/* Three reports, once each. These three addresses used to hold a
                second copy of the page beside them; they send the reader to the
                copy that is kept, so an old link still lands on the report. */}
            <Route path="/Reports/DoctorReport2" element={ <Navigate to="/Reports/DoctorReport" replace/> } />
            <Route path="/Reports/DoctorReport3" element={ <Navigate to="/Reports/DoctorReport4" replace/> } />
            <Route path="/Reports/DoctorReport4" element={ <DoctorReport4/> } />
            <Route path="/Reports/DoctorReport5" element={ <DoctorReport5/> } />
            <Route path="/Reports/DoctorReport6" element={ <Navigate to="/Reports/DoctorReport5" replace/> } />
            <Route path="/Dashboards/QADashboard" element={ <OnlyForRoles roles={['qa']}><QADashboard/></OnlyForRoles> } />
            {/*<Route path="/Dashboards/DoctorDashboard" element={ <DoctorDashboard/> } />*/}

            <Route path="/Dashboards/DoctorDashboard" element={ <DoctorHome/> } />

            <Route path="/Dashboards/ExecutiveDashboard" element={ <OnlyForRoles roles={['dean']}><EDashboard/></OnlyForRoles> } />
            <Route path="/SendEmail/contact" element={ <Contact/> } />
            <Route path="/about" element={ <About/> } />
            <Route path="/Imports" element={ <OnlyForRoles roles={['qa', 'dean']}><ImportSheet/></OnlyForRoles> } />
            <Route path="/Analysis" element={ <PivotAnalysis/> } />
            <Route path="/EarlyWarning" element={ <EarlyWarning/> } />
            <Route path="/ExamDifficulty" element={ <ExamDifficulty/> } />
            <Route path="/TeachingBoard" element={ <TeachingBoard/> } />
            <Route path="/Dean" element={ <OnlyForRoles roles={['dean']}><Dean/></OnlyForRoles> } />
            <Route path="/Doctor" element={ <Doctor/> } />
            <Route path="/Doctor2" element={ <Navigate to="/Doctor" replace/> } />
            <Route path="/QA" element={ <QA/> } />
            <Route path="*" element={ <NotFound/> } />

        </Routes>


  );
 }

}
export default App;


