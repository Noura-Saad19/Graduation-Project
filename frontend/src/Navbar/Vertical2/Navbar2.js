import React, {useEffect, useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import * as FaIcons from 'react-icons/fa';
import {homeForRole, roleLabel, roleOf} from '../../roles';
import {useI18n} from '../../i18n';
import {appUrl} from '../../appPaths';
import LanguageSwitch from '../../components/LanguageSwitch';
import './Navbar2.css';

/**
 * The sidebar.
 *
 * It is fixed to the left edge and the full height of the window at every
 * width: on a desktop it is part of the page, under 900px it slides in over the
 * page and closes again when a link is followed. It used to be a fixed panel
 * whose height came from the page it was rendered inside, so on a short page it
 * detached and floated at the bottom of the screen.
 */
export default function Navbar2() {
    const [open, setOpen] = useState(false);
    const location = useLocation();
    const {t} = useI18n();
    const role = localStorage.getItem('role');

    // An open drawer owns the screen: the page behind it must not scroll, or a
    // phone shows the page's scrollbar beside the menu's. The class goes on the
    // root element, because the document is what scrolls, not the body.
    useEffect(() => {
        document.documentElement.classList.toggle('sidebar-open', open);
        return () => document.documentElement.classList.remove('sidebar-open');
    }, [open]);

    // `roles` is optional: a link without it is for everyone. The import is for
    // the two offices that keep the sheet, so it is the one entry a doctor does
    // not see.
    const items = [
        {title: t('nav.home', 'Home'), path: homeForRole(role), icon: <FaIcons.FaHome/>},
        {title: t('nav.courseReports', 'Course reports'), path: '/Doctor', icon: <FaIcons.FaFileAlt/>},
        {title: t('nav.crossTab', 'Cross-tab'), path: '/Analysis', icon: <FaIcons.FaTable/>},
        {title: t('nav.earlyWarning', 'Early warning'), path: '/EarlyWarning', icon: <FaIcons.FaExclamationTriangle/>},
        {title: t('nav.examDifficulty', 'Exam difficulty'), path: '/ExamDifficulty', icon: <FaIcons.FaClipboardList/>},
        {title: t('nav.teachingBoard', 'Teaching Board'), path: '/TeachingBoard', icon: <FaIcons.FaUsers/>},
        {title: t('nav.importSheet', 'Import a sheet'), path: '/Imports', icon: <FaIcons.FaFileUpload/>, roles: ['qa', 'dean']},
        // The bar's three links come last, in the bar's own order, so the drawer
        // carries the whole navigation rather than a subset of it: on a phone
        // the bar hides its links, and the contact page was reachable nowhere.
        {title: t('header.sendEmail', 'Send Email'), path: '/SendEmail/contact', icon: <FaIcons.FaEnvelope/>},
        {title: t('nav.about', 'About Us'), path: '/about', icon: <FaIcons.FaInfoCircle/>},
    ].filter((item) => !item.roles || item.roles.indexOf(roleOf(role)) !== -1);

    return (
        <>
            <button
                type="button"
                className="sidebar-toggle"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                aria-label={open ? t('nav.closeMenu', 'Close the menu') : t('nav.openMenu', 'Open the menu')}
            >
                {open ? <FaIcons.FaTimes/> : <FaIcons.FaBars/>}
            </button>

            <aside className={open ? 'sidebar sidebar--open' : 'sidebar'} aria-label={t('nav.menu', 'Main menu')}>
                <div className="sidebar__brand">
                    <span className="sidebar__mark">FP</span>
                    <span className="sidebar__name">FPAUS</span>
                </div>

                <nav className="sidebar__nav">
                    {items.map((item) => (
                        <Link
                            key={item.title}
                            to={item.path}
                            className={location.pathname === item.path
                                ? 'sidebar__link sidebar__link--active'
                                : 'sidebar__link'}
                            onClick={() => setOpen(false)}
                        >
                            <span className="sidebar__icon">{item.icon}</span>
                            <span>{item.title}</span>
                        </Link>
                    ))}
                </nav>

                <div className="sidebar__foot">
                    {/* On a phone the top bar has no room for the switch, so it
                        lives in the drawer that the bar opens. */}
                    <div className="sidebar__lang">
                        <LanguageSwitch/>
                    </div>
                    <span className="sidebar__role">{t('role.' + roleOf(role), roleLabel(role))}</span>
                    <a className="sidebar__signout" href={appUrl('/Logout')}>
                        <FaIcons.FaSignOutAlt/> {t('nav.signOut', 'Sign out')}
                    </a>
                </div>
            </aside>

            {open && (
                <button
                    type="button"
                    className="sidebar-scrim"
                    aria-label={t('nav.closeMenu', 'Close the menu')}
                    onClick={() => setOpen(false)}
                />
            )}
        </>
    );
}
