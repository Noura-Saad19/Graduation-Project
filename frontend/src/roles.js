// Where each role belongs once it has signed in.
//
// Every account used to land on /showProfile, so the three demo accounts showed
// the same page with the same content. The role the API answers with decides
// the page instead: the quality office gets the college dashboard, the dean gets
// the executive one, and a doctor gets the dashboard for the courses they teach.
export const ROLE_HOME = {
    qa: {path: '/Dashboards/QADashboard', label: 'Quality office dashboard'},
    dean: {path: '/Dashboards/ExecutiveDashboard', label: 'Dean dashboard'},
    doctor: {path: '/Dashboards/DoctorDashboard', label: 'My courses dashboard'},
};

// An account with no role, or a role this build does not know, has no home and
// no label. It used to be treated as a doctor, which meant a signed-out visitor
// who opened a gated page was sent to the doctor dashboard instead of the sign-in
// page: the browser had no role, so it guessed the widest one a teacher can have.
export function roleOf(role) {
    return Object.prototype.hasOwnProperty.call(ROLE_HOME, role) ? role : null;
}

// Where to send someone with this role. No role means the sign-in page, which is
// the only page a visitor with no session can use.
//
// These are router paths, not addresses: every caller hands the answer to
// <Navigate> or navigate(), which read them inside the router's basename. The
// sign-in page is therefore '/', not the full address - appUrl('/') here would
// land on /fpaus/fpaus/ and render "that page does not exist".
export function homeForRole(role) {
    const known = roleOf(role);

    return known ? ROLE_HOME[known].path : '/';
}

export function roleLabel(role) {
    const known = roleOf(role);

    return known ? ROLE_HOME[known].label : '';
}
