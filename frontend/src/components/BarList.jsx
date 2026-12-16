import React from 'react';
import './pageChrome.css';

/**
 * A short list of values drawn as bars against a shared scale.
 *
 * Used where a chart library draws nothing useful: five departments with one
 * number each are easier to read as five labelled bars than as a plot with an
 * axis and no bars in it.
 *
 * rows: [{label, value, max, display}]
 */
export default function BarList({rows, max, unitLabel}) {
    return (
        <ul className="bar-list">
            {rows.map((row) => {
                const top = row.max || max || 1;
                const value = Number(row.value);
                const width = Number.isFinite(value) ? Math.max(0, Math.min(100, (value / top) * 100)) : 0;

                return (
                    <li className="bar-list__row" key={row.label}>
                        <span className="bar-list__label">{row.label}</span>
                        <span className="bar-list__track">
                            <span className="bar-list__fill" style={{width: `${width}%`}}/>
                        </span>
                        <span className="bar-list__value">
                            {Number.isFinite(value) ? (row.display || value.toFixed(2)) : 'n/a'}
                        </span>
                    </li>
                );
            })}
            {unitLabel && <li className="bar-list__unit">{unitLabel}</li>}
        </ul>
    );
}
