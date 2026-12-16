import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import axios from 'axios';
import LoginForm from './LoginForm';

jest.mock('axios');

const profile = (role) => ({
    user: {email: 'doctor@example.test', name: 'Test Doctor', id: 33, description: null, role},
    Department: 'Computing',
    courses: [{course_name: 'Databases'}],
});

beforeEach(() => {
    localStorage.clear();
    axios.post.mockReset();
    axios.post.mockResolvedValue({data: profile('doctor')});
});

function openLogin() {
    render(<MemoryRouter><Routes>
        <Route path="/" element={<LoginForm/>}/>
        <Route path="/showProfile" element={<p>Profile</p>}/>
        <Route path="/Dashboards/DoctorDashboard" element={<p>Doctor dashboard</p>}/>
        <Route path="/Dashboards/QADashboard" element={<p>Quality dashboard</p>}/>
        <Route path="/Dashboards/ExecutiveDashboard" element={<p>Dean dashboard</p>}/>
    </Routes></MemoryRouter>);
}

test('manual sign-in posts only the entered credentials and stores the returned profile', async () => {
    openLogin();
    fireEvent.change(screen.getByLabelText('Email'), {target: {value: 'doctor@example.test'}});
    fireEvent.change(screen.getByLabelText('Password'), {target: {value: 'sample-password'}});
    fireEvent.click(screen.getByRole('button', {name: 'Sign in'}));

    expect(await screen.findByText('Doctor dashboard')).toBeInTheDocument();
    expect(axios.post).toHaveBeenCalledWith(expect.stringMatching(/\/api\/login$/), {
        email: 'doctor@example.test', password: 'sample-password',
    });
    expect(localStorage.getItem('drId')).toBe('33');
    expect(localStorage.getItem('Description')).toBe('null');
    expect(localStorage.getItem('password')).toBeNull();
    expect(localStorage.getItem('role')).toBe('doctor');
});

test('each demo sends its role to the dedicated login route', async () => {
    openLogin();
    fireEvent.click(screen.getByRole('button', {name: 'Try doctor demo'}));
    expect(await screen.findByText('Doctor dashboard')).toBeInTheDocument();
    expect(axios.post).toHaveBeenCalledWith(expect.stringMatching(/\/api\/login\/demo$/), {demo: 'doctor'});
});

test('each role lands on the page its role is for', async () => {
    axios.post.mockResolvedValue({data: profile('qa')});
    openLogin();
    fireEvent.click(screen.getByRole('button', {name: 'Try QA demo'}));
    expect(await screen.findByText('Quality dashboard')).toBeInTheDocument();
    expect(localStorage.getItem('role')).toBe('qa');
});

test('the dean lands on the executive dashboard, not the profile', async () => {
    axios.post.mockResolvedValue({data: profile('dean')});
    openLogin();
    fireEvent.click(screen.getByRole('button', {name: 'Try dean demo'}));
    expect(await screen.findByText('Dean dashboard')).toBeInTheDocument();
    expect(screen.queryByText('Profile')).not.toBeInTheDocument();
});
