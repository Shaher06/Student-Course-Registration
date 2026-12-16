<div align="center">

# Student Course Registration System

**A front-end simulation of a university course registration workflow, with separate student and administrator experiences.**

[**Live Demo**](https://shaher06.github.io/Student-Course-Registration/) · [**Repository**](https://github.com/Shaher06/Student-Course-Registration)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Local Storage](https://img.shields.io/badge/Data-Local%20Storage-4B5563?style=flat)
![GitHub Pages](https://img.shields.io/badge/Hosted%20on-GitHub%20Pages-222222?style=flat&logo=github&logoColor=white)

</div>

![Sign-in page of the Student Course Registration System](docs/screenshots/login.png)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Live Demo](#live-demo)
- [Application Preview](#application-preview)
- [Key Features](#key-features)
- [Technologies & Tools](#technologies--tools)
- [Demo Credentials](#demo-credentials)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [System Architecture](#system-architecture)
- [Functional Requirements](#functional-requirements)
- [Data Management](#data-management)
- [Limitations & Future Improvements](#limitations--future-improvements)
- [Team Members](#team-members)
- [Acknowledgements](#acknowledgements)

---

## Project Overview

Registering for university courses involves several rules that must hold at the same time: a student may enroll in a course only once, a course cannot exceed its capacity, students need to see what they are enrolled in and when classes meet, and administrators need to keep the course catalog and student records up to date.

This project models that process as a **front-end web application**. Students create an account, browse and search the course catalog, register for courses with live seat availability, drop courses, and view a weekly timetable. Administrators add, edit, and delete courses and review each student's registrations.

The application is built with plain HTML, CSS, and JavaScript. It has **no backend, no server-side API, and no database server**; all data is kept in the browser's `localStorage`. See [Limitations & Future Improvements](#limitations--future-improvements) for what this means in practice.

## Live Demo

> **[https://shaher06.github.io/Student-Course-Registration/](https://shaher06.github.io/Student-Course-Registration/)**

No installation is required. Sign in with one of the [demo accounts](#demo-credentials), or create a student account from the sign-up page.

## Application Preview

All screenshots were captured from the running application at a 1440 px viewport width, using the built-in demo data.

### Authentication

**Sign In** — users choose their role (Student or Administrator), then enter their email and password.

![Sign In](docs/screenshots/login.png)

**Create Account** — students can register a new account. Administrator accounts cannot be created from this page.

![Create Account](docs/screenshots/signup.png)

### Student Experience

**My Courses (Student Dashboard)** — summarizes the student's registered courses and total credit hours, with a **Drop Course** action for each course.

![Student Dashboard](docs/screenshots/student-dashboard.png)

**Available Courses** — the course catalog with search, a credit-hours filter, and a status filter. Each card shows the instructor, meeting times, and remaining seats.

![Available Courses](docs/screenshots/courses.png)

### Course Registration

**Registering for a course** — after a successful registration, a confirmation message appears, the button changes to *Registered ✓*, and the seat count updates.

![Course Registration](docs/screenshots/course-registration.png)

**Capacity check** — `IT105` has two seats, both taken by the demo students. A student who is not enrolled sees `0 / 2` seats and a disabled **Course Full** button.

![Course Full](docs/screenshots/course-full.png)

### Academic Schedule

**Weekly Schedule** — a Sunday–Thursday timetable with one block per class, followed by a summary of registered courses and total credit hours. Overlapping classes are placed side by side and reported in a warning message.

![Weekly Schedule](docs/screenshots/weekly-schedule.png)

### Administration

**Manage Courses** — a table of all courses with instructor, credits, day/time, enrollment (`enrolled / capacity`), and **Edit** / **Delete** actions.

![Administrator Dashboard](docs/screenshots/admin-dashboard.png)

**Course Management** — the Add Course dialog (the same dialog is used for editing).

![Add Course Dialog](docs/screenshots/course-management.png)

After saving, the new course appears in the table with a confirmation message.

![Course Added](docs/screenshots/course-management-result.png)

**Student Records** — registered students with expandable details of each student's courses and registration dates, plus a searchable list.

![Student Records](docs/screenshots/student-records.png)

## Key Features

### For Students

- **Account creation** with validation: full name, valid email, password of at least 8 characters, and matching password confirmation. Duplicate emails are rejected.
- **Sign in and sign out** from any page, with the selected role required to match the account.
- **Course catalog** showing code, title, instructor, credit hours, meeting days/times, and seats available.
- **Search and filters** — search by course code, title, or instructor; filter by credit hours (2, 3, or 4) and by status (seats available, full courses, my registered courses).
- **Course details** in a dialog, with a Register button.
- **Registration with rule checks** — registration is refused if the student is already enrolled in the course or if the course is full.
- **My Courses** — list of registered courses with credit total and live seat availability.
- **Drop courses** (with a confirmation prompt); the freed seat is available immediately.
- **Weekly schedule** timetable with a warning when registered courses overlap in time.

### For Administrators

- **Add courses** with code, title, instructor, credit hours (1–6), days, start/end time, and capacity.
- **Edit courses**, including capacity. The course code cannot be changed, and capacity cannot be set below the number of students already registered.
- **Delete courses**. The confirmation prompt warns when students are registered, and deleting a course also removes its registrations.
- **Student records** — list of student accounts with each student's registered courses, credit total, and registration date, with search by name or email. Summary counters show the number of students and total registrations.

### Access Control (client-side)

Each page declares which role may open it. Signed-out visitors are redirected to the sign-in page, and users who open a page for the other role are redirected to their own home page. This guard runs in the browser and is a usability feature, not a security boundary (see [Limitations](#limitations--future-improvements)).

## Technologies & Tools

| Technology | Usage |
|---|---|
| **HTML5** | Page structure, forms, `<dialog>` and `<details>` elements |
| **CSS3** | A single stylesheet (`css/style.css`) for layout and styling |
| **Vanilla JavaScript** | All application logic; no frameworks or libraries |
| **Web Storage API (`localStorage`)** | Persistence of users, courses, registrations, and the session |
| **Git & GitHub** | Version control and collaboration |
| **GitHub Pages** | Hosting of the live demo |

The project has no build step, no package manager, and no external dependencies.

## Demo Credentials

These are demonstration accounts created automatically on the first visit. They contain no real personal data.

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@university.edu` | `Admin@123` |
| Student | `mariam@university.edu` | `Student@123` |
| Student | `youssef@university.edu` | `Student@123` |

On the sign-in page, select the matching role (**Student** or **Administrator**) before signing in.

**Capacity-testing scenario:** `IT105` (Network 1) has a capacity of 2, and both seats are taken by the demo students. To see the capacity check, create a new student account and open **Courses**: `IT105` shows `0 / 2` seats and its button reads **Course Full** and is disabled. To see seats being released, sign in as `mariam@university.edu`, drop `IT105` from **My Courses**, and note that the course now shows `1 / 2` seats available.

The same applies to duplicate prevention: once a student is registered in a course, its button changes to **Registered ✓** and is disabled. The registration logic also rejects duplicates and full courses on its own, independent of the button state.

## Getting Started

### Clone the repository

```bash
git clone https://github.com/Shaher06/Student-Course-Registration.git
cd Student-Course-Registration
```

### Run locally

The project is static, so no installation or build is required. Use either option:

**Option 1 — open the file directly**

Open `index.html` in any modern browser.

**Option 2 — serve it over HTTP**

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

### Resetting the demo data

Demo data is created only when the corresponding `localStorage` key does not exist yet, so changes you make are kept between visits. To restore the original data, open your browser's developer tools, go to **Application → Local Storage**, clear the `scrs_*` keys for the site, and reload the page.

## Project Structure

```text
Student-Course-Registration/
├── index.html          # Sign in
├── signup.html         # Create a student account
├── dashboard.html      # Student: my registered courses
├── courses.html        # Student: browse, search, details, register
├── schedule.html       # Student: weekly timetable
├── admin.html          # Administrator: manage courses
├── students.html       # Administrator: student records
├── css/
│   └── style.css       # The only stylesheet
├── js/
│   ├── core.js         # Shared code: Store, Time, Auth, Registrar, Layout, UI
│   └── pages.js        # One function per page (Pages.index, Pages.signup, ...)
├── assets/
│   └── bg.jpg          # Background image
├── docs/
│   └── screenshots/    # Application screenshots used in this README
└── README.md
```

## System Architecture

The application runs entirely in the browser and is organized in three layers.

```mermaid
flowchart TD
    HTML["HTML pages<br/>structure + body data attributes"] --> PAGES["js/pages.js<br/>page-specific logic"]
    PAGES --> CORE["js/core.js<br/>shared modules"]
    CORE --> LS[("Browser localStorage")]
    CSS["css/style.css"] -.styles.-> HTML
```

### HTML layer

Every page has the same shape: a `<header id="site-header">`, a `<main>`, and a `<footer id="site-footer">`. The `<body>` carries two attributes that drive the page:

- `data-page` — which function in `pages.js` to run.
- `data-access` — who may open the page: `guest`, `student`, or `administrator`.

### CSS layer

`css/style.css` is the only stylesheet and is shared by all pages.

### JavaScript layer

`js/core.js` is loaded on every page and contains these modules:

| Module | Responsibility |
|---|---|
| **Store** | The only code that reads and writes `localStorage`. Provides accessors for users, courses, registrations, and the session, and seeds the demo data on first run. |
| **Time** | Converts between the stored 24-hour `HH:MM` format and the 12-hour display format; formats a course's days and time range. |
| **Auth** | Sign up, sign in (the selected role must match), sign out, and the page guard that redirects based on `data-access`. |
| **Registrar** | Registration rules: enrollment counts, seats left, duplicate and capacity checks, dropping a course, and deleting a course together with its registrations. |
| **Layout** | Renders the shared header and footer. Navigation links depend on the signed-in role. |
| **UI helpers** | Small utilities: element creation (using `textContent`), buttons, status banners, form-field errors, email validation, and password show/hide toggles. |

`js/pages.js` contains one function per page. On load it guards the page, renders the layout, and runs the function named by `data-page`.

| Page function | Behavior |
|---|---|
| `Pages.index` | Validates the sign-in form and redirects to the role's home page. |
| `Pages.signup` | Validates the form, creates the student account, redirects to sign-in. |
| `Pages.dashboard` | Lists the student's courses, credit total, and the drop action. |
| `Pages.courses` | Catalog rendering, search and filters, details dialog, registration. |
| `Pages.schedule` | Builds the timetable and detects overlapping classes. |
| `Pages.admin` | Course table with the add/edit dialog, validation, and delete. |
| `Pages.students` | Student list with search and expandable registration details. |

## Functional Requirements

| ID | Requirement | Page | Implementation |
|---|---|---|---|
| FR-1 | Students can create accounts | `signup.html` | `Pages.signup` → `Auth.signUp` |
| FR-2 | Students and administrators can sign in | `index.html` | `Pages.index` → `Auth.login` |
| FR-3 | Users can sign out | Header (all pages) | `Auth.logout` |
| FR-4 | View available courses | `courses.html` | `Pages.courses` |
| FR-5 | Search and filter courses | `courses.html` | Search box and two filters |
| FR-6 | View course details | `courses.html` | Details dialog |
| FR-7 | Register for courses | `courses.html` | `Registrar.register` |
| FR-8 | Check course capacity | `courses.html` | `Registrar.register`, `Registrar.seatsLeft` |
| FR-9 | Prevent duplicate registration | `courses.html` | `Registrar.register`, disabled button |
| FR-10 | View registered courses | `dashboard.html` | `Pages.dashboard` |
| FR-11 | Drop registered courses | `dashboard.html` | `Registrar.drop` |
| FR-12 | View weekly schedule | `schedule.html` | `Pages.schedule` |
| FR-13 | Administrator adds courses | `admin.html` | Add mode of the course form |
| FR-14 | Administrator edits courses (including capacity) | `admin.html` | Edit mode of the course form |
| FR-15 | Administrator deletes courses | `admin.html` | `Registrar.removeCourse` |
| FR-16 | Administrator views student records and registrations | `students.html` | `Pages.students` |

## Data Management

All data is stored in the browser as JSON under four `localStorage` keys. Only `Store` in `core.js` accesses them.

| Key | Content |
|---|---|
| `scrs_users` | `{ fullName, email, password, role }` — `role` is `student` or `administrator` |
| `scrs_courses` | `{ code, title, instructor, credits, days[], start, end, capacity }` — times stored as 24-hour `HH:MM` |
| `scrs_registrations` | `{ email, courseCode, registeredAt }` — one record per enrolled student and course |
| `scrs_session` | `{ fullName, email, role }` — the currently signed-in user |

**Seed data.** On the first visit, each key that does not exist yet is filled with demo data: three users, seven courses, and four registrations. Existing data is never overwritten.

**Available seats are calculated, not stored:**

```text
seats left = max(0, course.capacity − number of registrations for that course)
```

Because the value is derived every time it is needed, registering, dropping, editing a course's capacity, and deleting a course cannot leave seat numbers out of sync.

**Registration rules** (`Registrar.register`), evaluated in this order:

1. The course must still exist.
2. The student must not already be registered in it (duplicate check).
3. The course must have at least one seat left (capacity check).

If all checks pass, a registration record is added. Dropping a course removes the record, which frees the seat. Deleting a course removes the course and every registration that refers to it.

**Schedule generation.** The weekly schedule is built from the student's registered courses: one block per course per teaching day, positioned by start and end time. The visible range is at least 8:00 AM – 5:00 PM and widens when a course needs it. Overlapping classes on the same day are shown side by side and flagged in a warning message.

## Limitations & Future Improvements

### Current limitations

This is a front-end implementation intended for learning and demonstration. It is important to understand what it does not do:

- **No backend or database server.** Data lives only in each browser's `localStorage`; it is not shared between users or devices, and clearing browser data erases it.
- **Passwords are stored in plain text** in `localStorage`.
- **Authentication and role checks run in the browser** and can be bypassed by editing `localStorage` through developer tools.
- **Capacity, duplicate, and validation rules are enforced client-side only**, so they can be bypassed. Because each browser has its own data, there is no shared state in which two users could compete for the same seat.
- **Time conflicts are reported, not prevented.** The schedule page warns about overlapping classes, but registration is still allowed.
- **No password recovery, email verification, or administrator account management** from the interface.

### Possible future improvements

These are suggestions only and are **not implemented**:

- A backend REST API for authentication, courses, and registrations.
- A relational database such as MySQL or PostgreSQL.
- Secure password hashing and server-side authentication and authorization.
- Server-side validation of course capacity and duplicate registration.
- Stronger data integrity, such as database constraints and transactions.
- Handling of concurrent registrations for the last available seat.
- Administrative analytics, such as enrollment per course.

## Team Members

1. Salma Abdelrahman Osama — **Team Leader**
2. Shaher Mamdouh
3. Nermeen Labib
4. Shehab Mohsen
5. Sabreen Walid
6. Alaa Tarek
7. Ahmed Mohamed
8. Omar Mohamed

## Acknowledgements

The application footer identifies this project as part of an *Information Systems Analysis and Design* course. It demonstrates how the requirements of a course registration system can be translated into a working, well-structured front-end prototype using only core web technologies.

Thank you for visiting the repository.
