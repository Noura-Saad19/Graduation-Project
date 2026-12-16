import React from 'react';
import './pageChrome.css';

/**
 * The short explanation a report page opens with: what the page shows, what
 * each column means, and what a reader should take away from it.
 *
 * `columns` is a list of [column heading, meaning] pairs. `takeaway` is one
 * sentence about what the numbers are for. Both are optional, but a page that
 * has neither is the page this component was written to replace.
 */
export default function PageIntro({title, summary, columns, takeaway}) {
    return (
        <section className="page-intro" aria-label={'About ' + title}>
            <h3 className="page-intro__title">{title}</h3>
            <p className="page-intro__summary">{summary}</p>

            {columns && columns.length > 0 && (
                <dl className="page-intro__columns">
                    {columns.map((column) => (
                        <div className="page-intro__column" key={column[0]}>
                            <dt>{column[0]}</dt>
                            <dd>{column[1]}</dd>
                        </div>
                    ))}
                </dl>
            )}

            {takeaway && (
                <p className="page-intro__takeaway">
                    <span className="page-intro__label">What to take from it</span>
                    {takeaway}
                </p>
            )}
        </section>
    );
}
