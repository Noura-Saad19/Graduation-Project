// The years the reports cover, in one place.
//
// The API keeps the same range in App\Http\Controllers\Report\Reports
// (FIRST_YEAR, LAST_YEAR) and answers 404 for a year outside it, so a year the
// data starts or stops covering is changed in both places. Everything that
// lists a year - the report cards, the routes, the two report pages - reads it
// from here instead of repeating 2017 and 2022.
export const FIRST_REPORT_YEAR = 2017;

export const LAST_REPORT_YEAR = 2022;

export const REPORT_YEARS: number[] = [];

for (let year = FIRST_REPORT_YEAR; year <= LAST_REPORT_YEAR; year++) {
    REPORT_YEARS.push(year);
}

// A year is only worth asking the API for when it is one of these.
export function isReportYear(year: unknown) {
    return REPORT_YEARS.indexOf(Number(year)) !== -1;
}

export default REPORT_YEARS;
