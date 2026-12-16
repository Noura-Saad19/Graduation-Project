import React, {useEffect, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import axios from 'axios';
import API_BASE, {ensureCsrfCookie} from '../api';

const titles = {
    forgot: 'Forgot password',
    reset: 'Reset password',
    change: 'Change password',
};

type PasswordMode = keyof typeof titles;
type PasswordMessage = {message: string};
type PasswordError = {message?: string; errors?: Record<string, string[]>};

export default function PasswordForm({mode}: {mode: PasswordMode}) {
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
    const [canChange, setCanChange] = useState<boolean | null>(null);

    useEffect(() => {
        if (mode !== 'change') return;
        let mounted = true;
        axios.get<{can_change_password: boolean}>(`${API_BASE}/api/me`).then(({data}) => {
            if (mounted) setCanChange(data.can_change_password);
        }).catch(() => {
            if (mounted) setError('Could not check your account. Sign in and try again.');
        });
        return () => { mounted = false; };
    }, [mode]);

    async function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true);
        setError('');
        setSuccess('');

        try {
            await ensureCsrfCookie();
            const response = mode === 'forgot'
                ? await axios.post<PasswordMessage>(`${API_BASE}/api/forgot-password`, {email})
                : mode === 'reset'
                    ? await axios.post<PasswordMessage>(`${API_BASE}/api/reset-password`, {email, token, password, password_confirmation: confirmation})
                    : await axios.post<PasswordMessage>(`${API_BASE}/api/password`, {current_password: current, password, password_confirmation: confirmation});
            if (mode === 'change') {
                ['email', 'drName', 'drId', 'Department', 'Description', 'MasterDegree', 'GraduationYear', 'Gender', 'c'].forEach(key => localStorage.removeItem(key));
            }
            setPassword('');
            setCurrent('');
            setConfirmation('');
            setSuccess(response.data.message);
        } catch (failure) {
            const response = axios.isAxiosError<PasswordError>(failure) ? failure.response : undefined;
            const data = response?.data;
            const errors = data?.errors;
            const validation = errors && Object.values(errors).flat()[0];
            setError(validation || (response?.status === 429 ? 'Too many attempts. Wait a minute and try again.' : data?.message)
                || 'The request could not be completed. Try again.');
        } finally {
            setBusy(false);
        }
    }

    const missingToken = mode === 'reset' && (!token || !email);
    const showForm = !success && !missingToken && (mode !== 'change' || canChange === true);

    return (
        <main className="container-fluid px-3 py-5">
            <div className="card shadow-sm mx-auto" style={{maxWidth: '32rem'}}>
                <div className="card-body p-4">
                    <h1 className="h3 mb-3">{titles[mode]}</h1>
                    {mode === 'change' && canChange === null && !error && <p role="status">Checking your account…</p>}
                    {mode === 'change' && canChange === false && <p>Demo accounts cannot change passwords.</p>}
                    {missingToken && <p>Open the full reset link or <Link to="/forgot-password">request a new link</Link>.</p>}
                    {error && <p className="alert alert-danger" role="alert">{error}</p>}
                    {success && <p className="alert alert-success" role="status">{success}</p>}
                    {showForm && (
                        <form onSubmit={submit} className="mb-3">
                            {mode === 'forgot' && <div className="mb-3">
                                <label className="form-label" htmlFor="reset-email">Account email</label>
                                <input className="form-control" id="reset-email" type="email" autoComplete="username"
                                       value={email} onChange={e => setEmail(e.target.value)} required />
                            </div>}
                            {mode === 'change' && <div className="mb-3">
                                <label className="form-label" htmlFor="current-password">Current password</label>
                                <input className="form-control" id="current-password" type="password" autoComplete="current-password"
                                       value={current} onChange={e => setCurrent(e.target.value)} required />
                            </div>}
                            {mode !== 'forgot' && <>
                                <div className="mb-3">
                                    <label className="form-label" htmlFor="new-password">New password</label>
                                    <input className="form-control" id="new-password" type="password" autoComplete="new-password"
                                           minLength={12} maxLength={72} value={password} onChange={e => setPassword(e.target.value)}
                                           aria-describedby="password-help" required />
                                    <div className="form-text" id="password-help">Use at least 12 characters.</div>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label" htmlFor="confirm-password">Confirm new password</label>
                                    <input className="form-control" id="confirm-password" type="password" autoComplete="new-password"
                                           value={confirmation} onChange={e => setConfirmation(e.target.value)} required />
                                </div>
                            </>}
                            <button type="submit" className="btn btn-primary" disabled={busy}>
                                {busy ? 'Please wait…' : mode === 'forgot' ? 'Send reset link' : 'Save new password'}
                            </button>
                        </form>
                    )}
                    <Link to={mode === 'change' && !success ? '/showProfile' : '/'}>
                        {mode === 'change' && !success ? 'Back to profile' : 'Back to sign in'}
                    </Link>
                </div>
            </div>
        </main>
    );
}
