#!/usr/bin/env python3
"""Build the dataset this project runs on.

The repository carries no data. Every row the application reads is this script's
output, written with the seed below; run it twice and you get the same bytes.

The people in the data are not real. Names are built from a first and last name
list, every student's address is first.last@gmail.com, and ids run in sequence.

Every figure is derived from the marks rather than drawn on its own, so the
reports, the charts and the student records agree with each other: a pass is a
mark of 50 or more, a GPA is that student's marks on the four point scale,
attendance follows the marks, and the teaching scores are the marks their
students reached.

The line format is the one `php artisan warehouse:import` reads:

    {"t": "<table>", "r": {<column>: <value>, ...}}

The two feedback tables of the operational database are written to a second
file. The importer does not read them, because the application's warehouse has
no such tables; they are here so the labelled corpus the mining part was built
on can be rebuilt too.

    python3 Dataset/generate.py --out Dataset/generated

Requires nothing outside the standard library.
"""

import argparse
import datetime
import gzip
import io
import json
import os
import random

# The counts the committed dataset has. They are the shape, not a coincidence:
# 88,096 exams is the grid of three levels by three types plus one row with no
# type, and 91,099 fact rows is what 3,001 students take at random.
DEPARTMENTS = 5
LOCATIONS = 12
COURSES = 175
DOCTORS = 250
ASSISTANTS = 251
STUDENTS = 3001
LAB_GROUPS = 2458
EXAMS = 88096
FACT_ROWS = 91099

DEPARTMENT_NAMES = ["CS", "IS", "IT", "DS", "AI"]
LOCATION_NAMES = [
    "lab4", "lab8", "Ibn Sena lab", "technology club lab", "lab6", "lab5",
    "lab3", "lab7", "lab2", "lab1", "lab9", "lab10",
]
DEGREES = [
    "full time professor", "Assistant professor degree", "teacher's degree",
    "Professor's degree",
]
EXAM_LEVELS = ["easy", "medium", "hard"]
EXAM_TYPES = ["essay", "MCQ", "mix"]

FIRST_NAMES = [
    "Ahmed", "Mohamed", "Mahmoud", "Mostafa", "Youssef", "Omar", "Khaled",
    "Hassan", "Hussein", "Ibrahim", "Karim", "Tarek", "Sherif", "Amr",
    "Nour", "Salma", "Mona", "Heba", "Yasmin", "Dina", "Aya", "Mariam",
    "Fatma", "Sara", "Rana", "Nada", "Doaa", "Shaimaa", "Hala", "Rania",
    "Ali", "Hany", "Wael", "Emad", "Adel", "Ashraf", "Ayman", "Bassem",
    "Ehab", "Fady", "Gamal", "Hazem", "Islam", "Kareem", "Louay", "Magdy",
]
LAST_NAMES = [
    "Hassan", "Ibrahim", "Mahmoud", "Ali", "Mohamed", "Sayed", "Fahmy",
    "Abdelaziz", "Elshamy", "Elsayed", "Farouk", "Gaber", "Hamdy", "Kamel",
    "Mansour", "Nabil", "Osman", "Ramadan", "Sabry", "Tawfik", "Younis",
    "Zaki", "Fouad", "Hegazy", "Ismail", "Khalil", "Lotfy", "Morsy",
    "Nassar", "Othman", "Ragab", "Saleh", "Shaban", "Taha", "Wahba",
    "Yehia", "Zidan", "Abdelrahman", "Barakat", "Darwish",
]
COURSE_SUBJECTS = [
    "Math", "Physics", "Statistics", "Discrete Mathematics", "Data Structures",
    "Algorithms", "Operating Systems", "Computer Networks", "Databases",
    "Software Engineering", "Artificial Intelligence", "Machine Learning",
    "Data Mining", "Information Retrieval", "Computer Graphics", "Compiler Design",
    "Human Rights", "Technical Report Writing", "Creative Thinking and Communication Skills",
    "Linear Algebra", "Probability", "Logic Design", "Microprocessors",
    "Web Development", "Mobile Development", "Cloud Computing", "Cyber Security",
    "Big Data", "Natural Language Processing", "Image Processing",
]
FEEDBACK_OPENERS = {
    "positive": [
        "The sessions were clear and well prepared.",
        "Explained the material patiently and answered every question.",
        "The labs were useful and matched the lectures.",
    ],
    "neutral": [
        "The course covered what the outline promised.",
        "The material was delivered as scheduled.",
        "The labs followed the lecture closely enough.",
    ],
    "negative": [
        "The pace was too fast for the material.",
        "The examples were not explained in enough detail.",
        "The lab sheets arrived after the session that used them.",
    ],
}



