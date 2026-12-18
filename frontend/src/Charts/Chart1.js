import API_BASE from '../api';
import React, {useEffect, useState} from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";
import { ChartLoading, ChartFailed } from './ChartStates';
import ChartFrame from '../components/ChartFrame';
import {useI18n} from '../i18n';
import './Chart1.css';

const round4 = (value) => Number(value).toFixed(4);

/**
 * Average GPA by year, as a filled area on the full 0-4 scale.
 *
 * The plot is the whole scale on purpose: a GPA is read against 4, and an axis
 * cut down to the range of the data makes a tenth of a point look like a
 * collapse. What carries the trend is the line above the plot - the first and
 * last year, the change across them, and the change on the year before at every
 * point - so the reader gets the movement without the axis lying about it.
 */
// Below this width the seven value-and-change labels collide, so the trend box
// above the plot carries the numbers instead.
function useNarrow(query = '(max-width: 640px)') {
    const [narrow, setNarrow] = useState(() => (
        typeof window !== 'undefined' && window.matchMedia
            ? window.matchMedia(query).matches
            : false
    ));

    useEffect(() => {
        if (typeof window === 'undefined' || !window.matchMedia) {
            return undefined;
        }

        const list = window.matchMedia(query);
        const update = (event) => setNarrow(event.matches);
        setNarrow(list.matches);

        if (list.addEventListener) {
            list.addEventListener('change', update);
            return () => list.removeEventListener('change', update);
        }

        list.addListener(update);
        return () => list.removeListener(update);
    }, [query]);

    return narrow;
}

export default function Chart1() {
    const {t, lang} = useI18n();
    const narrow = useNarrow();
    const [state, setState] = useState({error: false, data: [], loading: true});

    useEffect(() => {
        let cancelled = false;

        axios.get(`${API_BASE}/api/Dashboard/averageGPA`).then((res) => {
            if (cancelled) {
                return;
            }

            const rows = (res.data && res.data.chart1) || [];
            const data = rows
                .map((row) => ({
                    name: String(row.StudentYears),
                    uv: Number(row.StudentGPAs),
                }))
                .sort((a, b) => a.name.localeCompare(b.name));

            setState({data, loading: false, error: false});
        }).catch(() => {
            if (!cancelled) {
                setState({error: true, loading: false, data: []});
            }
        });

        return () => {
            cancelled = true;
        };
    }, []);

    if (state.loading) {
        return <ChartLoading />;
    }

    if (state.error) {
        return <ChartFailed />;
    }

    const data = state.data.map((point, index) => ({
        ...point,
        change: index === 0 ? null : point.uv - state.data[index - 1].uv,
    }));

    const values = state.data.map((point) => point.uv);
    const lowest = Math.min(...values);
    const highest = Math.max(...values);
    const first = state.data[0];
    const last = state.data[state.data.length - 1];
    const total = last && first ? last.uv - first.uv : 0;
    const spread = highest - lowest;

    const changeText = (value) => {
        if (value === null || value === undefined) {
            return '';
        }

        const sign = value > 0 ? '+' : value < 0 ? '−' : '±';

        return `${sign}${round4(Math.abs(value))}`;
    };

    const PointLabel = (props) => {
        const {x, y, index} = props;
        const point = data[index];

        if (!point) {
            return null;
        }

        return (
            <g>
                <text x={x} y={y - 12} textAnchor="middle" fontSize={11} fill="#3d4258">
                    {round4(point.uv)}
                </text>
                {point.change !== null && (
                    <text x={x} y={y + 20} textAnchor="middle" fontSize={10} fill="#6d7288">
                        {changeText(point.change)}
                    </text>
                )}
            </g>
        );
    };

    const TrendTooltip = ({active, payload, label}) => {
        if (!active || !payload || !payload.length) {
            return null;
        }

        const point = payload[0].payload;

        return (
            <div className="chart-tooltip" dir="auto">
                <p className="chart-tooltip__title">{label}</p>
                <p className="chart-tooltip__row">
                    <span>{t('charts.gpa.average', 'Average GPA')}</span>
                    <strong>{round4(point.uv)}</strong>
                </p>
                {point.change !== null && (
                    <p className="chart-tooltip__row">
                        <span>{t('charts.gpa.change', 'Change on the year before')}</span>
                        <strong>{changeText(point.change)}</strong>
                    </p>
                )}
            </div>
        );
    };

    return (
        <div className="chart1" key={lang}>
            <ChartFrame
                k="charts.gpa"
                title="Average GPA by year"
                description="The average grade point average of the students in each academic year, across the whole faculty."
                unit="Vertical axis: average GPA on the 0 to 4 scale. Horizontal axis: academic year."
                footnote="Each point carries its average and the change on the year before it. The area is filled to the axis so the shape of the run is read at a glance, and the axis always runs the full 0 to 4 so two years are never drawn further apart than they are."
            >
                <p className="chart-trend" dir="auto">
                    {first && last && (
                        <>
                            <span className="chart-trend__label">{t('charts.gpa.trend', 'Across the years')}</span>
                            <span className="chart-trend__value">
                                {first.name} → {last.name}: {round4(first.uv)} → {round4(last.uv)}
                                {' '}({changeText(total)})
                            </span>
                            <span className="chart-trend__note">
                                {t('charts.gpa.spread', 'Every year is within {spread} of every other.', {spread: round4(spread)})}
                            </span>
                        </>
                    )}
                </p>

                <ResponsiveContainer width="100%" height={340}>
                    <AreaChart
                        data={data}
                        margin={{top: 26, right: 36, left: 12, bottom: 26}}
                    >
                        <defs>
                            <linearGradient id="gpaArea" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#5C66D0" stopOpacity={0.38}/>
                                <stop offset="100%" stopColor="#5C66D0" stopOpacity={0.03}/>
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                            dataKey="name"
                            label={{value: t('charts.gpa.xAxis', 'Academic year'), position: 'insideBottom', offset: -14}}
                        />
                        <YAxis
                            domain={[0, 4]}
                            ticks={[0, 1, 2, 3, 4]}
                            width={64}
                            label={{
                                value: t('charts.gpa.yAxis', 'Average GPA (0-4)'),
                                angle: -90,
                                position: 'insideLeft',
                                offset: 12,
                            }}
                        />
                        <Tooltip content={<TrendTooltip/>} />
                        <Area
                            type="monotone"
                            dataKey="uv"
                            stroke="#5C66D0"
                            strokeWidth={2}
                            fill="url(#gpaArea)"
                            dot={{r: 4}}
                            activeDot={{r: 5}}
                            isAnimationActive={false}
                            label={narrow ? false : <PointLabel/>}
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </ChartFrame>
        </div>
    );
}
