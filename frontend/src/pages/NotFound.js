import React from "react";
import {Link} from "react-router-dom";
import Navbar from "../Navbar/Horizontal/Navbar";
import Navbar2 from "../Navbar/Vertical2/Navbar2";
import {useI18n} from "../i18n";

// Any address the app does not know used to render an empty screen, which reads
// as a broken app rather than as a wrong link.
export default function NotFound() {
    const {t} = useI18n();

    return (
        <React.Fragment>
            <Navbar/>
            <div className="container">
                <div className="row">
                    <div className="col-md-8">
                        <h3 className="mt-4 mb-2">{t('notFound.title', 'That page does not exist')}</h3>
                        <p className="text-muted">
                            {t('notFound.summary', "The address you followed is not one of the system's pages. It may have been mistyped, or the page may have been moved.")}
                        </p>
                        <Link className="btn btn-primary" to="/">{t('notFound.back', 'Back to the start')}</Link>
                    </div>
                </div>
            </div>
            <Navbar2/>
        </React.Fragment>
    );
}
