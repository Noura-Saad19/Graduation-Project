import React from 'react';
import './pageChrome.css';

/**
 * One percentage drawn as a filled bar, with its number next to the label.
 *
 * The dashboards used to draw these as a pie whose arc was the percentage: at
 * 49% the arc was a thin slice of a circle with nothing to compare it to. A bar
 * on a 0 to 100 track reads at a glance and lines up with the bar above it.
 */
export default function Meter({label, value}) {
    const number = Number(value);
    const safe = Number.isFinite(number) ? Math.max(0, Math.min(100, number)) : 0;

    return (
        <div className="meter">
            <div className="meter__head">
                <span className="meter__label">{label}</span>
                <strong className="meter__value">{Number.isFinite(number) ? `${Math.round(number)}%` : 'n/a'}</strong>
            </div>
            <div className="meter__track" role="img" aria-label={`${label}: ${Math.round(safe)} percent`}>
                <div className="meter__fill" style={{width: `${safe}%`}}/>
            </div>
        </div>
    );
}
