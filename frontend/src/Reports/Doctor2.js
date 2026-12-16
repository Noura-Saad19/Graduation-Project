import React from 'react';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import ReportCards from '../components/ReportCards';

// The second sidebar entry for the reports: the same three cards as /Doctor.
export default function Doctor2() {
    return (
        <React.Fragment>
            <Navbar/>
            <ReportCards/>
            <Navbar2/>
        </React.Fragment>
    );
}
