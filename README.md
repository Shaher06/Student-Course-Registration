# Student Course Registration System — Front End

HTML5 + CSS3 + vanilla JavaScript. **No framework, no library, no backend.**
All data lives in the browser's `localStorage`.

## Run
Open `index.html` in any modern browser (double-click, no server needed).

| Role | Email | Password |
|---|---|---|
| Administrator | `admin@university.edu` | `Admin@123` |
| Student (demo) | `mariam@university.edu` | `Student@123` |
| Student (demo) | `youssef@university.edu` | `Student@123` |

Or create your own student account from **Create Account**.
`IT105` has only 2 seats and both are taken by the demo students, so the "course full" check (FR-8) can be shown immediately.
To reset everything: browser DevTools → Application → Local Storage → clear → refresh.

## Files (12 in total)

```
index.html      Sign in          signup.html     Create account
dashboard.html  My courses       courses.html    Browse / search / details / register
schedule.html   Weekly timetable
admin.html      Manage courses   students.html   Student records
css/style.css   the only stylesheet
js/core.js      shared: Store (localStorage), Auth, Registrar, Layout (header/footer), UI helpers
js/pages.js     one function per page (Pages.index, Pages.signup, ...)
assets/bg.jpg   background (compressed from 3.2 MB to ~75 KB)
```

Every page has the same shape: `<header id="site-header">` · `<main>` · `<footer id="site-footer">`.
`core.js` fills the header/footer (the links depend on the role) and `<body data-page data-access>` tells `pages.js` which function to run and who may open the page.

## The 16 functional requirements

| FR | Requirement | Page | Where in the code |
|---|---|---|---|
| 1 | Students can create accounts | `signup.html` | `Pages.signup` → `Auth.signUp` |
| 2 | Students and administrators can log in | `index.html` | `Pages.index` → `Auth.login` |
| 3 | Users can log out | header, every page | `Auth.logout` (button created in `Layout.render`) |
| 4 | View available courses | `courses.html` | `Pages.courses` → `render` |
| 5 | Search for courses | `courses.html` | search box + 2 filters inside `render` |
| 6 | View course details | `courses.html` | `openDetails` (dialog) |
| 7 | Register for courses | `courses.html` | `register` → `Registrar.register` |
| 8 | System checks capacity | `courses.html` | `Registrar.register` (+ `Registrar.seatsLeft`) |
| 9 | System prevents duplicates | `courses.html` | `Registrar.register` (+ disabled button) |
| 10 | View registered courses | `dashboard.html` | `Pages.dashboard` → `render` |
| 11 | Drop registered courses | `dashboard.html` | `drop` → `Registrar.drop` |
| 12 | View weekly schedule | `schedule.html` | `Pages.schedule` |
| 13 | Admin adds courses | `admin.html` | form submit (Add mode) |
| 14 | Admin updates courses | `admin.html` | form submit (Edit mode, incl. capacity) |
| 15 | Admin deletes courses | `admin.html` | `remove` → `Registrar.removeCourse` |
| 16 | Admin views student records and registrations | `students.html` | `Pages.students` |

## Data model (localStorage)

| Key | Content |
|---|---|
| `scrs_users` | `{ fullName, email, password, role }` |
| `scrs_courses` | `{ code, title, instructor, credits, days[], start, end, capacity }` |
| `scrs_registrations` | `{ email, courseCode, registeredAt }` |
| `scrs_session` | `{ fullName, email, role }` (who is logged in) |

Seats left are **never stored**: `seats left = capacity − registrations of that course`.
So register, drop, admin edit and admin delete can never leave the numbers inconsistent.
Deleting a course also deletes its registrations.

## Limitations (say this in the discussion)
This is a front-end simulation. Passwords are plain text in `localStorage`, there is no server-side verification, and anyone can edit `localStorage` from DevTools. A real system must hash passwords and enforce roles, capacity and uniqueness on a trusted backend.
