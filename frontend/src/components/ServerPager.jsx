import React from "react";
import PropTypes from "prop-types";
import {translate as tr} from '../i18n';

// The pager for a report the server pages. It shows the same controls the
// in-browser PagedTable does, but asks the API for the next window instead of
// holding every row in the page.
export default function ServerPager({page, lastPage, total, perPage, onGo}) {
    const from = total === 0 ? 0 : (page - 1) * perPage + 1;
    const to = Math.min(page * perPage, total);

    return (
        <div className="pager ms-5 d-flex align-items-center flex-wrap gap-2">
            <span className="pager-count">
                {total === 0 ? tr('common.noRows', 'No rows to show') : `${from}-${to} ${tr('common.of', 'of')} ${total.toLocaleString()}`}
            </span>
            {lastPage > 1 &&
                <React.Fragment>
                    <button type="button" className="btn btn-sm btn-outline-primary"
                            onClick={() => onGo(1)} disabled={page === 1}>First</button>
                    <button type="button" className="btn btn-sm btn-outline-primary"
                            onClick={() => onGo(page - 1)} disabled={page === 1}>{tr('pager.previous', 'Previous')}</button>
                    <span className="pager-page">{tr('pager.page', 'Page')} {page} {tr('pager.of', 'of')} {lastPage}</span>
                    <button type="button" className="btn btn-sm btn-outline-primary"
                            onClick={() => onGo(page + 1)} disabled={page === lastPage}>{tr('pager.next', 'Next')}</button>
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
