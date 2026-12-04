# Student Course Registration System — Front-End Tasks

Part of the **Student Course Registration System** university project. This repository contains the student account/login interface, course browsing and registration, and the administrator course-management front end.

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
| FR-13 | Administrators can add courses | Add Course form in `pages/admin-courses.html` |
| FR-14 | Administrators can update course details and capacity | Edit modal in `pages/admin-courses.html` |
| FR-15 | Administrators can delete courses | Delete action in the course catalog |

## Technology

HTML5, CSS3 and vanilla JavaScript. No framework or build step is required. The project is a browser-only academic prototype and uses browser `localStorage`; it has no backend/database.

## Relevant project structure

```
assets/images/login-bg.png
css/style.css
css/admin-courses.css
js/auth.js
js/course-store.js
js/courses.js
js/registration.js
js/admin-courses.js
pages/
  dashboard.html
  login.html
  signup.html
  courses.html
  register.html
  admin-courses.html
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

The sample course inventory is defined in `js/courses.js` and saved in the browser catalog by `js/course-store.js`. Registration records are saved separately in browser `localStorage`. These are demonstration data, not live university records.

## Admin core management (Shehab — Task 6)

- Administrators can add, edit, and delete courses from `pages/admin-courses.html`.
- The add form and edit modal validate course fields, seat counts, and duplicate course codes.
- `js/course-store.js` is the shared catalog interface. The course catalog is stored under `scrs_courses`; registrations are stored under `scrs_course_registrations`.
- Available seats are calculated from the saved course seat count minus registrations for that course. The registration page, course details, and administrator catalog use the same calculation.
- Course and registration changes are reflected in other open pages in the same browser through the `storage` event.
- All data stays in the current browser. Clearing browser storage, using another browser, or opening another device does not share these changes.

### Manual smoke test

1. Sign in with the Administrator role and open **Manage Courses**.
2. Add a temporary course, confirm it appears in the administrator catalog and course browser, then edit its details/capacity.
3. Delete the temporary course and confirm it disappears from the catalog.
4. Register for a course as a student in one tab. Confirm its available-seat count updates on the registration page, course details, and administrator page, including other open tabs.
5. Drop the test registration and confirm the available-seat count returns to its previous value.

## Security and data limitations

**This is a frontend-only academic simulation, not production authentication or enrollment.** Student passwords and the demo session are stored in browser `localStorage`, passwords are plain text, and there is no server-side verification. Course registrations are also stored locally in the browser. The capacity and duplicate checks demonstrate the requested front-end behavior but cannot prevent tampering, simultaneous overbooking, or cross-device duplicates. A real system must enforce identity, authorization, capacity, and uniqueness on a trusted backend.

