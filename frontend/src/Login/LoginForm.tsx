import API_BASE, {ensureCsrfCookie} from '../api';
import './LoginForm.css'
import React, {useState} from 'react'
import axios from 'axios';
import type {DoctorCourse} from '../courses';
import {Link, useNavigate} from 'react-router-dom';

const DEMO_LOGIN = process.env.REACT_APP_DEMO_LOGIN === 'true'
    || ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

type DemoRole = 'qa' | 'dean' | 'doctor';
type LoginProps = {submitForm?: () => void};
type SignedInProfile = {
    id: number;
    email: string;
    name: string;
    description: string | null;
    master_degree: string | null;
    graduation_year: number | null;
    gender: string | null;
};
type LoginResponse = {user: SignedInProfile; Department: string | null; courses: DoctorCourse[]};

const LoginForm = (_props: LoginProps) => {

    const [user, setUser] = useState({
        email: "",
        password: "",
        DrName: "",
        MasterDegree: "",
        GraduationYear: "",
        Description: "",
        Department: "",
        Gender: "",
        // CourseID:""
    });
    // const [course, setCourse] = useState({
    //     CourseID: ""
    //
    // });
// ,DrName, MasterDegree, GraduationYear, Description, Department,Gender
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const {email, password} = user;
    const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setUser({...user, [e.target.name]: e.target.value});
    };
    const navigate = useNavigate();

    const [busy, setBusy] = useState(false);

    const signIn = async (demo?: DemoRole) => {
        setError('');

        if (!demo && user.email === '') {
            setError('Enter your email address.');
            return;
        }

        if (!demo && user.password === '') {
            setError('Enter your password.');
            return;
        }

        setBusy(true);

        try {
            // The API checks the CSRF cookie on the sign-in post, so it is set
            // first. The post itself answers with the session cookie, and the
            // browser keeps it from there on.
            await ensureCsrfCookie();

            const response = demo
                ? await axios.post<LoginResponse>(`${API_BASE}/api/login/demo`, {demo})
                : await axios.post<LoginResponse>(`${API_BASE}/api/login`, {email, password});

            // Nothing here is a credential. The session cookie is httpOnly, so
            // this page cannot read it and a script injected into the page has
            // nothing to take. What is stored is the profile the pages draw.
            localStorage.setItem("email", response.data.user.email);
            localStorage.setItem("drName", response.data.user.name);
            localStorage.setItem("drId", String(response.data.user.id));
            localStorage.setItem("Department", response.data.Department || "");
            localStorage.setItem("Description", String(response.data.user.description));
            localStorage.setItem("MasterDegree", String(response.data.user.master_degree));
            localStorage.setItem("GraduationYear", String(response.data.user.graduation_year));
            localStorage.setItem("Gender", String(response.data.user.gender));

            // The courses this doctor teaches, which the doctor pages read.
            var c = [response.data.courses];
            for (let i = 0; i < response.data.courses.length; i++) {
                localStorage.setItem("c", JSON.stringify(c));
            }

            navigate("/showProfile");
        } catch (error) {
            const status = axios.isAxiosError(error) ? error.response?.status : undefined;

            if (demo && status === 404) {
                setError('The local demo is disabled or its data has not been imported.');
            } else if (status === 401) {
                setError('That email and password do not match an account.');
            } else if (status === 419) {
                setError('The sign-in page went stale. Reload the page and try again.');
            } else if (status === 400) {
                setError('The API did not accept this page as its own. Check REACT_APP_API_BASE and SANCTUM_STATEFUL_DOMAINS.');
            } else {
                setError('The server did not answer. Check that the API is running.');
            }
        } finally {
            setBusy(false);
        }
    }

    return (

        <div className="form-content-right">
            <form className="form" onSubmit={(e) => { e.preventDefault(); signIn(); }}>
                <h1>Sign in</h1>

                <div className="form-inputs">
                    <label className="form-label" htmlFor="signin-email">Email</label>
                    <input id="signin-email" type="email" name="email" value={email}
                           onChange={e => onInputChange(e)}
                           className='form-input'
                           placeholder='i.ahmed@fci-cu.edu.eg'
                           autoComplete="username"
                    />
                </div>

                <div className="form-inputs">
                    <label className="form-label" htmlFor="signin-password">Password</label>
                    <div className="form-password">
                        <input id="signin-password" type={showPassword ? 'text' : 'password'}
                               name="password" value={password}
                               onChange={e => onInputChange(e)}
                               className='form-input'
                               placeholder='Your password'
                               autoComplete="current-password"
                        />
                        <button type="button" className="form-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}>
                            {showPassword ? 'Hide' : 'Show'}
                        </button>
                    </div>
                </div>

                {error !== '' && <p className="form-error" role="alert">{error}</p>}

                <button type="submit" className='form-input-btn' disabled={busy}>
                    {busy ? 'Signing in...' : 'Sign in'}
                </button>
                <Link to="/forgot-password" className="btn btn-link">Forgot password?</Link>
                {DEMO_LOGIN && (
                    <div className="d-flex flex-wrap gap-2 mt-2">
                        <button type="button" className="btn btn-sm btn-outline-primary" disabled={busy}
                                onClick={() => signIn('qa')}>Try QA demo</button>
                        <button type="button" className="btn btn-sm btn-outline-primary" disabled={busy}
                                onClick={() => signIn('dean')}>Try dean demo</button>
                        <button type="button" className="btn btn-sm btn-outline-primary" disabled={busy}
                                onClick={() => signIn('doctor')}>Try doctor demo</button>
                    </div>
                )}
            </form>
        </div>
    )
}
export default LoginForm