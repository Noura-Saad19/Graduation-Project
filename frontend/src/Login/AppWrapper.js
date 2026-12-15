import {Route, Routes} from 'react-router-dom'
import React, {Component} from "react";
import QADashboard from "../Dashboards/QADashboard";
import DoctorDashboard2 from "../Dashboards/DoctorDashboard2";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import EDashboard from "../Dashboards/EDashboard";
import DoctorReport from "../Reports/DoctorReport";
import DoctorReport2 from "../Reports/DoctorReport2";
import Chart24Doctor from "../Charts/chart24Doctor";
import Chart24Doctor2 from "../Charts/chart24Doctor2";
import Doctor from "../Reports/Doctor";
import Doctor2 from "../Reports/Doctor2";
// import DoctorDashboard from "../Dashboards/DoctorDashboard";

export default class AppWrapper extends Component {
    courses = [JSON.parse(localStorage.getItem('c'))];
    drEmail = localStorage.getItem('email');

    render() {
        // console.log(this.courses[0][0].length);
        // console.log(this.courses[0].length);
        // console.log(this.drEmail);
        if (this.drEmail === 'e.elkhodary@fci-cu.edu.eg') {
            return (
                <Routes>
                    <Route path="/*" element={<QADashboard/>}/>
                </Routes>
            );
        } else if (this.drEmail === 'MustafaSaid@fci-cu.edu.eg') {
            return (
                <Routes>
                    <Route path="/*" element={<EDashboard/>}/>
                </Routes>
            );
        }

        else {
            if (this.courses[0][0].length > 1) {
                return (
                    <div>
                        <Routes>
                            <Route path="/*" element={<Chart24Doctor/>}/>
                            <Route path="/*" element={<Doctor/>}/>
                        </Routes>
                    </div>
                );
            }
         if (this.courses[0][0].length === 1) {
                return(
                    <div>
                        <Routes>
                            <Route path="/*" element={ <Chart24Doctor2/> } />
                            <Route path="/*" element={ <Doctor2/> } />
                        </Routes>
                    </div>
                );
            }


            // else {
            //     return (
            //         <div>
            //             <Routes>
            //                 <Route path="/*" element={<DoctorDashboard2/>}/>
            //             </Routes>
            //         </div>
            //     );
            // }
        }
    }
}