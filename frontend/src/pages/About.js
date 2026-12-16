import React from 'react';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import './About.css';

/**
 * What FPAUS is, what data it holds, and who it is for.
 *
 * The header has always linked here and the route never existed, so the link
 * landed on the not-found page. This is that page: written for a reader who has
 * just been handed a link to the demo and does not know what they are looking
 * at, not for the team that built it.
 */
export default function About() {
    return (
        <React.Fragment>
            <Navbar/>

            <main className="about-page">
                <header className="about-hero">
                    <p className="about-hero__eyebrow">Faculty Performance Analysis Unit System</p>
                    <h1 className="about-hero__title">What this system does</h1>
                    <p className="about-hero__lead">
                        FPAUS reads the faculty's teaching records and turns them into reports and
                        dashboards: how students performed in each course, how attendance and exam
                        types line up with the marks, and how the teaching itself is rated. It exists
                        so a decision about a course, a department or a member of staff can be made
                        from numbers rather than impressions.
                    </p>
                </header>

                <section className="about-section">
                    <h2>What data it covers</h2>
                    <p>
                        One warehouse of teaching records, one row per student per course: the course
                        and its department, the doctor and teaching assistant who taught it, the
                        exam type and the year, the year-work and final marks, and the attendance
                        percentage. The same rows feed every report and every chart, so a number on a
                        dashboard and the same number in a report come from one place.
                    </p>
                    <ul className="about-list">
                        <li><strong>Students</strong>: about 3,000, with GPA, department and year.</li>
                        <li><strong>Doctors and teaching assistants</strong>: about 250 of each, with the department and the degree that sets their role.</li>
                        <li><strong>Courses</strong>: 175 course offerings across the departments, with credit hours and whether the course is recorded or elective.</li>
                        <li><strong>Marks and attendance</strong>: year work, final work, TA and doctor scores, and attendance, one row per student per course: about 91,000 rows.</li>
                    </ul>
                    <p className="about-note">
                        The demo runs on synthetic data generated for this project, not on real
                        student records.
                    </p>
                </section>

                <section className="about-section">
                    <h2>Who it is for</h2>
                    <div className="about-roles">
                        <article className="about-role">
                            <h3>Quality assurance</h3>
                            <p>
                                Reads the whole college: which students failed which course, how the
                                averages move year by year, and where a course is failing its students.
                            </p>
                        </article>
                        <article className="about-role">
                            <h3>The dean</h3>
                            <p>
                                Compares courses and departments: average grades per course and per
                                doctor, the counts behind the faculty, and the years side by side.
                            </p>
                        </article>
                        <article className="about-role">
                            <h3>Doctors</h3>
                            <p>
                                Sees their own courses only: student performance, attendance, and how
                                their teaching assistants were rated by the students they taught.
                            </p>
                        </article>
                    </div>
                </section>

                <section className="about-section">
                    <h2>What you can do with it</h2>
                    <ul className="about-list">
                        <li>Open a report for the whole college, for one year, or for one course.</li>
                        <li>Take any report out as Excel, PDF or CSV, or print it as a page.</li>
                        <li>Read the teaching board: everyone who teaches, their department and their role.</li>
                        <li>Follow a chart down to the numbers behind it; every report states its columns.</li>
                    </ul>
                </section>

                <p className="about-foot">
                    Signed in through the demo buttons on the sign-in page? Each demo account shows
                    one of the three roles above.
                </p>
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
