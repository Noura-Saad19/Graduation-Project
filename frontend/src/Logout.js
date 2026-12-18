import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE, { ensureCsrfCookie } from "./api";

// Signing out has to end the session on the server, not only in this browser:
// the credential is an httpOnly cookie the page cannot read, so leaving it in
// place would sign the reader straight back in on the next visit.
//
// The order is: ask the API to end the session (which expires the cookie), then
// clear the profile the pages drew from localStorage, then go back to the
// sign-in form. If the API cannot be reached the browser still leaves the
// screen, and the cookie is left for the API's own session lifetime.
const Logout = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const clearProfile = () => {
            [
                "GraduationYear",
                "drName",
                "TAper",
                "Attendper",
                "Description",
                "MasterDegree",
                "Gender",
                "email",
                "c",
                "Studentper",
                "drId",
                "role",
            ].forEach((key) => localStorage.removeItem(key));
        };

        const signOut = async () => {
            try {
                // The API checks this on the sign-out post, like any other
                // request that changes something.
                await ensureCsrfCookie();

                await fetch(`${API_BASE}/api/logout`, {
                    method: "POST",
                    credentials: "include",
                });
            } catch (error) {
                // Nothing to do: the page leaves either way.
            }

            clearProfile();
            navigate("/", { replace: true });
        };

        signOut();
    }, [navigate]);

    return null;
};

export default Logout;
