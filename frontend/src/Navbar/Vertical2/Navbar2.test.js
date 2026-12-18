import {fireEvent, render, screen} from '@testing-library/react';
import {MemoryRouter} from 'react-router-dom';
import Navbar2 from './Navbar2';

/**
 * The drawer owns the screen while it is open.
 *
 * The page behind it used to keep scrolling, so on a phone the page's scrollbar
 * sat beside the menu's and the menu's own bar ran through the links. The class
 * that stops it is on the body, because the page behind is not inside this
 * component; this holds it to being there while the drawer is open and gone
 * when it closes.
 */
test('the page behind the open drawer does not scroll', () => {
    render(<MemoryRouter><Navbar2/></MemoryRouter>);

    const toggle = () => document.querySelector('.sidebar-toggle');

    expect(document.documentElement.classList.contains('sidebar-open')).toBe(false);
    expect(toggle().getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(toggle());

    expect(document.documentElement.classList.contains('sidebar-open')).toBe(true);
    expect(document.querySelector('.sidebar--open')).toBeTruthy();
    expect(toggle().getAttribute('aria-expanded')).toBe('true');

    fireEvent.click(toggle());

    expect(document.documentElement.classList.contains('sidebar-open')).toBe(false);
    expect(document.querySelector('.sidebar--open')).toBeNull();
});

test('every entry a role may reach is in the drawer', () => {
    localStorage.setItem('role', 'dean');
    render(<MemoryRouter><Navbar2/></MemoryRouter>);

    const labels = Array.from(document.querySelectorAll('.sidebar__link'))
        .map((link) => link.textContent);

    // The import page is for the two offices that keep the sheet. The contact
    // page and the about page live only here now that the top bar carries no
    // links, so they have to stay reachable from the drawer. If either list
    // changes, the drawer has to follow.
    expect(labels.some((label) => /Import a sheet/.test(label))).toBe(true);
    expect(labels.some((label) => /Send Email/.test(label))).toBe(true);
    expect(labels.some((label) => /About Us/.test(label))).toBe(true);

    localStorage.removeItem('role');
});
