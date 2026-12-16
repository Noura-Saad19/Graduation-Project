import React from "react";
import {useNavigate} from "react-router-dom";
import API_BASE from "./api";

const Logout = () =>
{

    // const navigate = useNavigate();

    // Ask the API to revoke the token before it is thrown away here: a token
    // removed from this browser is still a working credential until it is
    // deleted on the server.
    const token = localStorage.getItem("token");
    if (token) {
        fetch(`${API_BASE}/api/logout`, {
            method: "POST",
            headers: {"Authorization": `Bearer ${token}`},
        }).catch(() => {});
    }

    localStorage.removeItem("token")
    localStorage.removeItem("GraduationYear")
    localStorage.removeItem("drName")
    localStorage.removeItem("TAper")
    localStorage.removeItem("Attendper")
    localStorage.removeItem("Description")
    localStorage.removeItem("MasterDegree")
    localStorage.removeItem("Gender")
    localStorage.removeItem("email")
    localStorage.removeItem("c")
    localStorage.removeItem("Studentper")
    localStorage.removeItem("drId")

    useNavigate("/showProfile");

}

export default Logout