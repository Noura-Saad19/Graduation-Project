import React from 'react';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import ReportCards from '../components/ReportCards';

// The three course reports, as one page.
//
// This page and /Doctor2 used to be two sidebar entries holding the same three
// cards, and behind them six report pages that were three reports copied twice:
// DoctorReport and DoctorReport2 were the same page, DoctorReport3 and
// DoctorReport4 were the same page, DoctorReport5 and DoctorReport6 were the
// same page. There was never a fourth report, so there is one entry now.
export default function Doctor() {
    return (
        <React.Fragment>
            <Navbar/>
            <main className="page-shell">
                <PageIntro
                    k="reports.index"
                    title="Course reports"
                    summary="Three reports about one course at a time: how it was taught, whether attendance shows up in the marks, and where its students come from. Pick the course on the report's own page. A doctor sees only the courses they teach; the quality office and the dean see every course."
                    takeaway="Each card answers a different question about the same course, so open the one that matches what you are asking rather than all three."
                />
                <ReportCards/>
            </main>
            <Navbar2/>
        </React.Fragment>
    );
}
