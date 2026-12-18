import React from 'react';

/**
 * A number in a table cell.
 *
 * A bare number in a right-to-left page is re-ordered by the bidi algorithm, so
 * a negative value came out as "1.4-" with the sign on the wrong side. The
 * figure is isolated in its own left-to-right run, and it sits on the cell's
 * reading edge like the heading above it, so a column of numbers lines up under
 * its own heading in both languages.
 */
export default function Figure({value, decimals, suffix}) {
    if (value === null || value === undefined || value === '') {
        return <span className="cell-figure">—</span>;
    }

    const number = Number(value);
    const text = Number.isFinite(number) && decimals !== undefined
        ? number.toFixed(decimals)
        : String(value);

    return <span className="cell-figure">{text}{suffix || ''}</span>;
}
