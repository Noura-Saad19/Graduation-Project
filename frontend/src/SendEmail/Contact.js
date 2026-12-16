import React, {useRef, useState} from "react";
import API_BASE from '../api';
import styled from "styled-components";
import Navbar from "../Navbar/Horizontal/Navbar";
import {Route, Routes} from "react-router-dom";
import Home from "../pages/Home";
import DoctorDashboard from "../Dashboards/DoctorDashboard";
import About from "../pages/About";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {Report1, Report2, Reports} from "../pages/Reports";
import TechnicalTeam from "../pages/TechnicalTeam";

// The form posts to the API, which sends the message from the academy's own
// mailbox. Nothing here needs a key: the address it goes to is a setting on the
// server, not something a reader of this file can change.
const Contact = () => {
    const form = useRef();
    const [status, setStatus] = useState('');
    const [sending, setSending] = useState(false);

    const sendEmail = async (e) => {
        e.preventDefault();

        const fields = new FormData(form.current);
        setSending(true);
        setStatus('');

        try {
            const response = await fetch(`${API_BASE}/api/contact`, {
                method: 'POST',
                headers: {'Content-Type': 'application/json', Accept: 'application/json'},
                body: JSON.stringify({
                    name: fields.get('user_name'),
                    email: fields.get('user_email'),
                    message: fields.get('message'),
                }),
            });

            const payload = await response.json().catch(() => ({}));

            if (!response.ok) {
                const firstError = payload.errors
                    ? Object.values(payload.errors)[0][0]
                    : payload.message;
                setStatus(firstError || 'The message could not be sent.');
            } else {
                setStatus(payload.message || 'Thank you - your message is on its way.');
                form.current.reset();
            }
        } catch (error) {
            setStatus('The message could not be sent. Check your connection and try again.');
        } finally {
            setSending(false);
        }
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
                    <input type="submit" value={sending ? 'Sending...' : 'Send'} disabled={sending}/>
                    {status && <p className="contact-status" role="status">{status}</p>}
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

  .contact-status {
    margin-top: 10px;
    font-size: 14px;
    color: #1c4fd8;
  }
  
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
