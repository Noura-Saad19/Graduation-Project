import React from 'react';
import {render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import App from './App';

// App is the set of routes, so it is rendered inside a router the way index.js
// renders it. The test that used to live here was the one create-react-app
// writes, which looks for a "learn react" link this app never had, so `npm test`
// was red on every run.
function renderAt(path) {
    return render(<MemoryRouter initialEntries={[path]}><App/></MemoryRouter>);
}

test('opens on the sign-in page', () => {
    renderAt('/');

    expect(screen.getByRole('heading', {name: 'Sign in'})).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', {name: 'Sign in'})).toBeInTheDocument();
});

test('an address the app does not know says so, and offers a way back to the sign-in page', () => {
    localStorage.removeItem('role');
    renderAt('/no-such-page');

    expect(screen.getByText('That page does not exist')).toBeInTheDocument();
    expect(screen.getByRole('link', {name: 'Go to the sign-in page'})).toBeInTheDocument();
    // Nobody is signed in, so there is no menu and no sign-out button to offer.
    expect(screen.queryByText('Sign out')).not.toBeInTheDocument();
});

test('a signed-in reader who mistypes an address keeps the menu', () => {
    localStorage.setItem('role', 'qa');
    renderAt('/no-such-page');

    expect(screen.getByText('That page does not exist')).toBeInTheDocument();
    // A session is open, so the way back is the dashboard that role owns, and
    // the menu stays because that is how a signed-in reader leaves the page.
    expect(screen.getByRole('link', {name: 'Back to the dashboard'})).toBeInTheDocument();
    expect(screen.getByText('Sign out')).toBeInTheDocument();
    localStorage.removeItem('role');
});
