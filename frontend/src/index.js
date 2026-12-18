import React from 'react';
import { createRoot } from 'react-dom/client';
// Bootstrap first: its base styles have to land before index.css and App.css so
// the app's own rules win where they overlap, instead of the other way round.
import 'bootstrap/dist/css/bootstrap.min.css';
import './index.css';
// Responsive rules last: they have to win over the page stylesheets.
import './responsive.css';
import './rtl.css';
import App from './App';
// The shell and the shared direction rules load last: they own the sidebar
// offset for every page root, and they have to win over the page stylesheets.
import './layout.css';
import {APP_BASE_PATH} from './appPaths';
import reportWebVitals from './reportWebVitals';
import { BrowserRouter } from "react-router-dom";
import {LanguageProvider} from './i18n';

const root = createRoot(document.getElementById('root'));
root.render(
    <BrowserRouter basename={APP_BASE_PATH || undefined}>
        <LanguageProvider>
            <App />
        </LanguageProvider>
    </BrowserRouter>
);


// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
