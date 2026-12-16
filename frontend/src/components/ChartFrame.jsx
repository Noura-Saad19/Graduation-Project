import React from 'react';
import './pageChrome.css';
import {useI18n} from '../i18n';

/**
 * A chart with a title, one line about what it shows, and the unit its numbers
 * are in.
 *
 * The charts used to be a shape under a heading: no statement of what the
 * numbers measured, no unit on the axis, and nothing about what the reader was
 * supposed to see. Every chart on every dashboard is wrapped in this now, and
 * the axis labels live inside the chart itself (see the charts' XAxis/YAxis
 * `label` props).
 */
export default function ChartFrame({k, title, description, unit, children, footnote}) {
    const {t} = useI18n();
    const key = (suffix, english) => (k ? t(`${k}.${suffix}`, english) : english);

    return (
        <figure className="chart-frame">
            <figcaption className="chart-frame__caption">
                <h5 className="chart-frame__title">{key('title', title)}</h5>
                <p className="chart-frame__description">{key('desc', description)}</p>
                {unit && <p className="chart-frame__unit">{key('unit', unit)}</p>}
            </figcaption>

            <div className="chart-frame__body">{children}</div>

            {footnote && <p className="chart-frame__footnote">{key('footnote', footnote)}</p>}
        </figure>
    );
}
