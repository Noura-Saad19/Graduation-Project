// The exam-type rows, as the pages read them.
//
// The server sends a count and a mark per exam type: `students` and
// `avgFinalMark`. The count used to arrive as `avgFinalWork`, and one chart
// plotted it on an axis labelled "average final mark out of 100", so 521
// students were drawn as if they were a score. This keeps the two apart in one
// place, with the count named for what it is.
export function examTypeRows(chart) {
    if (!Array.isArray(chart)) {
        return [];
    }

    return chart.map(row => ({
        examType: String(row.exam_type ?? ''),
        students: Number(row.students ?? 0),
        average: Number(row.avgFinalMark ?? 0),
    }));
}
