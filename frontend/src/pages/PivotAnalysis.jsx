import React, {useEffect, useState} from 'react';
import axios from 'axios';
import API_BASE from '../api';
import Navbar from '../Navbar/Horizontal/Navbar';
import Navbar2 from '../Navbar/Vertical2/Navbar2';
import PageIntro from '../components/PageIntro';
import {useI18n} from '../i18n';
import './PivotAnalysis.css';
import SelectField from '../components/SelectField';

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
    const {t} = useI18n();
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
                if (live) setError(t('pivot.error.options', 'The analysis could not be read. Check that the API is running, then reload.'));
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
                    ? t('pivot.error.crossed', 'Those two choices cannot be crossed. Pick two different dimensions.')
                    : t('pivot.error.build', 'The cross-tab could not be built. Check that the API is running, then try again.'));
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
            return <span className="pivot-cell__empty" title={t('pivot.noRows', 'No rows for this combination')}>—</span>;
        }

        return (
            <React.Fragment>
                <span className="pivot-cell__value">{shown}</span>
                <span className="pivot-cell__count" title={t('pivot.rowsBehind', 'Rows this cell is averaged over')}>
                    {cell.records.toLocaleString()}
                </span>
            </React.Fragment>
        );
    };

    // The server sends each label in English with its key beside it, so the page
    // can say the same thing in the language it is being read in.
    // Exam types and levels are a closed vocabulary in this warehouse, so a
    // column headed "easy" can carry the Arabic for it. Any other value is data
    // - a course name, a department - and stays as it is.
    const valueLabel = (label) => t('value.' + label, label);

    const dimensionLabel = (key, fallback) => t('dim.' + key, fallback);
    const measureLabel = (key, fallback) => t('measure.' + key, fallback);

    const scoped = options && options.scoped;

    return (
        <React.Fragment>
            <Navbar/>

            <main className="page-shell pivot-page">
                <PageIntro
                    title={t('pivot.title', 'Cross-tab analysis')}
                    summary={t('pivot.summary', 'Any two dimensions of the warehouse against one measure: the same rows the reports read, arranged the way you want to read them.')}
                    columns={[
                        [t('pivot.col.rows', 'Down the side'), t('pivot.col.rows.desc', 'What the rows of the table are: a department, a course, a doctor, a term.')],
                        [t('pivot.col.columns', 'Across the top'), t('pivot.col.columns.desc', 'What the columns are. Two dimensions that read the same table are allowed, and are still one table.')],
                        [t('pivot.col.cells', 'In the cells'), t('pivot.col.cells.desc', 'The measure over the rows that fall in that row and column. The small number under each value is how many rows it was averaged over.')],
                    ]}
                    takeaway={scoped
                        ? t('pivot.take.scoped', 'Your own courses only, the same rows your reports show. A cell with a dash has no rows at all, which is not the same as a zero.')
                        : t('pivot.take.all', 'A cell with a dash has no rows at all, which is not the same as a zero. A cell built on a handful of rows is a handful of rows, however round the number looks.')}
                />

                {error && <p className="pivot-error" role="alert">{error}</p>}

                {options && (
                    <section className="pivot-controls" aria-label="What to cross">
                        <div className="pivot-control">
                            <SelectField
                                inputId="pivot-rows"
                                label={t('pivot.col.rows', 'Down the side')}
                                value={row}
                                options={options.dimensions.map((dimension) => ({
                                    value: dimension.key,
                                    label: dimensionLabel(dimension.key, dimension.label),
                                }))}
                                onChange={setRow}
                                isSearchable={false}
                            />
                        </div>

                        <div className="pivot-control">
                            <SelectField
                                inputId="pivot-columns"
                                label={t('pivot.col.columns', 'Across the top')}
                                value={column}
                                options={options.dimensions.map((dimension) => ({
                                    value: dimension.key,
                                    label: dimensionLabel(dimension.key, dimension.label),
                                }))}
                                onChange={setColumn}
                                isSearchable={false}
                            />
                        </div>

                        <div className="pivot-control">
                            <SelectField
                                inputId="pivot-measure"
                                label={t('pivot.measure', 'Measure')}
                                value={measure}
                                options={options.measures.map((item) => ({
                                    value: item.key,
                                    label: measureLabel(item.key, item.label),
                                }))}
                                onChange={setMeasure}
                                isSearchable={false}
                            />
                        </div>
                    </section>
                )}

                {row === column && (
                    <p className="pivot-note">{t('pivot.pickTwo', 'Pick two different dimensions and the table appears.')}</p>
                )}

                {pivot && row !== column && (
                    <section className="pivot-result" aria-label="Cross-tab">
                        <p className="pivot-caption">
                            <strong>{dimensionLabel(pivot.row.key, pivot.row.label)}</strong>{' '}
                            {t('pivot.caption.side', 'down the side,')}{' '}
                            <strong>{dimensionLabel(pivot.column.key, pivot.column.label)}</strong>{' '}
                            {t('pivot.caption.top', 'across the top,')}{' '}
                            <strong>{measureLabel(pivot.measure.key, pivot.measure.label)}</strong>{' '}
                            {t('pivot.caption.cells', 'in the cells.')}{' '}
                            {pivot.records.toLocaleString()} {t('pivot.caption.rows', 'rows behind the whole table.')}
                        </p>

                        {(pivot.row_cut || pivot.column_cut) && (
                            <p className="pivot-cut">
                                {[['row', pivot.row_cut, pivot.row], ['column', pivot.column_cut, pivot.column]]
                                    .filter(([, cut]) => cut)
                                    .map(([axis, cut, dimension]) => (
                                        <React.Fragment key={axis}>
                                            {axis === 'row' ? t('pivot.cut.rows', 'Rows: ') : t('pivot.cut.columns', 'Columns: ')}
                                            {cut.by === 'recency'
                                                ? t('pivot.cut.recent', 'the most recent {shown} of {total}. ', {shown: cut.shown, total: cut.total})
                                                : t('pivot.cut.measure', 'the {shown} with the highest {measure} of {total}. ', {shown: cut.shown, measure: measureLabel(pivot.measure.key, pivot.measure.label), total: cut.total})}
                                        </React.Fragment>
                                    ))}
                                {t('pivot.cut.totals', 'The All column and the All row still cover every one of them, so the cells no longer add up to the totals.')}
                            </p>
                        )}

                        <div className={loading ? 'pivot-frame pivot-frame--loading' : 'pivot-frame'}>
                            <table className={pivot.columns.length <= 4 ? 'pivot-table pivot-table--fit' : 'pivot-table'}>
                                <thead>
                                <tr>
                                    <th className="pivot-table__corner">{dimensionLabel(pivot.row.key, pivot.row.label)}</th>
                                    {pivot.columns.map((label) => (
                                        <th key={label}>{valueLabel(label)}</th>
                                    ))}
                                    <th className="pivot-table__total" title={'Every ' + pivot.row.label.toLowerCase()}>
                                        {t('pivot.all', 'All')}
                                    </th>
                                </tr>
                                </thead>
                                <tbody>
                                {pivot.rows.map((label) => (
                                    <tr key={label}>
                                        <th scope="row">{valueLabel(label)}</th>
                                        {pivot.columns.map((columnLabel) => (
                                            <td key={columnLabel}>
                                                {cellView(pivot.cells[label] ? pivot.cells[label][columnLabel] : null)}
                                            </td>
                                        ))}
                                        <td className="pivot-table__total">
                                            {cellView(pivot.row_totals[label])}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                                <tfoot>
                                <tr>
                                    <th scope="row" title={'Every ' + pivot.column.label.toLowerCase()}>
                                        {t('pivot.all', 'All')} {dimensionLabel(pivot.row.key, plural(pivot.row.label))}
                                    </th>
                                    {pivot.columns.map((columnLabel) => (
                                        <td key={columnLabel}>
                                            {cellView(pivot.column_totals[columnLabel])}
                                        </td>
                                    ))}
                                    <td className="pivot-table__total">{cellView(pivot.grand_total)}</td>
                                </tr>
                                </tfoot>
                            </table>
                        </div>

                        <p className="pivot-legend">
                            {t('pivot.legend', 'A dash is a combination with no rows at all, not a zero. The number under each value is how many rows that cell was averaged over.')}
                        </p>
                    </section>
                )}

                {loading && !pivot && <p className="pivot-note">{t('pivot.building', 'Building the table...')}</p>}
            </main>

            <Navbar2/>
        </React.Fragment>
    );
}
