import React, {Component} from "react";
import YearReport from "./YearReport";

// The 2017 page of the performance report. Every year is the same component with a
// different year; see YearReport.
export default class Year2017 extends Component {
    render() {
        return <YearReport year={2017}/>;
    }
}
