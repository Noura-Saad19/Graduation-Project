import React, {Component} from "react";
import PropTypes from "prop-types";
import {translate as tr} from '../i18n';

export const PAGE_SIZE = 50;

// Wraps a report table: shows one page of rows at a time, keeps the header in
// view while the body scrolls, and says how many rows there are in total.
// Pages keep their own table markup; they just read the rows this hands them.
export default class PagedTable extends Component {
    static propTypes = {
        // The rows to page through. Missing rows read as no rows.
        rows: PropTypes.array,
        pageSize: PropTypes.number,
        // A function that draws the table body for the rows it is handed.
        children: PropTypes.func.isRequired,
    };

    state = {page: 0}

    componentDidUpdate(prevProps) {
        if (prevProps.rows !== this.props.rows && this.state.page !== 0) {
            this.setState({page: 0});
        }
    }

    go(next, pages) {
        this.setState({page: Math.max(0, Math.min(pages - 1, next))});
    }

    render() {
        const rows = this.props.rows || [];
        const size = this.props.pageSize || PAGE_SIZE;
        const pages = Math.max(1, Math.ceil(rows.length / size));
        const page = Math.min(this.state.page, pages - 1);
        const start = page * size;
        const visible = rows.slice(start, start + size);
        const from = rows.length === 0 ? 0 : start + 1;
        const to = Math.min(start + size, rows.length);
        const count = rows.length === 0
            ? tr('common.noRows', 'No rows to show')
            : `${from}-${to} ${tr('pager.of', 'of')} ${rows.length.toLocaleString()}`;

        return (
            <React.Fragment>
                <div className="table-scroll">
                    {this.props.children(visible)}
                </div>
                <div className="pager ms-5 d-flex align-items-center flex-wrap gap-2">
                    <span className="pager-count">{count}</span>
                    {pages > 1 &&
                        <React.Fragment>
                            <button type="button" className="btn btn-sm btn-outline-primary"
                                    onClick={() => this.go(0, pages)} disabled={page === 0}>{tr('pager.first', 'First')}</button>
                            <button type="button" className="btn btn-sm btn-outline-primary"
                                    onClick={() => this.go(page - 1, pages)} disabled={page === 0}>{tr('pager.previous', 'Previous')}</button>
                            <span className="pager-page">{tr('pager.page', 'Page')} {page + 1} {tr('pager.of', 'of')} {pages}</span>
                            <button type="button" className="btn btn-sm btn-outline-primary"
                                    onClick={() => this.go(page + 1, pages)} disabled={page === pages - 1}>{tr('pager.next', 'Next')}</button>
                            <button type="button" className="btn btn-sm btn-outline-primary"
                                    onClick={() => this.go(pages - 1, pages)} disabled={page === pages - 1}>{tr('pager.last', 'Last')}</button>
                        </React.Fragment>
                    }
                </div>
            </React.Fragment>
        );
    }
}
