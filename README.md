# Student Course Registration System — Front-End Tasks

Part of the **Student Course Registration System** university project. This repository contains the student account/login interface, course browsing, and Sabrin's course-registration front end.

## Functional requirements covered

| FR | Requirement | Implementation |
|---|---|---|
| FR-1 | Students can create accounts | `pages/signup.html` |
| FR-2 | Students and administrators can log in | `pages/login.html` |
| FR-3 | Users can log out | Logout controls on the dashboard and registration page |
| FR-4 | Students can view available courses | `pages/courses.html` |
| FR-5 | Students can search for courses | Search in `pages/courses.html` |
| FR-6 | Students can view course details | Course detail modal in `pages/courses.html` |
| FR-7 | Students can register for courses | Register action in `pages/register.html` |
| FR-8 | System checks course capacity before registration | `js/registration.js` checks remaining seats |
| FR-9 | System prevents duplicate registrations | `js/registration.js` checks student email + course code |

## Technology

HTML5, CSS3 and vanilla JavaScript. No framework or build step is required. The project is a browser-only academic prototype and uses `localStorage` rather than a backend/database.

## Relevant project structure

```
assets/images/login-bg.png
css/style.css
js/auth.js
js/courses.js
js/registration.js
pages/
  dashboard.html
  login.html
  signup.html
  courses.html
  register.html
index.html
README.md
```

## Run the project

Open `index.html` in a modern browser. Create a student account, sign in, then use **Register** / **Register for Courses** from the dashboard. You can also open `pages/register.html` after signing in.

## Demo administrator

- Email: `admin@university.edu`
- Password: `Admin@123`
- Select the Administrator role on the login page.

For a student workflow, create an account through Sign Up and sign in with the Student role.

## Course registration behavior (Sabrin — Task 3)

- Displays the available course list with course code, title, instructor, credits, schedule, and available-seat count.
- Search filters by course code, title, or instructor.
- The filter can show all courses, courses with seats, full courses, or the current student's registrations.
- Registering stores a registration record for the signed-in student's email and selected course.
- Registration is rejected when the student already has that course or when its available capacity has been reached.
- The page displays confirmation/error feedback and a **My Registrations** list.

The sample course inventory and seat counts are demonstration data in `js/registration.js`; they are not live university records.

## Security and data limitations

**This is a frontend-only academic simulation, not production authentication or enrollment.** Student passwords and the demo session are stored in browser `localStorage`, passwords are plain text, and there is no server-side verification. Course registrations are also stored locally in the browser. The capacity and duplicate checks demonstrate the requested front-end behavior but cannot prevent tampering, simultaneous overbooking, or cross-device duplicates. A real system must enforce identity, authorization, capacity, and uniqueness on a trusted backend.
