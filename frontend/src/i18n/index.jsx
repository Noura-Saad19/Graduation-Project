import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import ar from './ar';

/**
 * The app's two languages.
 *
 * English is the source: every call site passes the English string it wants as
 * the second argument, so English reads exactly as it did before this existed
 * and a string with no translation yet still renders. Arabic comes from
 * ./ar.js, keyed by the same names. There is no dependency here on purpose: the
 * whole of it is a context, a dictionary and a `dir` attribute.
 *
 * The choice is kept in localStorage, and it sets the document's `lang` and
 * `dir`, which is what the RTL rules in App.css hang off.
 */
const MESSAGES = {en: {}, ar};

// The language the page is in, kept here as well as in the provider, so a class
// component - the report pages are classes - can ask for a word without being
// rewritten into a function component to reach the hook. The provider keeps it
// current, and a language change re-renders the tree from the top anyway.
// Read from the page itself, not from the provider's effect: a class component
// that asks for a word during its first render would otherwise get English and
// never be told the language changed, because it does not consume the context.
let current = 'en';

if (typeof window !== 'undefined') {
    try {
        current = window.localStorage.getItem('lang') === 'ar' ? 'ar' : 'en';
    } catch (error) {
        current = 'en';
    }
}

export function translate(key, english, vars) {
    const table = MESSAGES[current] || {};
    let text = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : english;

    if (vars) {
        Object.keys(vars).forEach((name) => {
            text = String(text).split(`{${name}}`).join(String(vars[name]));
        });
    }

    return text;
}

const LanguageContext = createContext({lang: 'en', dir: 'ltr', setLang: () => {}, t: (key, english) => english});

export function LanguageProvider({children}) {
    const [lang, setLang] = useState(() => (localStorage.getItem('lang') === 'ar' ? 'ar' : 'en'));

    // Set before the children render, so anything that reads a word through
    // translate() sees the language the page is in.
    current = lang;

    useEffect(() => {
        current = lang;
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        localStorage.setItem('lang', lang);
    }, [lang]);

    const t = useCallback((key, english, vars) => {
        const table = MESSAGES[lang] || {};
        let text = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : english;

        if (vars) {
            Object.keys(vars).forEach((name) => {
                text = String(text).split(`{${name}}`).join(String(vars[name]));
            });
        }

        return text;
    }, [lang]);

    const value = useMemo(() => ({
        lang,
        dir: lang === 'ar' ? 'rtl' : 'ltr',
        setLang,
        t,
    }), [lang, t]);

    // The key is the language: a class component that reads words through
    // translate() does not consume the context, so switching language has to
    // re-render the tree from the top for it to see the new one.
    return (
        <LanguageContext.Provider value={value}>
            <React.Fragment key={lang}>{children}</React.Fragment>
        </LanguageContext.Provider>
    );
}

export function useI18n() {
    return useContext(LanguageContext);
}

export default LanguageContext;

/**
 * For the two class components that predate hooks: they get the language
 * helpers as an `i18n` prop instead of a hook.
 */
export function withI18n(Component) {
    return function WithI18n(props) {
        const i18n = useI18n();
        return <Component {...props} i18n={i18n}/>;
    };
}
