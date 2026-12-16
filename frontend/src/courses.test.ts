import {doctorCourses} from './courses';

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
