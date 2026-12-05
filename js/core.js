/* =====================================================================
   core.js  —  shared by EVERY page.   (pages.js has the page logic)

   Sections:
     1. Store      the only code that touches localStorage
     2. Time       helpers to format course times
     3. Auth       sign up / log in / log out / page guard      (FR 1-3)
     4. Registrar  register, duplicate + capacity checks, drop  (FR 7-9, 11)
     5. Layout     the same header + footer on every page
     6. UI         tiny helpers (create element, show errors/messages)

   localStorage keys (4 only):
     scrs_users          [{ fullName, email, password, role }]
     scrs_courses        [{ code, title, instructor, credits, days, start, end, capacity }]
     scrs_registrations  [{ email, courseCode, registeredAt }]
     scrs_session        { fullName, email, role }   <- who is logged in now

   IMPORTANT: "seats left" is NEVER stored. It is always calculated:
        seats left = course.capacity - number of registrations for that course
   so register / drop / admin edits can never leave the numbers out of sync.
   ===================================================================== */
"use strict";

const KEYS = {
  users: "scrs_users",
  courses: "scrs_courses",
  registrations: "scrs_registrations",
  session: "scrs_session",
};

// Teaching days of the week (used by the timetable and the admin form).
const DAYS = [
  { key: "Sun", label: "Sunday" },
  { key: "Mon", label: "Monday" },
  { key: "Tue", label: "Tuesday" },
  { key: "Wed", label: "Wednesday" },
  { key: "Thu", label: "Thursday" },
];

/* ---------------------------------------------------------------------
   1. Store  — read / write JSON in localStorage
   --------------------------------------------------------------------- */
const Store = {
  read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      return fallback; // corrupted JSON -> behave as if empty
    }
  },

  write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  users: () => Store.read(KEYS.users, []),
  courses: () => Store.read(KEYS.courses, []),
  registrations: () => Store.read(KEYS.registrations, []),
  session: () => Store.read(KEYS.session, null),

  saveUsers: (list) => Store.write(KEYS.users, list),
  saveCourses: (list) => Store.write(KEYS.courses, list),
  saveRegistrations: (list) => Store.write(KEYS.registrations, list),

  findCourse: (code) => Store.courses().find((course) => course.code === code),

  /* Demo data. Written ONLY the first time (when the key does not exist yet),
     so anything the admin changes later is kept. IT105 has 2 seats and 2
     demo students already in it, so "course full" can be shown immediately. */
  seed() {
    if (localStorage.getItem(KEYS.users) === null) {
      Store.saveUsers([
        { fullName: "Demo Administrator", email: "admin@university.edu", password: "Admin@123", role: "administrator" },
        { fullName: "Mariam Hassan", email: "mariam@university.edu", password: "Student@123", role: "student" },
        { fullName: "Youssef Adel", email: "youssef@university.edu", password: "Student@123", role: "student" },
      ]);
    }
    if (localStorage.getItem(KEYS.courses) === null) {
      Store.saveCourses([
        { code: "CS101", title: "Introduction to AI", instructor: "Dr. Amr Ghonem", credits: 4, days: ["Sun", "Tue"], start: "10:00", end: "11:30", capacity: 30 },
        { code: "CS204", title: "Database Management Systems 2", instructor: "Dr. Mona El-Sayed", credits: 3, days: ["Mon", "Wed"], start: "12:00", end: "13:30", capacity: 30 },
        { code: "SE301", title: "Software Engineering", instructor: "Dr. Amr Ghonem", credits: 4, days: ["Tue", "Thu"], start: "14:00", end: "16:00", capacity: 25 },
        { code: "MATH201", title: "Discrete Mathematics", instructor: "Dr. Khaled Mohamed", credits: 3, days: ["Sun", "Wed"], start: "08:30", end: "10:00", capacity: 40 },
        { code: "IT105", title: "Network 1", instructor: "Dr. Eslam Zakarya", credits: 3, days: ["Thu"], start: "10:00", end: "12:00", capacity: 2 },
        { code: "IT202", title: "Operating Systems & Linux Administration", instructor: "Ahmed Hesham Mostafa", credits: 3, days: ["Sun", "Tue"], start: "12:00", end: "13:30", capacity: 30 },
        { code: "PS210", title: "Programming Language 3", instructor: "Dr. Islam Gamal", credits: 3, days: ["Mon", "Wed"], start: "14:00", end: "15:30", capacity: 30 },
      ]);
    }
    if (localStorage.getItem(KEYS.registrations) === null) {
      const now = new Date().toISOString();
      Store.saveRegistrations([
        { email: "mariam@university.edu", courseCode: "CS101", registeredAt: now },
        { email: "mariam@university.edu", courseCode: "IT105", registeredAt: now },
        { email: "youssef@university.edu", courseCode: "IT105", registeredAt: now },
        { email: "youssef@university.edu", courseCode: "MATH201", registeredAt: now },
      ]);
    }
  },
};

