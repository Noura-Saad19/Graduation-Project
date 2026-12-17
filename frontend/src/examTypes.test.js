import {examTypeRows} from './examTypes';

test('the count stays a count and the mark stays a mark', () => {
    // The shape the server sends for Math-6: 521 results, a final mark of 62.2.
    const rows = examTypeRows([{exam_type: 'essay', students: 521, avgFinalMark: 62.2}]);

    expect(rows).toEqual([{examType: 'essay', students: 521, average: 62.2}]);
    expect(rows[0].students).toBe(521);
    expect(rows[0].average).toBeLessThanOrEqual(100);
});

test('a response that is not a list is no rows rather than a crash', () => {
    expect(examTypeRows(null)).toEqual([]);
    expect(examTypeRows(undefined)).toEqual([]);
});
