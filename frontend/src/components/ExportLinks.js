import React from 'react';
import PropTypes from 'prop-types';
import API_BASE from '../api';

/**
 * The two ways a report leaves the page: a CSV a spreadsheet opens, and a page
 * laid out for paper that the browser saves as a PDF.
 *
 * They are plain links, not fetches: the API answers a file with a
 * Content-Disposition, and the browser's own download is the thing that works
 * on every machine. Both carry the same query the page is reading, so the file
 * matches what is on screen.
 */
export default function ExportLinks({report, year}) {
    const path = year ? `${API_BASE}/api/Reports/${report}/${year}` : `${API_BASE}/api/Reports/${report}`;

    return (
        <p className="export-links ms-5 mb-2">
            <a className="btn btn-sm btn-outline-primary me-2" href={`${path}/export.xlsx`}>
                Excel (.xlsx)
            </a>
            <a className="btn btn-sm btn-outline-primary me-2" href={`${path}/export.pdf`}>
                PDF
            </a>
            <a className="btn btn-sm btn-outline-secondary me-2" href={`${path}/export.csv`}>
                CSV
            </a>
            <a className="btn btn-sm btn-outline-secondary" href={`${path}/print`} target="_blank" rel="noopener noreferrer">
                Print
            </a>
        </p>
    );
}

ExportLinks.propTypes = {
    // The report the API knows it by: qa, dean, year, failed-students or
    // average-year.
    report: PropTypes.oneOf(['qa', 'dean', 'year', 'failed-students', 'average-year']).isRequired,
    // Only the per-year reports take one.
    year: PropTypes.number,
};

ExportLinks.defaultProps = {
    year: null,
};