/* ---------------------------------------------------------------------
   2. Time  — courses store 24h "HH:MM"; the screen shows 12h "10:00 AM"
   --------------------------------------------------------------------- */
const Time = {
  toMinutes(hhmm) {
    const [hours, minutes] = hhmm.split(":").map(Number);
    return hours * 60 + minutes;
  },

  format(minutes) {
    const hours24 = Math.floor(minutes / 60);
    const mins = String(minutes % 60).padStart(2, "0");
    const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
    return `${hours12}:${mins} ${hours24 >= 12 ? "PM" : "AM"}`;
  },

  // "Sun / Tue 10:00 AM - 11:30 AM"
  describe(course) {
    const range = `${Time.format(Time.toMinutes(course.start))} - ${Time.format(Time.toMinutes(course.end))}`;
    return `${course.days.join(" / ")} ${range}`;
  },
};

/* ---------------------------------------------------------------------
   3. Auth  — FR-1 sign up, FR-2 log in, FR-3 log out
   Every function returns { ok: true/false, ... } so pages decide what to show.
   NOTE: passwords are plain text in localStorage. Acceptable for a front-end
   simulation only; a real system must hash them on a server.
   --------------------------------------------------------------------- */
const Auth = {
  normalizeEmail: (value) => value.trim().toLowerCase(),

  current: () => Store.session(),

  homeFor: (role) => (role === "administrator" ? "admin.html" : "dashboard.html"),

  // FR-1: create a STUDENT account (admins are not self-registered)
  signUp({ fullName, email, password }) {
    const cleanEmail = Auth.normalizeEmail(email);
    const users = Store.users();
    if (users.some((user) => user.email === cleanEmail)) {
      return { ok: false, message: "An account with this email already exists." };
    }
    users.push({ fullName: fullName.trim(), email: cleanEmail, password, role: "student" });
    Store.saveUsers(users);
    return { ok: true };
  },

  // FR-2: students and administrators log in (the selected role must match)
  login(email, password, role) {
    const cleanEmail = Auth.normalizeEmail(email);
    const user = Store.users().find(
      (u) => u.email === cleanEmail && u.password === password && u.role === role
    );
    if (!user) return { ok: false, message: "Incorrect email or password for the selected role." };

    Store.write(KEYS.session, { fullName: user.fullName, email: user.email, role: user.role });
    return { ok: true, user };
  },

  // FR-3: log out (works for both roles, from the header on every page)
  logout() {
    localStorage.removeItem(KEYS.session);
    window.location.href = "index.html";
  },

  /* Page guard. Every <body> declares data-access = guest | student | administrator.
       guest         -> login / sign-up pages (logged-in users are sent to their home)
       student       -> student pages only
       administrator -> admin pages only
     Returns false when it is redirecting, so the page stops loading. */
  guard(access) {
    const session = Auth.current();

    if (access === "guest") {
      if (session) { window.location.replace(Auth.homeFor(session.role)); return false; }
      return true;
    }
    if (!session) { window.location.replace("index.html"); return false; }
    if (session.role !== access) { window.location.replace(Auth.homeFor(session.role)); return false; }
    return true;
  },
};

/* ---------------------------------------------------------------------
   4. Registrar  — registration rules shared by several pages
   --------------------------------------------------------------------- */
const Registrar = {
  enrolledCount: (code) => Store.registrations().filter((r) => r.courseCode === code).length,

  seatsLeft: (course) => Math.max(0, course.capacity - Registrar.enrolledCount(course.code)),

  isRegistered: (email, code) =>
    Store.registrations().some((r) => r.email === email && r.courseCode === code),

  // The course objects a student is registered in (FR-10, FR-12)
  coursesOf(email) {
    const codes = Store.registrations().filter((r) => r.email === email).map((r) => r.courseCode);
    return Store.courses().filter((course) => codes.includes(course.code));
  },

  // FR-7 register  +  FR-9 no duplicates  +  FR-8 capacity check
  register(email, code) {
    const course = Store.findCourse(code);
    if (!course) return { ok: false, message: "This course no longer exists." };

    if (Registrar.isRegistered(email, code)) {                       // FR-9
      return { ok: false, message: `You are already registered in ${code}. Duplicate registration is not allowed.` };
    }
    if (Registrar.seatsLeft(course) === 0) {                         // FR-8
      return { ok: false, message: `Registration failed: ${code} is full (${course.capacity}/${course.capacity} seats taken).` };
    }

    const records = Store.registrations();
    records.push({ email, courseCode: code, registeredAt: new Date().toISOString() });
    Store.saveRegistrations(records);
    return { ok: true, message: `Registration confirmed: ${code} — ${course.title}.` };
  },

  // FR-11 drop. Seats come back automatically (see the note at the top).
  drop(email, code) {
    const records = Store.registrations().filter((r) => !(r.email === email && r.courseCode === code));
    Store.saveRegistrations(records);
  },

  // FR-15 helper: delete a course AND every registration that points to it.
  // Returns how many registrations were removed.
  removeCourse(code) {
    Store.saveCourses(Store.courses().filter((course) => course.code !== code));
    const before = Store.registrations();
    const after = before.filter((r) => r.courseCode !== code);
    Store.saveRegistrations(after);
    return before.length - after.length;
  },
};

