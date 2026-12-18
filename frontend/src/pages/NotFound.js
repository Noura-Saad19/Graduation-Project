import React from "react";
import {Link} from "react-router-dom";
import Navbar from "../Navbar/Horizontal/Navbar";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {homeForRole} from "../roles";
import {useI18n} from "../i18n";
import "./NotFound.css";

// Any address the app does not know used to render an empty screen, which reads
// as a broken app rather than as a wrong link. It reads as a page of the system
// now: the same card as the rest, a sentence saying what happened, and the two
// things a reader can do about it.
export default function NotFound() {
    const {t} = useI18n();
    const home = homeForRole(localStorage.getItem('role'));

    return (
        <React.Fragment>
            <Navbar/>

            <main className="page-shell not-found-page">
                <section className="not-found">
                    <p className="not-found__code">404</p>
                    <h1 className="not-found__title">{t('notFound.title', 'That page does not exist')}</h1>
                    <p className="not-found__summary">
                        {t('notFound.summary', "The address you followed is not one of the system's pages. It may have been mistyped, or the page may have been moved.")}
                    </p>
                    <p className="not-found__hint">
                        {t('notFound.hint', 'The menu beside this page lists everything your account can open. If a link inside the system brought you here, send us the address and we will fix it.')}
                    </p>
                    <div className="not-found__actions">
                        <Link className="not-found__primary" to={home}>
                            {t('notFound.back', 'Back to the start')}
                        </Link>
                        <Link className="not-found__secondary" to="/SendEmail/contact">
                            {t('notFound.contact', 'Tell us about it')}
                        </Link>
                    </div>
                </section>
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