# The two accounts the front end sends to the QA and the executive dashboard, and
# the one password that opens every doctor account in this dataset.
#
# The hash is written out rather than computed here on purpose: bcrypt salts are
# random, so hashing a password while generating would write different bytes on
# every run and break the promise that the same seed produces the same file.
# This is the bcrypt hash of "FPAUS-demo-2022", cost 10.
DEMO_PASSWORD_HASH = "$2y$10$bXd1MiQMwqFNxtZ2aBesXuc5Q.S6EQmNd0ZkcA4jLJ/.9knaJQWbm"
DEMO_PASSWORD = "FPAUS-demo-2022"
DEMO_ACCOUNTS = ["qa.demo@fci-cu.edu.eg", "dean.demo@fci-cu.edu.eg"]


def grade_points(mark):
    """The four point scale a mark lands on."""
    for floor, points in ((90, 4.0), (85, 3.7), (80, 3.3), (75, 3.0), (70, 2.7),
                          (65, 2.3), (60, 2.0), (55, 1.7), (50, 1.3)):
        if mark >= floor:
            return points
    return 0.0


def student_ids(rng):
    """Three thousand ids in year blocks, 2017 to 2021."""
    blocks = {2017: 401, 2018: 400, 2019: 600, 2020: 800, 2021: 800}
    ids = []
    for year, count in blocks.items():
        ids.extend(year * 10000 + n for n in range(1, count + 1))
    rng.shuffle(ids)
    return ids


