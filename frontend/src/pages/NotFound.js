import React from "react";
import {Link} from "react-router-dom";
import {FaThLarge, FaRegEnvelope} from "react-icons/fa";
import Navbar from "../Navbar/Horizontal/Navbar";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {homeForRole, roleOf} from "../roles";
import {useI18n} from "../i18n";
import "./NotFound.css";

/**
 * The mark: a pin that has come off its route.
 *
 * It says what the page says - the address you followed is not on the map -
 * without a second sentence, and it is drawn here rather than imported so the
 * page carries no image request and no dependency.
 */
function LostRouteArt() {
    return (
        <svg className="not-found__art-svg" viewBox="0 0 240 240" role="presentation" focusable="false">
            <circle cx="120" cy="120" r="112" fill="#f4f5ff"/>
            <circle cx="120" cy="120" r="111" fill="none" stroke="#e6e8f6" strokeWidth="2"/>
            <path d="M52 170c30-28 44-46 62-70" fill="none" stroke="#b9bee8" strokeWidth="3"
                  strokeLinecap="round" strokeDasharray="2 11"/>
            <circle cx="52" cy="170" r="6" fill="#c9cdf0"/>
            <circle cx="186" cy="86" r="4" fill="#dfe2f5"/>
            <circle cx="170" cy="170" r="4" fill="#dfe2f5"/>
            <path d="M120 58c-19 0-34 15-34 34 0 25 34 60 34 60s34-35 34-60c0-19-15-34-34-34z"
                  fill="#5c66d0"/>
            <circle cx="120" cy="92" r="12" fill="#ffffff"/>
        </svg>
    );
}

/**
 * A wrong address, on a page of its own.
 *
 * It used to be a small card at the top of an empty screen, which reads as an
 * app that half-loaded. The page now fills the space it is given: the mark, the
 * number, what happened, what to do about it, and the two things a reader can
 * do next - back to the dashboard their role owns, or tell us about the link.
 * The address they asked for is printed under the buttons so the message they
 * send us carries it.
 */
export default function NotFound() {
    const {t} = useI18n();
    const role = roleOf(localStorage.getItem('role'));
    const home = homeForRole(role);
    const asked = typeof window === 'undefined' ? '' : window.location.pathname + window.location.search;

    const page = (
        <section className="not-found" aria-labelledby="not-found-title">
            <div className="not-found__art" aria-hidden="true">
                <LostRouteArt/>
            </div>

            <div className="not-found__body">
                <p className="not-found__code">404</p>
                <h1 className="not-found__title" id="not-found-title">
                    {t('notFound.title', 'That page does not exist')}
                </h1>
                <p className="not-found__summary">
                    {t('notFound.summary', "The address you followed is not one of the system's pages. It may have been mistyped, or the page may have been moved.")}
                </p>
                {/* The hint is about the menu, so it is only true for a reader
                    who has one. */}
                {role ? (
                    <p className="not-found__hint">
                        {t('notFound.hint', 'The menu lists every page your account can open. If a link inside the system brought you here, send us the address below and we will fix it.')}
                    </p>
                ) : null}

                <div className="not-found__actions">
                    <Link className="not-found__primary" to={home}>
                        <FaThLarge aria-hidden="true"/>
                        {role
                            ? t('notFound.back', 'Back to the dashboard')
                            : t('notFound.backSignIn', 'Go to the sign-in page')}
                    </Link>
                    {role ? (
                        <Link className="not-found__secondary" to="/SendEmail/contact">
                            <FaRegEnvelope aria-hidden="true"/>
                            {t('notFound.contact', 'Tell us about it')}
                        </Link>
                    ) : null}
                </div>

                {asked ? (
                    <p className="not-found__asked">
                        <span className="not-found__asked-label">
                            {t('notFound.asked', 'Address you asked for')}
                        </span>
                        {/* The address is code, not prose: it keeps its own
                            direction so a Latin path stays readable in Arabic. */}
                        <code className="not-found__asked-path" dir="ltr">{asked}</code>
                    </p>
                ) : null}
            </div>
        </section>
    );

    // A visitor with no session has no menu and no account to go back to. The
    // shell would offer pages they cannot open and a sign-out button for a
    // session that does not exist, so the page stands on its own: the same
    // backdrop as the sign-in screen, and one way back.
    if (!role) {
        return (
            <div className="login-page">
                <div className="not-found-page not-found-page--standalone">
                    {page}
                </div>
            </div>
        );
    }

    return (
        <React.Fragment>
            <Navbar/>

            <main className="page-shell not-found-page">
                {page}
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
