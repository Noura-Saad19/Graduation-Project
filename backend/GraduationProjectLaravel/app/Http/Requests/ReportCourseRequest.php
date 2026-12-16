<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * What a report has to carry: the course it is about, by name.
 *
 * The reports read 'course' and look it up in the courses table. A request
 * without it used to reach the lookup as null and come back as "this course is
 * not one of yours", which said the wrong thing.
 */
class ReportCourseRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'course' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages()
    {
        return [
            'course.required' => 'Name the course this report is for.',
            'course.string' => 'A course name is text.',
            'course.max' => 'That course name is longer than any course the college has.',
        ];
    }
}
