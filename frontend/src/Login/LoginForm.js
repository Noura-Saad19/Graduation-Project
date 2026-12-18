import API_BASE, {ensureCsrfCookie} from '../api';
import {homeForRole} from '../roles';
import {coursesForRole} from '../courses';
import {useI18n} from '../i18n';
import './LoginForm.css'
import React, {useState} from 'react'
import axios from 'axios';
import {Link, useNavigate} from 'react-router-dom';
import fpauslogo from "../images/img-2.png";

// A hosted demo turns the buttons on with the build; the dev server always has
// them because the API refuses the call unless the server's flag is on too.
const DEMO_LOGIN = process.env.REACT_APP_DEMO_LOGIN === 'true'
    || ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LoginForm = () => {

    const [user, setUser] = useState({email: '', password: ''});
    const [errors, setErrors] = useState({email: '', password: ''});
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const {email, password} = user;
    const {t} = useI18n();
    const navigate = useNavigate();

    const onInputChange = e => {
        const {name, value} = e.target;
        setUser((current) => ({...current, [name]: value}));
        // The message goes away as soon as the reader starts fixing the field.
        setErrors((current) => (current[name] ? {...current, [name]: ''} : current));
    };

    // Every rule is checked before anything is sent, and each field keeps its
    // own message under it. The form used to have one line of text at the
    // bottom for both fields, which did not say which one was wrong.
    const validate = () => {
        const next = {email: '', password: ''};

        if (email.trim() === '') {
            next.email = t('auth.errEmail', 'Enter your email address.');
        } else if (!EMAIL_PATTERN.test(email.trim())) {
            next.email = t('auth.errEmailFormat', 'That does not look like an email address.');
        }

        if (password === '') {
            next.password = t('auth.errPassword', 'Enter your password.');
        }

        setErrors(next);

        return next.email === '' && next.password === '';
    };

    const signIn = async (demo) => {
        setError('');

        if (!demo && !validate()) {
            return;
        }

        setBusy(true);

        try {
            // The API checks the CSRF cookie on the sign-in post, so it is set
            // first. The post itself answers with the session cookie, and the
            // browser keeps it from there on.
            await ensureCsrfCookie();

            const response = demo
                ? await axios.post(`${API_BASE}/api/login/demo`, {demo})
                : await axios.post(`${API_BASE}/api/login`, {email, password});

            // Nothing here is a credential. The session cookie is httpOnly, so
            // this page cannot read it and a script injected into the page has
            // nothing to take. What is stored is the profile the pages draw.
            localStorage.setItem("email", response.data.user.email);
            localStorage.setItem("drName", response.data.user.name);
            localStorage.setItem("drId", response.data.user.id);
            localStorage.setItem("Department", response.data.Department || "");
            localStorage.setItem("Description", response.data.user.description);
            localStorage.setItem("MasterDegree", response.data.user.master_degree);
            localStorage.setItem("GraduationYear", response.data.user.graduation_year);
            localStorage.setItem("Gender", response.data.user.gender);

            // The role the API just answered with decides where the account
            // lands: the three demo accounts used to arrive on the same page.
            const role = response.data.user.role || "doctor";
            localStorage.setItem("role", role);

            // The courses the pages list. A doctor reads the ones they teach,
            // which the login already answers with. The quality office and the
            // dean read the whole college.
            let everyCourse = null;

            if (role === 'qa' || role === 'dean') {
                try {
                    const all = await axios.get(`${API_BASE}/api/Reports/getAllCourses`);
                    everyCourse = all.data.Courses;
                } catch (error) {
                    everyCourse = null;
                }
            }

            const courses = coursesForRole(role, response.data.courses, everyCourse);
            localStorage.setItem("c", JSON.stringify([courses]));

            navigate(homeForRole(response.data.user.role));
        } catch (error) {
            const status = error.response && error.response.status;

            if (demo && status === 404) {
                setError(t('auth.errDemoOff', 'The local demo is disabled or its data has not been imported.'));
            } else if (status === 401) {
                setError(t('auth.errBadCredentials', 'That email and password do not match an account.'));
            } else if (status === 422) {
                setError(t('auth.errBadCredentials', 'That email and password do not match an account.'));
            } else if (status === 419) {
                setError(t('auth.errStale', 'The sign-in page went stale. Reload the page and try again.'));
            } else if (status === 400) {
                setError(t('auth.errOrigin', 'The API did not accept this page as its own. Check REACT_APP_API_BASE and SANCTUM_STATEFUL_DOMAINS.'));
            } else {
                setError(t('auth.errServer', 'The server did not answer. Check that the API is running.'));
            }
        } finally {
            setBusy(false);
        }
    };

    // One card per role: the role is the title, and the line under it says what
    // that account is for. The card used to repeat the role in both lines.
    const demoRoles = [
        {role: 'qa', label: t('auth.demo.qa', 'Quality office'), hint: t('auth.demo.qaHint', 'Quality and accreditation reports')},
        {role: 'dean', label: t('auth.demo.dean', 'The dean'), hint: t('auth.demo.deanHint', 'The college performance dashboard')},
        {role: 'doctor', label: t('auth.demo.doctor', 'A doctor'), hint: t('auth.demo.doctorHint', 'Their courses and results')},
    ];

    return (

        <div className="form-content-right">
            <form className="form" noValidate onSubmit={(e) => { e.preventDefault(); signIn(); }}>
                {/* On a phone the brand panel above the form is not shown, so the
                    page would open with no identity at all. The mark sits above
                    the heading there, small and quiet, and stays out of the way
                    on wider screens where the panel already carries it. */}
                <img className="login-brand" src={fpauslogo} alt="FPAUS" />
                <h1>{t('auth.signIn', 'Sign in')}</h1>

                <div className="form-inputs">
                    <label className="form-label form-label--required" htmlFor="signin-email">
                        {t('auth.email', 'Email')}
                    </label>
                    <input id="signin-email" type="email" name="email" value={email}
                           onChange={onInputChange}
                           className={errors.email ? 'form-input form-input--invalid' : 'form-input'}
                           placeholder='i.ahmed@fci-cu.edu.eg'
                           autoComplete="username"
                           required
                           aria-invalid={errors.email ? 'true' : 'false'}
                           aria-describedby={errors.email ? 'signin-email-error' : undefined}
                    />
                    {errors.email && (
                        <p className="form-field-error" id="signin-email-error" role="alert">{errors.email}</p>
                    )}
                </div>

                <div className="form-inputs">
                    <label className="form-label form-label--required" htmlFor="signin-password">
                        {t('auth.password', 'Password')}
                    </label>
                    <div className="form-password">
                        <input id="signin-password" type={showPassword ? 'text' : 'password'}
                               name="password" value={password}
                               onChange={onInputChange}
                               className={errors.password ? 'form-input form-input--invalid' : 'form-input'}
                               placeholder={t('auth.passwordPlaceholder', 'Your password')}
                               autoComplete="current-password"
                               required
                               aria-invalid={errors.password ? 'true' : 'false'}
                               aria-describedby={errors.password ? 'signin-password-error' : undefined}
                        />
                        <button type="button" className="form-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? t('auth.hidePassword', 'Hide password') : t('auth.showPassword', 'Show password')}>
                            {showPassword ? t('auth.hide', 'Hide') : t('auth.show', 'Show')}
                        </button>
                    </div>
                    {errors.password && (
                        <p className="form-field-error" id="signin-password-error" role="alert">{errors.password}</p>
                    )}
                </div>

                {error !== '' && <p className="form-error" role="alert">{error}</p>}

                <button type="submit" className='form-input-btn' disabled={busy}>
                    {busy ? t('auth.signingIn', 'Signing in...') : t('auth.signIn', 'Sign in')}
                </button>
                <Link to="/forgot-password" className="btn btn-link">{t('auth.forgot', 'Forgot password?')}</Link>
                {DEMO_LOGIN && (
                    <div className="demo-roles">
                        <p className="demo-roles__label">
                            {t('auth.demoHeading', 'Try the system with a demo account')}
                        </p>
                        <div className="demo-roles__grid">
                            {demoRoles.map((item) => (
                                <button key={item.role} type="button"
                                        className="demo-roles__button"
                                        disabled={busy}
                                        aria-label={item.label}
                                        onClick={() => signIn(item.role)}>
                                    <span className="demo-roles__name">{item.label}</span>
                                    <span className="demo-roles__hint">{item.hint}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </form>
        </div>
    )
}
export default LoginForm
