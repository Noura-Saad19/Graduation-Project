import React from 'react';
import {render, screen} from '@testing-library/react';
import {MemoryRouter, Route, Routes} from 'react-router-dom';
import {useLocation} from 'react-router-dom';
import {homeForRole, roleLabel, roleOf} from './roles';
import OnlyForRoles from './components/OnlyForRoles';

afterEach(() => localStorage.clear());

function Path() {
    return <p data-testid="path">{useLocation().pathname}</p>;
}

function renderAt(path, roles) {
    render(
        <MemoryRouter initialEntries={[path]}>
            <Routes>
                <Route path="/" element={<p>sign in page</p>}/>
                <Route path="/Dashboards/DoctorDashboard" element={<p>doctor dashboard</p>}/>
                <Route path="/Reports/QAReport" element={
                    <OnlyForRoles roles={roles}><p>qa report</p></OnlyForRoles>
                }/>
            </Routes>
        </MemoryRouter>
    );
}

test('a role this build does not know has no home and no label', () => {
    expect(roleOf('nonsense')).toBeNull();
    expect(roleOf(null)).toBeNull();
    expect(roleOf('')).toBeNull();
    expect(roleLabel('nonsense')).toBe('');
    // no role means the sign-in page, not the doctor dashboard
    expect(homeForRole(null)).toBe('/');
});

test('the three real roles keep their own home and label', () => {
    expect(homeForRole('qa')).toBe('/Dashboards/QADashboard');
    expect(homeForRole('dean')).toBe('/Dashboards/ExecutiveDashboard');
    expect(homeForRole('doctor')).toBe('/Dashboards/DoctorDashboard');
    expect(roleLabel('doctor')).toBe('My courses dashboard');
});

test('a signed-out visitor opening a gated page lands on the sign-in page', () => {
    renderAt('/Reports/QAReport', ['qa']);

    expect(screen.getByText('sign in page')).toBeInTheDocument();
    expect(screen.queryByText('qa report')).toBeNull();
    expect(screen.queryByText('doctor dashboard')).toBeNull();
});

test('the guard sends a visitor with no role to the sign-in page under the router basename', () => {
    // the deployed app lives under /fpaus, and every caller of homeForRole hands
    // the answer to the router, which adds that prefix itself
    render(
        <MemoryRouter basename="/fpaus" initialEntries={['/fpaus/Reports/QAReport']}>
            <Routes>
                <Route path="/" element={<Path/>}/>
                <Route path="/Reports/QAReport" element={
                    <OnlyForRoles roles={['qa']}><p>qa report</p></OnlyForRoles>
                }/>
            </Routes>
        </MemoryRouter>
    );

    // inside the router the sign-in page is '/', which the basename turns into
    // /fpaus/ in the address bar. appUrl('/') here would give /fpaus/fpaus/.
    expect(screen.getByTestId('path').textContent).toBe('/');
    expect(screen.queryByText('qa report')).toBeNull();
});

test('a signed-in account without that role goes to its own dashboard', () => {
    localStorage.setItem('role', 'doctor');
    renderAt('/Reports/QAReport', ['qa']);

    expect(screen.getByText('doctor dashboard')).toBeInTheDocument();
});

test('the right role sees the page', () => {
    localStorage.setItem('role', 'qa');
    renderAt('/Reports/QAReport', ['qa']);

    expect(screen.getByText('qa report')).toBeInTheDocument();
});
