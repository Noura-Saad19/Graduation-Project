// Report shapes are named after the payloads used by these pages. Some SQL
// drivers encode numeric columns as strings rather than JSON numbers.
export type ReportNumber = number | string | null;
export type ReportPage = {total: number; page: number; last_page: number};
export type ReportPageState = {total: number; page: number; lastPage: number; perPage: number; loading: boolean};
export type NoProps = Record<string, never>;
export type YearProp = {year: number};

export type PerformanceRow = {
    course_name: string;
    student_performance: ReportNumber;
    ta_performance: ReportNumber;
    dr_performance: ReportNumber;
};
export type AverageYearRow = {dr_score: ReportNumber; ta_score: ReportNumber};
export type FailedStudentRow = {full_name: string; course_name: string; final_grade: ReportNumber; credit_hours: ReportNumber; year: ReportNumber};
export type DeanRow = {doctor_name: string; course_name: string; year: ReportNumber; AverageOfGrades: ReportNumber};
export type FailureTotalRow = {course_name: string; NoStudentsFailed: ReportNumber};
export type CourseScoreRow = {doctor_name: string; StudentScore: ReportNumber; TAScore: ReportNumber; DRScore: ReportNumber};
export type TeachingAssistantScoreRow = {ta_name: string; StudentsPerformance: ReportNumber; TaFeedback: ReportNumber};
export type AttendanceRow = {StudentsPerformance: ReportNumber; attendance_percentage: ReportNumber};
export type DepartmentScoreRow = {StudentsPerformance: ReportNumber; department_name: string | null; department_code: ReportNumber};
export type ExamTypeRow = {exam_type: string; avgFinalWork: ReportNumber; avgFinalMark: ReportNumber};
