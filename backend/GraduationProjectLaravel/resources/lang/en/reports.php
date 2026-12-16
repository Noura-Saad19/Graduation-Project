<?php

// The words a report carries when it leaves the application as a file. The
// column keys are the ones the API answers with, so a file and the page it came
// from name the same column the same way.
return [
    'printed' => 'printed',
    'rows' => 'rows',
    'no_rows' => 'This report has no rows.',
    'first_rows' => 'the first :shown rows; the CSV and the workbook hold all :total',

    'title' => [
        'qa' => 'Students under the pass mark',
        'dean' => 'Every doctor, every course',
        'year' => 'Performance in :year',
        'failed-students' => 'Students under the pass mark in :year',
        'average-year' => 'Average scores in :year',
    ],

    'column' => [
        'full_name' => 'Student',
        'course_name' => 'Course',
        'final_grade' => 'Mark',
        'credit_hours' => 'Credit hours',
        'year' => 'Year',
        'doctor_name' => 'Doctor',
        'average_grade' => 'Average mark',
        'student_performance' => 'Student performance',
        'ta_performance' => 'Teaching assistant',
        'dr_performance' => 'Doctor',
        'dr_score' => 'Doctor score',
        'ta_score' => 'Teaching assistant score',
    ],
];
