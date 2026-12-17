import React from 'react';
import {Navigate} from 'react-router-dom';
import {homeForRole, roleOf} from '../roles';

/**
 * A page only some roles may open.
 *
 * The API already refuses the call, but a page that renders and then answers
 * with a refusal is a page the wrong account should not have reached: the file
 * input is on screen, and the only thing between them and it is an error
 * message. The account is sent to its own landing page instead.
 */
export default function OnlyForRoles({roles, children}) {
    const role = roleOf(localStorage.getItem('role'));

    // No role means no session in this browser: send the visitor to the sign-in
    // page. A role that is not on the list goes to its own landing page, which is
    // where it belongs; the two cases used to be one, because "no role" was read
    // as "doctor".
    if (roles.indexOf(role) === -1) {
        return <Navigate to={homeForRole(role)} replace/>;
    }

    return children;
}