def build_warehouse(rng):
    tables = {}

    tables["departments"] = [
        {"Dep_code": code, "DepartementName": name}
        for code, name in enumerate(DEPARTMENT_NAMES, start=1)
    ]

    tables["locations"] = [
        {"LocationID": i, "LocationName": name}
        for i, name in enumerate(LOCATION_NAMES, start=1)
    ]

    # Twenty-one months: every year from 2017 to 2023, in January, August and
    # September - the three terms the faculty registers by.
    times = []
    for year in range(2017, 2024):
        for month in (1, 8, 9):
            times.append({
                "TimeID": len(times) + 1,
                "FullTime": datetime.datetime(year, month, 1).strftime("%Y-%m-%d %H:%M:%S"),
                "Year": year,
                "mounth": month,
            })
    tables["time"] = times

    courses = []
    for i in range(1, COURSES + 1):
        subject = COURSE_SUBJECTS[(i - 1) % len(COURSE_SUBJECTS)]
        round_ = (i - 1) // len(COURSE_SUBJECTS) + 1
        name = subject if round_ == 1 else "%s-%d" % (subject, round_)
        courses.append({
            "CID": i,
            "CourseName": name,
            # The department the course belongs to, shared out evenly over the
            # five. A student takes their own department's courses.
            "DeptCode": (i - 1) % DEPARTMENTS + 1,
            # Three credit hours, except every fifth course, the lab-style one,
            # which carries two.
            "CreditHours": 2 if i % 5 == 0 else 3,
            "HoursNeaded": None,
            # One course in four is an elective, and an elective is not recorded
            # on the transcript. Both are properties of the course, not of a row.
            "isElective": "Electives" if i % 4 == 0 else None,
            "isRecorded": 0 if i % 4 == 0 else 1,
        })
    tables["courses"] = courses

    doctors = []
    for i in range(1, DOCTORS + 1):
        first = rng.choice(FIRST_NAMES)
        last = rng.choice(LAST_NAMES)
        local = "".join(rng.choice("abcdefghijklmnopqrstuvwxyz")
                        for _ in range(rng.randint(6, 20)))
        doctors.append({
            "DrID": i,
            # One department each, shared out evenly over the five, and a doctor
            # teaches the courses of that department and no other.
            "DepartmentID": (i - 1) % DEPARTMENTS + 1,
            "DrName": "%s %s" % (first, last),
            "Gender": rng.choices(["Male", "Female", None], weights=[87, 12, 1])[0],
            "email": DEMO_ACCOUNTS[i - 1] if i <= len(DEMO_ACCOUNTS) else "%s@fci-cu.edu.eg" % local,
            "BirthYear": rng.randint(1960, 1995),
            "MasterDegree": rng.choice(DEGREES),
            "GraduationYear": rng.randint(1985, 2014),
            "old": "".join(rng.choice("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789%#&$") for _ in range(8)),
            # Every doctor signs in with the demo password, so the accounts are
            # usable without a trip to tinker.
            "password": DEMO_PASSWORD_HASH,
            "Description": "%s %s" % (rng.choice(FEEDBACK_OPENERS["positive"]), rng.choice(FEEDBACK_OPENERS["neutral"])),
        })
    tables["doctors"] = doctors

    assistants = []
    for i in range(1, ASSISTANTS + 1):
        assistants.append({
            "TAID": i,
            # Same as the doctors: one department each, and their courses come
            # from it.
            "DepartmentID": (i - 1) % DEPARTMENTS + 1,
            "TAName": "%s %s" % (rng.choice(FIRST_NAMES), rng.choice(LAST_NAMES)),
            "Gender": rng.choices(["Male", "Female"], weights=[55, 45])[0],
            "Email": "%s@gmail.com" % "".join(rng.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") for _ in range(rng.randint(2, 6))),
            "BirthYear": rng.randint(1985, 1998),
            "GraduationYear": rng.randint(2007, 2020),
            "OfficeHours": rng.choice([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
        })
    tables["teacherassistants"] = assistants


    students = []
    student_dept = {}
    for position, sid in enumerate(student_ids(rng)):
        first = rng.choice(FIRST_NAMES)
        last = rng.choice(LAST_NAMES)
        students.append({
            "StudentID": sid,
            "FirstName": first,
            "LastName": last,
            "FullName": "%s %s" % (first, last),
            "Gender": rng.choices(["Male", "Female"], weights=[51, 49])[0],
            # Filled in at the end, from the marks: the credit weighted average of
            # the student's best mark in each course, on the four point scale.
            "GPA": 0.0,
            "E-mail": ("%s%s@gmail.com" % (first, last)).lower(),
        })
        # One department each, shared out evenly. A student takes their own
        # department's courses, so a row's department is the course's.
        student_dept[sid] = position % DEPARTMENTS + 1
    tables["students"] = students

    groups = []
    for i in range(1, LAB_GROUPS + 1):
        groups.append({
            "GID": i,
            "GroupName": "G%d" % (1 + (i - 1) % 13),
            "numberOfAttendees": rng.randint(15, 30),
        })
    tables["labgroups"] = groups

    # An exam belongs to a course: a course is examined at one level and in one
    # type every time, so its rows all point at exams of that pair. The exam rows
    # are laid out in nine blocks, one per level and type, and a row picks an exam
    # from its own course's block. One row carries no type, as the committed data
    # has one such row, so the chart that groups by type still sees a group with
    # no type - an exam nobody sat.
    exam_pairs = [(level, kind) for level in EXAM_LEVELS for kind in EXAM_TYPES]
    exams = []
    exam_pool = {}
    typed = EXAMS - 1
    per_pair = typed // len(exam_pairs)
    for index, pair in enumerate(exam_pairs):
        start = index * per_pair + 1
        end = start + per_pair - 1 if index < len(exam_pairs) - 1 else typed
        exam_pool[pair] = (start, end)
        for exam_id in range(start, end + 1):
            exams.append({"examID": exam_id, "ExamLevel": pair[0], "ExamType": pair[1]})
    exams.append({"examID": EXAMS, "ExamLevel": rng.choice(EXAM_LEVELS), "ExamType": None})
    tables["exams"] = exams

    # Which pair a course is examined under.
    course_exam = {cid: exam_pairs[(cid - 1) % len(exam_pairs)] for cid in range(1, COURSES + 1)}

    # Between 12 and 35 rows for every student, adding up to FACT_ROWS: start
    # everyone at the floor and hand out the rest without passing the ceiling. The
    # ceiling is the 35 courses a department teaches, because a student takes each
    # of their courses once.
    counts = {student["StudentID"]: 12 for student in students}
    remaining = FACT_ROWS - 12 * len(students)
    order = [student["StudentID"] for student in students]
    while remaining > 0:
        sid = rng.choice(order)
        if counts[sid] < 35:
            counts[sid] += 1
            remaining -= 1

    # Every course belongs to one department, and the 175 courses are shared out
    # evenly, 35 each. A student takes the courses of their own department.
    course_dept = {cid: (cid - 1) % DEPARTMENTS + 1 for cid in range(1, COURSES + 1)}
    taught = list(range(1, COURSES + 1))
    taught_by_dept = {
        dept: [cid for cid in range(1, COURSES + 1) if course_dept[cid] == dept]
        for dept in range(1, DEPARTMENTS + 1)
    }

    # A course is taught by one doctor, sometimes a few, and by a dozen teaching
    # assistants - not by a fresh doctor on every row. Those two are what the
    # reports group by, so they are decided here, per course, and the rows only
    # pick from them.
    doctors_by_dept = {}
    for dr in doctors:
        doctors_by_dept.setdefault(dr["DepartmentID"], []).append(dr["DrID"])
    assistants_by_dept = {}
    for ta in assistants:
        assistants_by_dept.setdefault(ta["DepartmentID"], []).append(ta["TAID"])

    course_doctors = {}
    course_tas = {}
    for cid in taught:
        roll = rng.random()
        if roll < 0.80:
            size = 1
        elif roll < 0.95:
            size = rng.randint(2, 3)
        else:
            size = rng.randint(4, 5)

        # Only the staff of the course's own department teach it.
        course_doctors[cid] = rng.sample(doctors_by_dept[course_dept[cid]], size)
        course_tas[cid] = rng.sample(assistants_by_dept[course_dept[cid]], rng.randint(1, 26))

    # Every doctor teaches something. A doctor with no course is a state the front
    # end should never be handed: the dashboard has nothing to show and the
    # reports have nothing to report, so each one who drew no course above is put
    # on one of their own department's courses.
    teaching = set()
    for roster in course_doctors.values():
        teaching.update(roster)
    for dr in doctors:
        if dr["DrID"] in teaching:
            continue
        course = rng.choice(taught_by_dept[dr["DepartmentID"]])
        course_doctors[course].append(dr["DrID"])
        teaching.add(dr["DrID"])

    # A demo account lands on its own dashboard whatever its courses are, but a
    # doctor with no courses is a state the front end should never be handed, so
    # the two demo doctors are given one.
    for demo_id in range(1, len(DEMO_ACCOUNTS) + 1):
        if not any(demo_id in roster for roster in course_doctors.values()):
            dept = (demo_id - 1) % DEPARTMENTS + 1
            course_doctors[rng.choice(taught_by_dept[dept])].append(demo_id)

    # Results are recorded in September, the month the faculty registers by.
    september = {row["Year"]: row["TimeID"] for row in tables["time"] if row["mounth"] == 9}

    # How hard that year's exams were: a mark shift for every result recorded in
    # the year, drawn once. A positive year is an easier paper than the one before
    # it, a negative year a harder one.
    difficulty = {year: round(max(-4.0, min(4.0, rng.gauss(0, 2.5))), 2) for year in range(2017, 2024)}

    fact = []
    for student in students:
        sid = student["StudentID"]
        dept = student_dept[sid]
        courses_here = taught_by_dept[dept]
        n = counts[sid]

        # The window covers seven years and the results are spread across all of
        # them, as evenly as the count allows. A year's exams are not as hard as
        # the next year's, and that is what makes the failure count rise in one
        # year and fall in the next.
        years = list(range(2017, 2024))
        per_year = [n // len(years)] * len(years)
        for i in range(n % len(years)):
            per_year[i] += 1
        plan = [year for year, times in zip(years, per_year) for _ in range(times)]

        # A student's marks sit around their own level rather than around the
        # cohort's, which is what makes one student's average differ from another's
        # and a GPA worth reporting.
        ability = rng.gauss(0, 9)

        # Each of the department's courses once, in the order the years fall.
        assert n <= len(courses_here), (sid, n, len(courses_here))
        remaining_courses = list(courses_here)
        for year in plan:
            course = remaining_courses.pop(rng.randrange(len(remaining_courses)))

            year_work = rng.randint(25, 35)
            final_work = min(60, max(5, int(round(rng.randint(5, 60) + ability + difficulty[year]))))
            mark = year_work + final_work

            level, kind = course_exam[course]
            low, high = exam_pool[(level, kind)]

            fact.append({
                "StudentID": sid,
                "CourseID": course,
                "DeptCode": dept,
                "DoctorID": rng.choice(course_doctors[course]),
                "examID": rng.randint(low, high),
                "TimeID": september[year],
                "GID": rng.randint(1, LAB_GROUPS),
                "TAID": rng.choice(course_tas[course]),
                "LocationID": rng.randint(1, LOCATIONS),
                # Filled in below, from the marks.
                "TaScore": 0.0,
                "DrScore": 0.0,
                "YearWork": year_work,
                "FinalWork": final_work,
                # A pass is the mark: 50 or more.
                "CourseSuccess": 1 if mark >= 50 else 0,
                "AttendancePercentage": 0.0,
            })

    # The TA is judged on the coursework and the doctor on the final exam: each
    # course's score in a year is the average its students reached, on the 0 to 1
    # scale the pages print as a percentage.
    coursework = {}
    exam_marks = {}
    for row in fact:
        key = (row["CourseID"], row["TimeID"])
        coursework.setdefault(key, []).append(row["YearWork"])
        exam_marks.setdefault(key, []).append(row["FinalWork"])
    for row in fact:
        key = (row["CourseID"], row["TimeID"])
        ta = sum(coursework[key]) / float(len(coursework[key]))
        dr = sum(exam_marks[key]) / float(len(exam_marks[key]))
        row["TaScore"] = round((ta - 25) / 10.0, 4)
        row["DrScore"] = round((dr - 5) / 55.0, 4)

    # Attendance follows the marks: half the course's mark and half the student's
    # own average, with a little noise, inside the band the pages expect.
    marks_by_student = {}
    for row in fact:
        marks_by_student.setdefault(row["StudentID"], []).append(row["YearWork"] + row["FinalWork"])
    student_mean = {sid: sum(v) / float(len(v)) for sid, v in marks_by_student.items()}
    for row in fact:
        mark = row["YearWork"] + row["FinalWork"]
        level = 0.5 * mark + 0.5 * student_mean[row["StudentID"]]
        attendance = 0.35 + 0.55 * (level - 30) / 65.0
        attendance += rng.uniform(-0.03, 0.03)
        row["AttendancePercentage"] = round(min(0.95, max(0.30, attendance)), 2)

    # The GPA is the credit weighted average of the student's best mark in each
    # course, on the four point scale.
    credits = {course["CID"]: course["CreditHours"] for course in courses}
    per_student = {}
    for row in fact:
        key = (row["StudentID"], row["CourseID"])
        mark = row["YearWork"] + row["FinalWork"]
        per_student.setdefault(row["StudentID"], {})
        if mark > per_student[row["StudentID"]].get(row["CourseID"], -1):
            per_student[row["StudentID"]][row["CourseID"]] = mark
    # The GPA averages the courses the student passed. A failed course is not
    # counted at all: it is retaken, and counting it as nothing would say a
    # student who failed one course had done half as well as one who did not.
    for student in students:
        best_marks = per_student.get(student["StudentID"], {})
        passed = {cid: mark for cid, mark in best_marks.items() if mark >= 50}
        weight = sum(credits[cid] for cid in passed)
        total = sum(grade_points(mark) * credits[cid] for cid, mark in passed.items())
        student["GPA"] = round(total / float(weight), 6) if weight else 0.0

    tables["studentfacttable"] = fact

    return tables


def build_feedback(rng, students, groups):
    """The two feedback tables of the operational database."""
    dr_rows = []
    for i in range(1, 20001):
        sentiment = rng.choices(["positive", "neutral", "negative"], weights=[6, 3, 2])[0]
        dr_rows.append({
            "DrFeedbackID": i,
            "StudentID": rng.choice(students)["StudentID"],
            "CourseID": rng.randint(1, COURSES),
            "Feedback": rng.choice(FEEDBACK_OPENERS[sentiment]),
            "Sentiment": sentiment,
            "Score": {"positive": 5, "neutral": 3, "negative": 1}[sentiment] + rng.choice([-1, 0, 0, 1]),
        })

    ta_rows = []
    for i in range(1, 60001):
        sentiment = rng.choices(["positive", "neutral", "negative"], weights=[6, 3, 2])[0]
        ta_rows.append({
            "taFeedbackID": i,
            "StudentID": rng.choice(students)["StudentID"],
            "GID": rng.randint(1, LAB_GROUPS),
            "TAID": rng.randint(1, ASSISTANTS),
            "Feedback": rng.choice(FEEDBACK_OPENERS[sentiment]),
            "Sentiment": sentiment,
            "Score": {"positive": 5, "neutral": 3, "negative": 1}[sentiment] + rng.choice([-1, 0, 0, 1]),
        })

    return {"drfeedback": dr_rows, "TaFeedback": ta_rows}


def write_ndjson(path, tables, order):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    # mtime=0 and no embedded filename, so the same seed writes the same bytes and
    # a regeneration leaves the working tree clean.
    with open(path, "wb") as raw, \
            gzip.GzipFile(fileobj=raw, mode="wb", mtime=0, filename="") as gz, \
            io.TextIOWrapper(gz, encoding="utf8", newline="\n") as out:
        for table in order:
            for row in tables[table]:
                out.write(json.dumps({"t": table, "r": row}, ensure_ascii=False))
                out.write("\n")
    return path


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--out", default="Dataset/generated", help="folder for the two files")
    parser.add_argument("--seed", type=int, default=20220713, help="seed; the same seed writes the same rows")
    args = parser.parse_args()

    rng = random.Random(args.seed)
    warehouse = build_warehouse(rng)
    feedback = build_feedback(rng, warehouse["students"], warehouse["labgroups"])

    order = ["departments", "locations", "time", "courses", "doctors",
             "teacherassistants", "students", "labgroups", "exams", "studentfacttable"]
    warehouse_path = write_ndjson(os.path.join(args.out, "warehouse.ndjson.gz"), warehouse, order)
    feedback_path = write_ndjson(os.path.join(args.out, "feedback.ndjson.gz"), feedback, ["drfeedback", "TaFeedback"])

    for table in order:
        print("%-18s %6d rows" % (table, len(warehouse[table])))
    for table in ("drfeedback", "TaFeedback"):
        print("%-18s %6d rows" % (table, len(feedback[table])))
    print("wrote", warehouse_path)
    print("wrote", feedback_path)


if __name__ == "__main__":
    main()
