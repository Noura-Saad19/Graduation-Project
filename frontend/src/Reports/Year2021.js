import React, {Component} from "react";
import YearReport from "./YearReport";

// The 2021 page of the performance report. Every year is the same component with a
// different year; see YearReport.
export default class Year2021 extends Component {
    render() {
        return <YearReport year={2021}/>;
    }
}
