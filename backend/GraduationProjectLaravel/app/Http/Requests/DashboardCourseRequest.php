<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * What a dashboard chart has to carry: the course it is about, by name.
 *
 * The four ...ForCourse charts read the field as 'course1' - the name the
 * front end sends and the controllers already read - so it is the name checked
 * here. A request without it used to reach the lookup as null and come back as
 * "this course is not one of yours", which said the wrong thing.
 */
class DashboardCourseRequest extends FormRequest
{
    public function authorize()
    {
        return true;
    }

    public function rules()
    {
        return [
            'course1' => ['required', 'string', 'max:255'],
        ];
    }

    public function messages()
    {
        return [
            'course1.required' => 'Name the course this chart is for.',
            'course1.string' => 'A course name is text.',
            'course1.max' => 'That course name is longer than any course the college has.',
        ];
    }
}
