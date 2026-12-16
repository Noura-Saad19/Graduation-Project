import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE from "./api";

// The sign-out route cleared the stored session but never navigated anywhere:
// useNavigate returns a navigate function, it does not navigate, so the call
// that looked like a redirect did nothing and the browser was left on an empty
// page with the URL still on /Logout.
//
// It also left the API token alive. A token removed from this browser is still
// a working credential until it is deleted on the server, so it is revoked
// first, then the session is cleared, then the browser goes back to the
// sign-in form rather than to a profile page a signed-out visitor cannot see.
const Logout = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (token) {
            fetch(`${API_BASE}/api/logout`, {
                method: "POST",
                headers: { Authorization: `Bearer ${token}` },
            }).catch(() => {});
        }

        [
            "token",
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
        ].forEach((key) => localStorage.removeItem(key));

        navigate("/", { replace: true });
    }, [navigate]);

    return null;
};

export default Logout;
