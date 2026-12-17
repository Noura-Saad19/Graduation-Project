import API_BASE, {ensureCsrfCookie} from '../api';
import {homeForRole} from '../roles';
import {coursesForRole} from '../courses';
import {useI18n} from '../i18n';
import './LoginForm.css'
import React, {useState} from 'react'
import axios from 'axios';
import {Link, useNavigate} from 'react-router-dom';

/* in Profile page :
const {users} = useParams();
    let history = useNavigate();

    const usersss = localStorage.getItem('users');

    const logout = () =>
    {
        localStorage.removeItem("users")
        history.push("/");
    }

/*
const LoginForm = () => {
      const [email, setEmail] = React.useState('');
      const [password, setPassword] = React.useState('');

      async function login() {
        let item = { email, password };
        let result = await fetch(`${API_BASE}/api/login`, {
          method: 'POST',
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(item)
        });
        result = await result.json();
        localStorage.setItem("users", JSON.stringify(result))
      }


/*function LoginForm (){
  const [loginInput, setLogin] = useState({
    email:'',
    password:'',
  });


  const handleInput = (e) =>{
    e.persist();
    setLogin({...loginInput, [e.target.name]:e.target.value});
  }

  const loginSubmit = (e) =>{
    e.perventDefault();


    const data = {
      email:loginInput.email,
      password:loginInput.password,
    }

    axios.post(`${API_BASE}/api/login`,data).then(res => {

    });
  }
*/
//<script src="https://cdn.jsdelivr.net/npm/axios/dist/axios.min.js"></script>

// A hosted demo turns the buttons on with the build; the dev server always has
// them because the API refuses the call unless the server's flag is on too.
const DEMO_LOGIN = process.env.REACT_APP_DEMO_LOGIN === 'true'
    || ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);

const LoginForm = () => {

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
    const {t} = useI18n();
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const {email, password} = user;
    const onInputChange = e => {
        setUser({...user, [e.target.name]: e.target.value});
    };
    const navigate = useNavigate();

    const [busy, setBusy] = useState(false);

    const signIn = async (demo) => {
        setError('');

        if (!demo && user.email === '') {
            setError(t('auth.errEmail', 'Enter your email address.'));
            return;
        }

        if (!demo && user.password === '') {
            setError(t('auth.errPassword', 'Enter your password.'));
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
            // dean read the whole college: they used to be handed the two
            // courses attached to their own account, so Course reports showed
            // two courses to the office that is meant to see every one.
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
    }

    return (

        <div className="form-content-right">
            <form className="form" onSubmit={(e) => { e.preventDefault(); signIn(); }}>
                <h1>{t('auth.signIn', 'Sign in')}</h1>

                <div className="form-inputs">
                    <label className="form-label" htmlFor="signin-email">{t('auth.email', 'Email')}</label>
                    <input id="signin-email" type="email" name="email" value={email}
                           onChange={e => onInputChange(e)}
                           className='form-input'
                           placeholder='i.ahmed@fci-cu.edu.eg'
                           autoComplete="username"
                    />
                </div>

                <div className="form-inputs">
                    <label className="form-label" htmlFor="signin-password">{t('auth.password', 'Password')}</label>
                    <div className="form-password">
                        <input id="signin-password" type={showPassword ? 'text' : 'password'}
                               name="password" value={password}
                               onChange={e => onInputChange(e)}
                               className='form-input'
                               placeholder={t('auth.passwordPlaceholder', 'Your password')}
                               autoComplete="current-password"
                        />
                        <button type="button" className="form-password-toggle"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? t('auth.hidePassword', 'Hide password') : t('auth.showPassword', 'Show password')}>
                            {showPassword ? t('auth.hide', 'Hide') : t('auth.show', 'Show')}
                        </button>
                    </div>
                </div>

                {error !== '' && <p className="form-error" role="alert">{error}</p>}

                <button type="submit" className='form-input-btn' disabled={busy}>
                    {busy ? t('auth.signingIn', 'Signing in...') : t('auth.signIn', 'Sign in')}
                </button>
                <Link to="/forgot-password" className="btn btn-link">{t('auth.forgot', 'Forgot password?')}</Link>
                {DEMO_LOGIN && (
                    <div className="d-flex flex-wrap gap-2 mt-2">
                        <button type="button" className="btn btn-sm btn-outline-primary" disabled={busy}
                                onClick={() => signIn('qa')}>{t('auth.demoQa', 'Try QA demo')}</button>
                        <button type="button" className="btn btn-sm btn-outline-primary" disabled={busy}
                                onClick={() => signIn('dean')}>{t('auth.demoDean', 'Try dean demo')}</button>
                        <button type="button" className="btn btn-sm btn-outline-primary" disabled={busy}
                                onClick={() => signIn('doctor')}>{t('auth.demoDoctor', 'Try doctor demo')}</button>
                    </div>
                )}
            </form>
        </div>
    )
}
export default LoginForm
