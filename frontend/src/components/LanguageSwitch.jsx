import React from 'react';
import {useI18n} from '../i18n';
import './LanguageSwitch.css';

/**
 * The language switch: two buttons, the current one marked.
 *
 * It sits in the header on every page that has one, and it is the only control
 * that changes the language, so there is one place to look for it.
 */
export default function LanguageSwitch() {
    const {lang, setLang, t} = useI18n();

    return (
        <div className="lang-switch" role="group" aria-label={t('lang.switch', 'Language')}>
            <button
                type="button"
                className={lang === 'en' ? 'lang-switch__button is-active' : 'lang-switch__button'}
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
            >
                English
            </button>
            <button
                type="button"
                className={lang === 'ar' ? 'lang-switch__button is-active' : 'lang-switch__button'}
                onClick={() => setLang('ar')}
                aria-pressed={lang === 'ar'}
                lang="ar"
            >
                العربية
            </button>
        </div>
    );
}
