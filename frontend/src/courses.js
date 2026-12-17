// The courses a doctor teaches, read from what the login stored.
//
// The login keeps them as one array of course objects, but the pages that read
// it back were written for a doctor with exactly two courses: they printed the
// first with k[0][0] and the second with k[0][1]. A doctor with one course got a
// TypeError on the second read and a blank page, and a doctor with three courses
// never saw the third. This returns whatever is actually there, and nothing at
// all rather than a crash when the session has no courses in it.
function isDoctorCourse(course) {
    return Boolean(course) && typeof course.course_name === 'string';
}

export function doctorCourses() {
    try {
        const stored = JSON.parse(localStorage.getItem('c') ?? 'null');

        if (!Array.isArray(stored)) {
            return [];
        }

        const list = Array.isArray(stored[0]) ? stored[0] : stored;

        return list.filter(isDoctorCourse);
    } catch (error) {
        return [];
    }
}

// Which courses the pages should list for an account.
//
// A doctor reads the courses they teach. The quality office and the dean read
// the whole college, and the API already answers that list; handing them their
// own two attached courses is what made Course reports show two courses to the
// office that is meant to see every one.
export function coursesForRole(role, ownCourses, everyCourse) {
    if (role === 'qa' || role === 'dean') {
        return Array.isArray(everyCourse) ? everyCourse : [];
    }

    return Array.isArray(ownCourses) ? ownCourses : [];
}
