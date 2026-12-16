import React, {useEffect, useState} from 'react';
import axios from 'axios';
import API_BASE from '../api';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import './PivotAnalysis.css';

/**
 * The cross-tab.
 *
 * The fixed reports each answer one question. This page lets the reader ask
 * their own out of the same rows: what goes down the side, what goes across the
 * top, and what is measured in the cells. The lists come from the server, so a
 * doctor is offered the dimensions their own courses can fill rather than
 * options that would come back empty.
 *
 * Every cell carries the number of rows it was averaged over. A cell built on
 * three records and a cell built on thirty thousand are both numbers, and the
 * small count under each is what tells them apart. A combination with no rows
 * says so instead of showing a zero, because zero is a mark a student can earn.
 */
export default function PivotAnalysis() {
    const [options, setOptions] = useState(null);
    const [row, setRow] = useState('department');
    const [column, setColumn] = useState('exam_level');
    const [measure, setMeasure] = useState('average_final_mark');
    const [pivot, setPivot] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let live = true;

        axios.get(`${API_BASE}/api/Analysis/options`)
            .then((response) => {
                if (!live) return;
                const data = response.data;
                setOptions(data);

                const keys = data.dimensions.map((d) => d.key);
                const first = keys[0];
                const second = keys.find((key) => key !== first) || first;
                setRow(keys.includes('department') ? 'department' : first);
                setColumn(keys.includes('exam_level') ? 'exam_level' : second);
                if (!data.measures.some((m) => m.key === 'average_final_mark')) {
                    setMeasure(data.measures[0] ? data.measures[0].key : '');
                }
            })
            .catch(() => {
                if (live) setError('The analysis could not be read. Check that the API is running, then reload.');
            });

        return () => { live = false; };
    }, []);

    useEffect(() => {
        if (!options || !row || !column || !measure || row === column) return;

        let live = true;
        setLoading(true);
        setError('');

        axios.post(`${API_BASE}/api/Analysis/pivot`, {row, column, measure})
            .then((response) => {
                if (live) setPivot(response.data.pivot);
            })
            .catch((e) => {
                if (!live) return;
                const status = e.response && e.response.status;
                setError(status === 422
                    ? 'Those two choices cannot be crossed. Pick two different dimensions.'
                    : 'The cross-tab could not be built. Check that the API is running, then try again.');
            })
            .finally(() => { if (live) setLoading(false); });

        return () => { live = false; };
    }, [options, row, column, measure]);

    // 'Department' -> 'departments', for the label on the totals row.
    const plural = (label) => {
        const lower = label.toLowerCase();
        return lower.endsWith('s') ? lower : lower + 's';
    };

    const number = (cell) => {
        if (!cell || cell.value === null || cell.value === undefined) return null;

        const value = cell.value;
        const unit = pivot.measure.unit;
        const rounded = unit === 'count'
            ? Math.round(value).toLocaleString()
            : value.toFixed(unit === 'percent' ? 1 : 2);

        return unit === 'percent' ? rounded + '%' : rounded;
    };

    const cellView = (cell) => {
        const shown = number(cell);

        if (shown === null) {
            return <span className="pivot-cell__empty" title="No rows for this combination">—</span>;
        }

        return (
            <React.Fragment>
                <span className="pivot-cell__value">{shown}</span>
                <span className="pivot-cell__count" title="Rows this cell is averaged over">
                    {cell.records.toLocaleString()}
                </span>
            </React.Fragment>
        );
    };

    const scoped = options && options.scoped;

    return (
        <React.Fragment>
            <Navbar/>

            <main className="page-shell pivot-page">
                {/* The text on this page is English only for now, so it keeps its own
                    direction inside an Arabic page: an English sentence read right to
                    left with its full stop at the start is a broken sentence, not a
                    translation. */}
                <div className="english-block" dir="ltr">
                <PageIntro
                    title="Cross-tab analysis"
                    summary="Any two dimensions of the warehouse against one measure: the same rows the reports read, arranged the way you want to read them."
                    columns={[
                        ['Down the side', 'What the rows of the table are: a department, a course, a doctor, a term.'],
                        ['Across the top', 'What the columns are. Two dimensions that read the same table are allowed, and are still one table.'],
                        ['In the cells', 'The measure over the rows that fall in that row and column. The small number under each value is how many rows it was averaged over.'],
                    ]}
                    takeaway={scoped
                        ? 'Your own courses only, the same rows your reports show. A cell with a dash has no rows at all, which is not the same as a zero.'
                        : 'A cell with a dash has no rows at all, which is not the same as a zero. A cell built on a handful of rows is a handful of rows, however round the number looks.'}
                />

                {error && <p className="pivot-error" role="alert">{error}</p>}

                {options && (
                    <section className="pivot-controls" aria-label="What to cross">
                        <label className="pivot-control">
                            <span>Down the side</span>
                            <select value={row} onChange={(event) => setRow(event.target.value)}>
                                {options.dimensions.map((dimension) => (
                                    <option key={dimension.key} value={dimension.key}>{dimension.label}</option>
                                ))}
                            </select>
                        </label>

                        <label className="pivot-control">
                            <span>Across the top</span>
                            <select value={column} onChange={(event) => setColumn(event.target.value)}>
                                {options.dimensions.map((dimension) => (
                                    <option key={dimension.key} value={dimension.key}>{dimension.label}</option>
                                ))}
                            </select>
                        </label>

                        <label className="pivot-control">
                            <span>Measure</span>
                            <select value={measure} onChange={(event) => setMeasure(event.target.value)}>
                                {options.measures.map((item) => (
                                    <option key={item.key} value={item.key}>{item.label}</option>
                                ))}
                            </select>
                        </label>
                    </section>
                )}

                {row === column && (
                    <p className="pivot-note">Pick two different dimensions and the table appears.</p>
                )}

                {pivot && row !== column && (
                    <section className="pivot-result" aria-label="Cross-tab">
                        <p className="pivot-caption">
                            <strong>{pivot.row.label}</strong> down the side, <strong>{pivot.column.label}</strong> across
                            the top, <strong>{pivot.measure.label}</strong> in the cells.
                            {' '}{pivot.records.toLocaleString()} rows behind the whole table.
                        </p>

                        {(pivot.row_cut || pivot.column_cut) && (
                            <p className="pivot-cut">
                                {[['row', pivot.row_cut, pivot.row], ['column', pivot.column_cut, pivot.column]]
                                    .filter(([, cut]) => cut)
                                    .map(([axis, cut, dimension]) => (
                                        <React.Fragment key={axis}>
                                            {axis === 'row' ? 'Rows: ' : 'Columns: '}
                                            {cut.by === 'recency'
                                                ? `the most recent ${cut.shown} ${plural(dimension.label)} of ${cut.total}. `
                                                : `the ${cut.shown} ${plural(dimension.label)} with the highest ${pivot.measure.label.toLowerCase()} of ${cut.total}. `}
                                        </React.Fragment>
                                    ))}
                                The All column and the All {plural(pivot.row.label)} row still cover every one of them, so the
                                cells no longer add up to the totals.
                            </p>
                        )}

                        <div className={loading ? 'pivot-frame pivot-frame--loading' : 'pivot-frame'}>
                            <table className="pivot-table">
                                <thead>
                                <tr>
                                    <th className="pivot-table__corner">{pivot.row.label}</th>
                                    {pivot.columns.map((label) => (
                                        <th key={label} className="text-end">{label}</th>
                                    ))}
                                    <th className="text-end pivot-table__total" title={'Every ' + pivot.row.label.toLowerCase()}>
                                        All
                                    </th>
                                </tr>
                                </thead>
                                <tbody>
                                {pivot.rows.map((label) => (
                                    <tr key={label}>
                                        <th scope="row">{label}</th>
                                        {pivot.columns.map((columnLabel) => (
                                            <td key={columnLabel} className="text-end">
                                                {cellView(pivot.cells[label] ? pivot.cells[label][columnLabel] : null)}
                                            </td>
                                        ))}
                                        <td className="text-end pivot-table__total">
                                            {cellView(pivot.row_totals[label])}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                                <tfoot>
                                <tr>
                                    <th scope="row" title={'Every ' + pivot.column.label.toLowerCase()}>
                                        All {plural(pivot.row.label)}
                                    </th>
                                    {pivot.columns.map((columnLabel) => (
                                        <td key={columnLabel} className="text-end">
                                            {cellView(pivot.column_totals[columnLabel])}
                                        </td>
                                    ))}
                                    <td className="text-end pivot-table__total">{cellView(pivot.grand_total)}</td>
                                </tr>
                                </tfoot>
                            </table>
                        </div>

                        <p className="pivot-legend">
                            A dash is a combination with no rows at all, not a zero. The number under each value is
                            how many rows that cell was averaged over.
                        </p>
                    </section>
                )}

                {loading && !pivot && <p className="pivot-note">Building the table...</p>}
                </div>
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
