import React, {useEffect, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import axios from 'axios';
import API_BASE, {ensureCsrfCookie} from '../api';
import {translate as tr} from '../i18n';
import './LoginForm.css';
import fpauslogo from '../images/img-2.png';

const titles = {
    forgot: ['password.title.forgot', 'Forgot password'],
    reset: ['password.title.reset', 'Reset password'],
    change: ['password.title.change', 'Change password'],
};

export default function PasswordForm({mode}) {
    const {hash} = useLocation();
    const link = new URLSearchParams(hash.slice(1));
    const token = link.get('token');
    const [email, setEmail] = useState(link.get('email') || '');
    const [current, setCurrent] = useState('');
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [busy, setBusy] = useState(false);
    const [canChange, setCanChange] = useState(null);

    useEffect(() => {
        if (mode !== 'change') return;
        let mounted = true;
        axios.get(`${API_BASE}/api/me`).then(({data}) => {
            if (mounted) setCanChange(data.can_change_password);
        }).catch(() => {
            if (mounted) setError(tr('password.accountError', 'Could not check your account. Sign in and try again.'));
        });
        return () => { mounted = false; };
    }, [mode]);

    async function submit(event) {
        event.preventDefault();
        setBusy(true);
        setError('');
        setSuccess('');

        try {
            await ensureCsrfCookie();
            const response = mode === 'forgot'
                ? await axios.post(`${API_BASE}/api/forgot-password`, {email})
                : mode === 'reset'
                    ? await axios.post(`${API_BASE}/api/reset-password`, {email, token, password, password_confirmation: confirmation})
                    : await axios.post(`${API_BASE}/api/password`, {current_password: current, password, password_confirmation: confirmation});
            if (mode === 'change') {
                ['email', 'drName', 'drId', 'Department', 'Description', 'MasterDegree', 'GraduationYear', 'Gender', 'c'].forEach(key => localStorage.removeItem(key));
            }
            setPassword('');
            setCurrent('');
            setConfirmation('');
            setSuccess(tr(response.data.message_key || '', response.data.message));
        } catch (failure) {
            const response = failure.response;
            const data = response?.data;
            const errors = data?.errors;
            const validation = errors && Object.values(errors).flat()[0];
            // The server sends the key beside its sentence; a request it rejected
            // before that - a malformed body - has no key, and the page says so in
            // its own words rather than printing Laravel's English.
            const key = data?.message_key || (errors && errors.message_key && errors.message_key[0]);

            setError(
                key
                    ? tr(key, validation || data?.message)
                    : response?.status === 429
                        ? tr('api.tooMany', 'Too many attempts. Wait a minute and try again.')
                        : validation
                            ? tr('api.validation.failed', 'Something in the form is not accepted. Check it and try again.')
                            : tr('api.failed', 'The request could not be completed. Try again.')
            );
        } finally {
            setBusy(false);
        }
    }

    const missingToken = mode === 'reset' && (!token || !email);
    const showForm = !success && !missingToken && (mode !== 'change' || canChange === true);

    return (
        <div className="login-page">
            <div className="form-container">
                <div className="form-content-left">
                    <img className="form-img" src={fpauslogo} alt="FPAUS" />
                    <p className="form-content-left__caption">Faculty Performance Analysis Unit System</p>
                </div>
                <div className="form-content-right">
                    <div className="form">
                        <h1>{tr(titles[mode][0], titles[mode][1])}</h1>
                            {mode === 'change' && canChange === null && !error && <p role="status">{tr('password.checking', 'Checking your account…')}</p>}
                            {mode === 'change' && canChange === false && <p>{tr('password.demo', 'Demo accounts cannot change passwords.')}</p>}
                            {missingToken && <p>{tr('password.openLink', 'Open the full reset link or')}{' '}
                                <Link to="/forgot-password">{tr('password.requestNew', 'request a new link')}</Link>.</p>}
                            {error && <p className="alert alert-danger" role="alert">{error}</p>}
                            {success && <p className="alert alert-success" role="status">{success}</p>}
                            {showForm && (
                                <form onSubmit={submit} className="mb-3">
                                    {mode === 'forgot' && <div className="mb-3">
                                        <label className="form-label" htmlFor="reset-email">{tr('password.email', 'Account email')}</label>
                                        <input className="form-control" id="reset-email" type="email" autoComplete="username"
                                               value={email} onChange={e => setEmail(e.target.value)} required />
                                    </div>}
                                    {mode === 'change' && <div className="mb-3">
                                        <label className="form-label" htmlFor="current-password">{tr('password.current', 'Current password')}</label>
                                        <input className="form-control" id="current-password" type="password" autoComplete="current-password"
                                               value={current} onChange={e => setCurrent(e.target.value)} required />
                                    </div>}
                                    {mode !== 'forgot' && <>
                                        <div className="mb-3">
                                            <label className="form-label" htmlFor="new-password">{tr('password.new', 'New password')}</label>
                                            <input className="form-control" id="new-password" type="password" autoComplete="new-password"
                                                   minLength={12} maxLength={72} value={password} onChange={e => setPassword(e.target.value)}
                                                   aria-describedby="password-help" required />
                                            <div className="form-text" id="password-help">{tr('password.help', 'Use at least 12 characters.')}</div>
                                        </div>
                                        <div className="mb-3">
                                            <label className="form-label" htmlFor="confirm-password">{tr('password.confirm', 'Confirm new password')}</label>
                                            <input className="form-control" id="confirm-password" type="password" autoComplete="new-password"
                                                   value={confirmation} onChange={e => setConfirmation(e.target.value)} required />
                                        </div>
                                    </>}
                                    <button type="submit" className="btn btn-primary" disabled={busy}>
                                        {busy ? tr('password.wait', 'Please wait…')
                                            : mode === 'forgot' ? tr('password.send', 'Send reset link') : tr('password.save', 'Save new password')}
                                    </button>
                                </form>
                            )}
                        <Link to={mode === 'change' && !success ? '/showProfile' : '/'}>
                            {mode === 'change' && !success ? tr('password.backProfile', 'Back to profile') : tr('password.backSignIn', 'Back to sign in')}
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
