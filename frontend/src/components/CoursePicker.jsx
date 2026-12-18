import React from 'react';
import SelectField from './SelectField';
import {useI18n} from '../i18n';

/**
 * The course a report is about.
 *
 * A report used to list the whole college as a table of links in a narrow
 * column - 175 rows for the quality office - so the reader scrolled a list
 * longer than the report it opened. It is the shared dropdown now, so it cannot
 * drift away from the other dropdowns in the system.
 */
export default function CoursePicker({courses, value, onPick, label}) {
    const {t} = useI18n();
    const list = Array.isArray(courses) ? courses : [];

    return (
        <SelectField
            inputId="course-picker-input"
            className="course-picker"
            label={label || t('hdr.courses', 'Course')}
            value={value}
            options={list.map((course) => ({value: course.course_name, label: course.course_name}))}
            onChange={onPick}
            placeholder={t('course.pick', 'Choose a course')}
            isClearable={false}
        />
    );
}