/* ---------------------------------------------------------------------
   5. Layout  — one header + one footer, built here for all pages
   Nav links depend on the role, so this is done in JS (not copy-pasted HTML).
   --------------------------------------------------------------------- */
const NAV = {
  guest: [["index", "index.html", "Sign In"], ["signup", "signup.html", "Create Account"]],
  student: [["dashboard", "dashboard.html", "My Courses"], ["courses", "courses.html", "Courses"], ["schedule", "schedule.html", "My Schedule"]],
  administrator: [["admin", "admin.html", "Manage Courses"], ["students", "students.html", "Student Records"]],
};

const LOGO = `<svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3Zm-6 9.2v4.1c0 1.7 2.7 3.2 6 3.2s6-1.5 6-3.2v-4.1l-6 3.3-6-3.3Z"/></svg>`;

const Layout = {
  render(currentPage) {
    const session = Auth.current();
    const role = session ? session.role : "guest";
    const home = session ? Auth.homeFor(role) : "index.html";

    // Static strings only (no user data), so innerHTML is safe here.
    const links = NAV[role]
      .map(([page, href, label]) =>
        `<a class="nav-link${page === currentPage ? " is-active" : ""}" href="${href}"${page === currentPage ? ' aria-current="page"' : ""}>${label}</a>`)
      .join("");

    const header = document.getElementById("site-header");
    header.innerHTML = `
      <a class="brand" href="${home}">${LOGO}<span>Course Registration</span></a>
      <nav aria-label="Primary">${links}</nav>
      <div class="user-box" id="user-box" hidden>
        <span class="user-chip" id="user-chip"></span>
        <button type="button" class="btn btn-ghost btn-sm" id="logout-btn">Logout</button>
      </div>`;

    if (session) {                                    // user data -> textContent (never innerHTML)
      document.getElementById("user-chip").textContent = `${session.fullName} · ${role === "administrator" ? "Admin" : "Student"}`;
      document.getElementById("user-box").hidden = false;
      document.getElementById("logout-btn").addEventListener("click", Auth.logout);   // FR-3
    }

    document.getElementById("site-footer").innerHTML =
      `<p>© ${new Date().getFullYear()} Student Course Registration System · Information Systems Analysis and Design</p>`;
  },
};

/* ---------------------------------------------------------------------
   6. UI  — small helpers used by pages.js
   --------------------------------------------------------------------- */
const UI = {
  $: (selector, root = document) => root.querySelector(selector),
  $$: (selector, root = document) => Array.from(root.querySelectorAll(selector)),

  // Create an element; text goes in with textContent so data can never inject HTML.
  el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  },

  // A button with its click handler already attached.
  button(label, className, onClick) {
    const button = UI.el("button", className, label);
    button.type = "button";
    button.addEventListener("click", onClick);
    return button;
  },

  // Banner at the top of the page: <div id="message" class="message" hidden>
  notify(type, text) {
    const box = document.getElementById("message");
    box.textContent = text;
    box.className = `message is-${type}`;   // is-success | is-error | is-info
    box.hidden = false;
  },

  // Show / clear the red text under a form control (input, select or fieldset).
  // Returns true when there is NO error, so validation can be chained with &&.
  setError(control, message) {
    const holder = control.closest(".form-field");
    holder.querySelector(".field-error").textContent = message;
    if (message) control.setAttribute("aria-invalid", "true");
    else control.removeAttribute("aria-invalid");
    return !message;
  },

  clearErrors(form) {
    UI.$$(".field-error", form).forEach((p) => { p.textContent = ""; });
    UI.$$("[aria-invalid]", form).forEach((c) => c.removeAttribute("aria-invalid"));
    const box = UI.$(".message", form);
    if (box) box.hidden = true;
  },

  checkEmail(input) {
    const value = input.value.trim();
    if (!value) return UI.setError(input, "Email address is required.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) return UI.setError(input, "Enter a valid email address.");
    return UI.setError(input, "");
  },

  // "Show / Hide" buttons next to password fields
  passwordToggles() {
    UI.$$(".toggle-password").forEach((button) => {
      button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        button.textContent = show ? "Hide" : "Show";
      });
    });
  },
};

// Create the demo data on the very first visit.
Store.seed();
