// The three things a chart can be besides a chart.
//
// Each of them used to be silence: an empty frame while the request was in
// flight, an empty frame when the request failed, and an empty frame when there
// was nothing to draw. They are the same picture, and none of them tells the
// reader which it is.
import React from 'react';
import {translate as tr} from '../i18n';

export function ChartLoading() {
    return <p className="chart-state" role="status">{tr('common.loading', 'Loading…')}</p>;
}

export function ChartFailed() {
    return (
        <p className="chart-state chart-state--failed" role="alert">
            {tr('chart.failed', 'This chart could not be loaded. The request to the server failed.')}
        </p>
    );
}
