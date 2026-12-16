import React from "react";
import PropTypes from "prop-types";

type ServerPagerProps = {
    page: number;
    lastPage: number;
    total: number;
    perPage: number;
    onGo: (page: number) => void;
};

// The pager for a report the server pages. It shows the same controls the
// in-browser PagedTable does, but asks the API for the next window instead of
// holding every row in the page.
export default function ServerPager({page, lastPage, total, perPage, onGo}: ServerPagerProps) {
    const from = total === 0 ? 0 : (page - 1) * perPage + 1;
    const to = Math.min(page * perPage, total);

    return (
        <div className="pager ms-5 d-flex align-items-center flex-wrap gap-2">
            <span className="pager-count">
                {total === 0 ? 'No rows to show' : `${from}-${to} of ${total.toLocaleString()}`}
            </span>
            {lastPage > 1 &&
                <React.Fragment>
                    <button type="button" className="btn btn-sm btn-outline-primary"
                            onClick={() => onGo(1)} disabled={page === 1}>First</button>
                    <button type="button" className="btn btn-sm btn-outline-primary"
                            onClick={() => onGo(page - 1)} disabled={page === 1}>Previous</button>
                    <span className="pager-page">Page {page} of {lastPage}</span>
                    <button type="button" className="btn btn-sm btn-outline-primary"
                            onClick={() => onGo(page + 1)} disabled={page === lastPage}>Next</button>
                    <button type="button" className="btn btn-sm btn-outline-primary"
                            onClick={() => onGo(lastPage)} disabled={page === lastPage}>Last</button>
                </React.Fragment>
            }
        </div>
    );
}

ServerPager.propTypes = {
    page: PropTypes.number.isRequired,
    lastPage: PropTypes.number.isRequired,
    total: PropTypes.number.isRequired,
    perPage: PropTypes.number.isRequired,
    onGo: PropTypes.func.isRequired,
};
