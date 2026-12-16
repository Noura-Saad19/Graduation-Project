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

// An account with no role, or a role this build does not know, is a doctor: it
// is the default the API gives every teacher, and the least it can see.
export function roleOf(role) {
    return Object.prototype.hasOwnProperty.call(ROLE_HOME, role) ? role : 'doctor';
}

export function homeForRole(role) {
    return ROLE_HOME[roleOf(role)].path;
}

export function roleLabel(role) {
    return ROLE_HOME[roleOf(role)].label;
}
