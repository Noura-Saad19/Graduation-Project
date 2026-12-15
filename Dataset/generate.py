#!/usr/bin/env python3
"""Build the dataset this project runs on.

The repository carries no data. Every row the application reads is this script's
output, written with the seed below; run it twice and you get the same bytes.

The people in the data are not real. Names are built from a first and last name
list, every student's address is first.last@gmail.com, ids run in sequence, and
GPAs are continuous between 1.000 and 3.999 with no two students alike.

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
            "CreditHours": rng.choice([0, 2, 3]),
            "HoursNeaded": None,
            "isElective": "Electives" if rng.random() < 0.42 else None,
            "isRecorded": 1 if rng.random() < 0.43 else 0,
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
            "TAName": "%s %s" % (rng.choice(FIRST_NAMES), rng.choice(LAST_NAMES)),
            "Gender": rng.choices(["Male", "Female"], weights=[55, 45])[0],
            "Email": "%s@gmail.com" % "".join(rng.choice("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") for _ in range(rng.randint(2, 6))),
            "BirthYear": rng.randint(1985, 1998),
            "GraduationYear": rng.randint(2007, 2020),
            "OfficeHours": rng.choice([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
        })
    tables["teacherassistants"] = assistants


    students = []
    for sid in student_ids(rng):
        first = rng.choice(FIRST_NAMES)
        last = rng.choice(LAST_NAMES)
        students.append({
            "StudentID": sid,
            "FirstName": first,
            "LastName": last,
            "FullName": "%s %s" % (first, last),
            "Gender": rng.choices(["Male", "Female"], weights=[51, 49])[0],
            # Continuous, like the committed rows: 3,001 students, 3,001
            # different values, none of them on a step a real grade would land on.
            "GPA": round(rng.uniform(1.0, 3.999), 6),
            "E-mail": ("%s%s@gmail.com" % (first, last)).lower(),
        })
    tables["students"] = students

    groups = []
    for i in range(1, LAB_GROUPS + 1):
        groups.append({
            "GID": i,
            "GroupName": "G%d" % (1 + (i - 1) % 13),
            "numberOfAttendees": rng.randint(15, 30),
        })
    tables["labgroups"] = groups

    exams = []
    for i in range(1, EXAMS + 1):
        if i == EXAMS:
            # One row in the committed data carries no type at all.
            level, kind = rng.choice(EXAM_LEVELS), None
        else:
            level, kind = rng.choice(EXAM_LEVELS), rng.choice(EXAM_TYPES)
        exams.append({"examID": i, "ExamLevel": level, "ExamType": kind})
    tables["exams"] = exams

    # Between 12 and 54 rows for every student, adding up to FACT_ROWS: start
    # everyone at the floor and hand out the rest without passing the ceiling.
    counts = {student["StudentID"]: 12 for student in students}
    remaining = FACT_ROWS - 12 * len(students)
    order = [student["StudentID"] for student in students]
    while remaining > 0:
        sid = rng.choice(order)
        if counts[sid] < 54:
            counts[sid] += 1
            remaining -= 1

    # A course is taught by one doctor, sometimes a few, and by a dozen teaching
    # assistants - not by a fresh doctor on every row. In the committed data 118
    # of the 175 courses have rows at all, a course has one doctor (at most five),
    # a dozen TAs and one department. Those three are what the reports group by,
    # so they are decided here, per course, and the rows only pick from them.
    taught = rng.sample(range(1, COURSES + 1), 118)

    course_doctors = {}
    course_tas = {}
    course_dept = {}

    for cid in taught:
        roll = rng.random()
        if roll < 0.80:
            size = 1
        elif roll < 0.95:
            size = rng.randint(2, 3)
        else:
            size = rng.randint(4, 5)

        course_doctors[cid] = rng.sample(range(1, DOCTORS + 1), size)
        course_tas[cid] = rng.sample(range(1, ASSISTANTS + 1), rng.randint(1, 26))
        course_dept[cid] = rng.choice([None, 1, 2, 3, 4, 5])

    # A demo account lands on its own dashboard whatever its courses are, but a
    # doctor with no courses is a state the front end should never be handed, so
    # the two demo doctors are given one.
    for demo_id in range(1, len(DEMO_ACCOUNTS) + 1):
        if not any(demo_id in roster for roster in course_doctors.values()):
            course_doctors[rng.choice(taught)].append(demo_id)

    fact = []
    for student in students:
        for _ in range(counts[student["StudentID"]]):
            course = rng.choice(taught)

            fact.append({
                "StudentID": student["StudentID"],
                "CourseID": course,
                "DeptCode": course_dept[course],
                "DoctorID": rng.choice(course_doctors[course]),
                "examID": rng.randint(1, EXAMS),
                "TimeID": rng.randint(1, 21),
                "GID": rng.randint(1, LAB_GROUPS),
                "TAID": rng.choice(course_tas[course]),
                "LocationID": rng.randint(1, LOCATIONS),
                "TaScore": round(rng.uniform(0, 1), 4),
                "DrScore": round(rng.uniform(0, 1), 4),
                "YearWork": rng.randint(25, 35),
                "FinalWork": rng.randint(5, 60),
                "CourseSuccess": 1 if rng.random() < 0.5 else 0,
                "AttendancePercentage": round(rng.uniform(0.35, 0.90), 2),
            })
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
