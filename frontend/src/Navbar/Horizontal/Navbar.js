import {appUrl} from "../../appPaths";
import React from 'react';
import {homeForRole} from '../../roles';
import fpauslogo from "./img-2.png";
import {Nav, NavLink, NavMenu} from './NavbarElements';
import './nav.css';
import {useI18n} from '../../i18n';
import LanguageSwitch from '../../components/LanguageSwitch';

/**
 * The sign-out glyph: a door on the reading edge with the arrow leaving through
 * it. The icon set's own log-out glyph draws the door on the right with the
 * arrow pointing into it, which reads as "sign in" in English; this one is
 * mirrored by rtl.css in Arabic.
 */
function SignOutIcon() {
    return (
        <svg className="nav-signout__icon" width="20" height="20" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
             aria-hidden="true" focusable="false">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <path d="M16 17l5-5-5-5"/>
            <path d="M21 12H9"/>
        </svg>
    );
}

const Navbar = () => {
    const {t} = useI18n();

    return (
        <Nav>
            <NavLink to='/' className="nav-brand" aria-label="FPAUS">
                <img className="nav-brand__logo" src={fpauslogo} alt="FPAUS"/>
            </NavLink>

            <NavMenu className="nav-links">
                <NavLink to={homeForRole(localStorage.getItem('role'))}>
                    {t('header.dashboard', 'Dashboard')}
                </NavLink>
                <NavLink to='/SendEmail/contact'>
                    {t('header.sendEmail', 'Send Email')}
                </NavLink>
                <NavLink to='/about'>
                    {t('header.about', 'About Us')}
                </NavLink>
            </NavMenu>

            <div className="nav-actions">
                <LanguageSwitch/>
                <a className="nav-signout" href={appUrl('/Logout')}
                   aria-label={t('header.signOut', 'Sign out')}
                   title={t('header.signOut', 'Sign out')}>
                    <SignOutIcon/>
                </a>
            </div>
        </Nav>
    );
};
export default Navbar;
