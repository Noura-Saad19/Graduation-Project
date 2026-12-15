import React, {useRef} from "react";
import emailjs from "@emailjs/browser";
import styled from "styled-components";
import Navbar from "../Navbar/Horizontal";
import {Route, Routes} from "react-router-dom";
import Home from "../pages";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import About from "../pages/about";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages2/Reports";
import TechnicalTeam from "../pages2/TechnicalTeam";

// npm i @emailjs/browser

const Contact = () => {
    const form = useRef();

    const sendEmail = (e) => {
        e.preventDefault();

        emailjs
            .sendForm(
                "service_zvjwk8u",
                "template_qz1z44p",
                form.current,
                "GHnI2k3mlmYbfs8AH"
            )
            .then(
                (result) => {
                    console.log(result.text);
                    console.log("message sent");
                },
                (error) => {
                    console.log(error.text);
                }
            );
    };

    return (

        <React.Fragment>
            <Navbar/>
            <Routes>
                <Route path='/sendEmail' element={< Home/>}/>
                <Route path='/Dashboards/DoctorDashboard' element={< DoctorDashboard/>}/>
                <Route path='/about' element={< About/>}/>
            </Routes>
            <StyledContactForm>

                <form ref={form} onSubmit={sendEmail}>
                    <label>Name</label>
                    <input type="text" name="user_name"/>
                    <label>Email</label>
                    <input type="email" name="user_email"/>
                    <label>Message</label>
                    <textarea name="message"/>
                    <input type="submit" value="Send"/>
                </form>


            </StyledContactForm>
            <Navbar2/>
            <Routes>
                <Route path='/Reports' exact component={< Reports/>}/>
                {/*<Route path='/Reports/Report1' exact component={< Report1/>}/>*/}
                {/*<Route path='/Reports/Report2' exact component={< Report2/>}/>*/}
                <Route path='/TechnicalTeam' exact component={< TechnicalTeam/>}/>
            </Routes>

        </React.Fragment>

    );
};

export default Contact;

// Styles
const StyledContactForm = styled.div`
  width: 400px;
  
  form {
    display: flex;
    align-content: flex-center
    align-items: flex-start;
    flex-direction: column;
    width: 500px;
    font-size: 16px;
    position:absolute;
    left:38%;
    top:40%;
    margin-left:-50px;
    margin-top:-200px;

    input {
      width: 100%;
      height: 35px;
      padding: 7px;
      outline: none;
      border-radius: 5px;
      border: 1px solid rgb(220, 220, 220);
      &:focus {
        border: 2px solid rgba(0, 206, 158, 1);
      }
    }

    textarea {
      max-width: 100%;
      min-width: 100%;
      width: 100%;
      max-height: 100px;
      min-height: 100px;
      padding: 7px;
      outline: none;
      border-radius: 5px;
      border: 1px solid rgb(220, 220, 220);

      &:focus {
        border: 2px solid rgba(0, 206, 158, 1);
      }
    }

    label {
      margin-top: 1rem;
    }

    input[type="submit"] {
      margin-top: 2rem;
      cursor: pointer;
      background: #12121E;
      color: white;
      border: none;
    }
  }
`;
