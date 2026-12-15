import React from "react";
import {useNavigate} from "react-router-dom";

const Logout = () =>
{

    // const navigate = useNavigate();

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