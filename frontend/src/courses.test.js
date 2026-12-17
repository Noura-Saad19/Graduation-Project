import {coursesForRole, doctorCourses} from './courses';

afterEach(() => localStorage.clear());

test('reads both course list layouts and discards malformed records', () => {
    const records = [{course_name: 'Algorithms'}, null, {course_name: 42}];

    for (const data of [records, [records]]) {
        localStorage.setItem('c', JSON.stringify(data));
        expect(doctorCourses()).toEqual([{course_name: 'Algorithms'}]);
    }
});

test('returns no courses for an empty or unreadable session', () => {
    expect(doctorCourses()).toEqual([]);
    localStorage.setItem('c', '{');
    expect(doctorCourses()).toEqual([]);
});

test('a doctor keeps their own courses and the two offices take the whole college', () => {
    const own = [{course_name: 'Microprocessors-2'}, {course_name: 'Computer Networks'}];
    const every = [{course_name: 'Math'}, {course_name: 'Physics'}, {course_name: 'Statistics'}];

    expect(coursesForRole('doctor', own, every)).toEqual(own);
    expect(coursesForRole('qa', own, every)).toEqual(every);
    expect(coursesForRole('dean', own, every)).toEqual(every);

    // the college list is what a failed request leaves empty, not the doctor's
    expect(coursesForRole('qa', own, null)).toEqual([]);
    expect(coursesForRole('dean', undefined, undefined)).toEqual([]);
});
