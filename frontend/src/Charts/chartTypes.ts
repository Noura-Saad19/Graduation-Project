import type {ReportNumber} from '../reportTypes';

export type ChartStatus = {error: boolean; loading: boolean};
export type PlottedPoint = {name: string; uv: number};
export type AreaChartState = ChartStatus & {data: PlottedPoint[]};
export type MetricsPayload<Group extends string, Field extends string = Group> = Record<Group, Record<Field, ReportNumber>[]>;
export type MetricValue = number | [];
