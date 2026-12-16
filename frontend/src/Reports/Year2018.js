import React, {Component} from "react";
import YearReport from "./YearReport";

// The 2018 page of the performance report. Every year is the same component with a
// different year; see YearReport.
export default class Year2018 extends Component {
    render() {
        return <YearReport year={2018}/>;
    }
}
