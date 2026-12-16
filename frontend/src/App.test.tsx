import React from 'react';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import App from './App';

// App is the set of routes, so it is rendered inside a router the way index.js
// renders it. The test that used to live here was the one create-react-app
// writes, which looks for a "learn react" link this app never had, so `npm test`
// was red on every run.
function renderAt(path: string) {
    return render(<MemoryRouter initialEntries={[path]}><App/></MemoryRouter>);
}

test('opens on the sign-in page', () => {
    renderAt('/');

    expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Sign in'})).toBeInTheDocument();
});

test('an address the app does not know says so', () => {
    renderAt('/no-such-page');

    expect(screen.getByText('That page does not exist')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'Back to the start'})).toBeInTheDocument();
});
