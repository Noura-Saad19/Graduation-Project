import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import axios from 'axios';
import LoginForm from './LoginForm';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

beforeEach(() => {
    localStorage.clear();
    mockedAxios.post.mockReset();
    mockedAxios.post.mockResolvedValue({data: {
        user: {email: 'doctor@example.test', name: 'Test Doctor', id: 33, description: null},
        Department: 'Computing',
        courses: [{course_name: 'Databases'}],
    }});
});

function openLogin() {
    render(<MemoryRouter><Routes>
        <Route path="/" element={<LoginForm/>}/>
        <Route path="/showProfile" element={<p>Signed in</p>}/>
    </Routes></MemoryRouter>);
}

test('manual sign-in posts only the entered credentials and stores the returned profile', async () => {
    openLogin();
    fireEvent.change(screen.getByLabelText('Email'), {target: {value: 'doctor@example.test'}});
    fireEvent.change(screen.getByLabelText('Password'), {target: {value: 'sample-password'}});
    fireEvent.click(screen.getByRole('button', {name: 'Sign in'}));

    expect(await screen.findByText('Signed in')).toBeInTheDocument();
    expect(axios.post).toHaveBeenCalledWith(expect.stringMatching(/\/api\/login$/), {
        email: 'doctor@example.test', password: 'sample-password',
    });
    expect(localStorage.getItem('drId')).toBe('33');
    expect(localStorage.getItem('Description')).toBe('null');
    expect(localStorage.getItem('password')).toBeNull();
});

test('each demo sends its role to the dedicated login route', async () => {
    openLogin();
    fireEvent.click(screen.getByRole('button', {name: 'Try doctor demo'}));
    expect(await screen.findByText('Signed in')).toBeInTheDocument();
    expect(axios.post).toHaveBeenCalledWith(expect.stringMatching(/\/api\/login\/demo$/), {demo: 'doctor'});
});
