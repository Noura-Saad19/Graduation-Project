import React from 'react';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import ReportCards from '../components/ReportCards';

// The doctor's reports. The same cards are behind both sidebar entries, so the
// two pages cannot drift apart again.
export default function Doctor() {
    return (
        <React.Fragment>
            <Navbar/>
            <ReportCards/>
            <Navbar2/>
        </React.Fragment>
    );
}
