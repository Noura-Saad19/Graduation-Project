import React from 'react';
import './pageChrome.css';
import {useI18n} from '../i18n';

/**
 * The short explanation a report page opens with: what the page shows, what
 * each column means, and what a reader should take away from it.
 *
 * `columns` is a list of [column heading, meaning] pairs. `takeaway` is one
 * sentence about what the numbers are for. Both are optional, but a page that
 * has neither is the page this component was written to replace.
 */
export default function PageIntro({k, title, summary, columns, takeaway}) {
    const {t} = useI18n();
    const key = (suffix, english) => (k ? t(`${k}.${suffix}`, english) : english);

    return (
        <section className="page-intro" aria-label={key('title', title)}>
            <h3 className="page-intro__title">{key('title', title)}</h3>
            <p className="page-intro__summary">{key('summary', summary)}</p>

            {columns && columns.length > 0 && (
                <dl className="page-intro__columns">
                    {columns.map((column, index) => (
                        <div className="page-intro__column" key={column[0]}>
                            <dt>{key(`col${index}t`, column[0])}</dt>
                            <dd>{key(`col${index}d`, column[1])}</dd>
                        </div>
                    ))}
                </dl>
            )}

            {takeaway && (
                <p className="page-intro__takeaway">
                    <span className="page-intro__label" dir="auto">{t('intro.label', 'What to take from it')}</span>
                    {key('takeaway', takeaway)}
                </p>
            )}
        </section>
    );
}
