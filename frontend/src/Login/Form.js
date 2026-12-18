import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import './LoginForm.css'
import LoginForm from './LoginForm.js';
import fpauslogo from "../images/img-2.png";
import Profile from "../profiles/profile";
import { homeForRole, roleOf } from '../roles';


const Form = () => {
    const [isSubmitted, setIsSubmitted] = useState(false);

    function submitForm() {
        setIsSubmitted(true);
    }
    // A visitor who signed in and then reloaded lands here, because this is the
    // page the router serves at the site root. The browser still holds the
    // profile the API answered with, so they go on to their own dashboard
    // instead of meeting the sign-in form again. A session the API has since
    // refused clears that profile on the way back (see backToSignIn in api.js),
    // so this cannot bounce: the second visit finds no role and shows the form.
    const storedRole = roleOf(localStorage.getItem('role'));

    if (storedRole) {
        return <Navigate to={homeForRole(storedRole)} replace />;
    }

    return (
        <div className='login-page'>
            <div className='form-container'>
                <div className='form-content-left'>
                    <img className='form-img' src={fpauslogo} alt={"logophoto"} />
                    <p className='form-content-left__caption'>Faculty Performance Analysis Unit System</p>
                </div>
                {!isSubmitted ? (
                    <LoginForm submitForm={submitForm} />


                ) : (
                    <Profile/>
                )}
            </div>
        </div>
    );
};

export default Form;
