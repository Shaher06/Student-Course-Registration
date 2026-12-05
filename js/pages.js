
"use strict";

const { $, $$, el, button, notify } = UI;

const Pages = {

  index() {
    UI.passwordToggles();
    const form = $("#login-form");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      UI.clearErrors(form);
      const { email, password, role } = form.elements;

      // 1) validate the fields   2) ask Auth.login   3) go to the role's home page
      let valid = UI.checkEmail(email);
      if (!password.value) valid = UI.setError(password, "Password is required.") && valid;
      if (!valid) return;

      const result = Auth.login(email.value, password.value, role.value);
      if (!result.ok) {
        const box = $(".message", form);
        box.textContent = result.message;
        box.className = "message is-error";
        box.hidden = false;
        return;
      }
      window.location.href = Auth.homeFor(result.user.role);
    });
  },

  /* =================================================================
     FR-1  CREATE ACCOUNT   (signup.html)
     ================================================================= */
  signup() {
    UI.passwordToggles();
    const form = $("#signup-form");

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      UI.clearErrors(form);
      const { fullName, email, password, confirmPassword } = form.elements;
      const MIN_PASSWORD = 8;

      let valid = true;
      if (fullName.value.trim().length < 2) valid = UI.setError(fullName, "Enter your full name.") && valid;
      valid = UI.checkEmail(email) && valid;
      if (password.value.length < MIN_PASSWORD) valid = UI.setError(password, `Password must be at least ${MIN_PASSWORD} characters.`) && valid;
      if (confirmPassword.value !== password.value) valid = UI.setError(confirmPassword, "Passwords do not match.") && valid;
      if (!valid) return;

      const result = Auth.signUp({ fullName: fullName.value, email: email.value, password: password.value });
      const box = $(".message", form);
      box.hidden = false;

      if (!result.ok) {
        UI.setError(email, result.message);
        box.className = "message is-error";
        box.textContent = "Registration failed. Please use a different email address.";
        return;
      }
      box.className = "message is-success";
      box.textContent = "Account created! Redirecting you to Sign In…";
      form.reset();
      setTimeout(() => { window.location.href = "index.html"; }, 1500);
    });
  },

  /* =================================================================
     FR-10 MY COURSES  +  FR-11 DROP   (dashboard.html)
     ================================================================= */
  dashboard() {
    const user = Auth.current();
    $("#welcome").textContent = `Welcome, ${user.fullName}`;

    function render() {
      const mine = Registrar.coursesOf(user.email);
      const credits = mine.reduce((sum, course) => sum + course.credits, 0);

      $("#stat-courses").textContent = mine.length;
      $("#stat-credits").textContent = credits;
      $("#empty").hidden = mine.length > 0;

      const list = $("#my-courses");
      list.replaceChildren();

      mine.forEach((course) => {
        const info = el("div", "item-info");
        info.append(
          el("strong", "", `${course.code} — ${course.title}`),
          el("span", "muted", `${course.instructor} · ${course.credits} credit hours`),
          el("span", "muted", Time.describe(course)),
          el("span", "muted", `Seats available now: ${Registrar.seatsLeft(course)} / ${course.capacity}`)
        );
        const item = el("li", "item");
        item.append(info, button("Drop Course", "btn btn-danger", () => drop(course)));
        list.appendChild(item);
      });
    }

    // FR-11: drop, then redraw. Seats are calculated, so they update by themselves.
    function drop(course) {
      if (!window.confirm(`Drop ${course.code} — ${course.title}?`)) return;
      Registrar.drop(user.email, course.code);
      notify("success", `You dropped ${course.code}. Seats available in it: ${Registrar.seatsLeft(course)} / ${course.capacity}.`);
      render();
    }

    render();
  },


  courses() {
    const user = Auth.current();
    const grid = $("#course-grid");
    const searchBox = $("#search");
    const creditFilter = $("#credit-filter");
    const statusFilter = $("#status-filter");
    const dialog = $("#details-dialog");

    // FR-4 + FR-5: redraw the list using whatever is typed / selected
    function render() {
      const query = searchBox.value.trim().toLowerCase();
      const visible = Store.courses().filter((course) => {
        const matchesText = [course.code, course.title, course.instructor].join(" ").toLowerCase().includes(query);
        const matchesCredits = creditFilter.value === "all" || course.credits === Number(creditFilter.value);
        const full = Registrar.seatsLeft(course) === 0;
        const mine = Registrar.isRegistered(user.email, course.code);
        const matchesStatus =
          statusFilter.value === "all" ||
          (statusFilter.value === "open" && !full) ||
          (statusFilter.value === "full" && full) ||
          (statusFilter.value === "mine" && mine);
        return matchesText && matchesCredits && matchesStatus;
      });

      grid.replaceChildren();
      if (visible.length === 0) {
        grid.appendChild(el("p", "muted", "No courses match your search or filters."));
        return;
      }
      visible.forEach((course) => grid.appendChild(buildCard(course)));
    }

    function buildCard(course) {
      const left = Registrar.seatsLeft(course);
      const registered = Registrar.isRegistered(user.email, course.code);

      const card = el("article", "course-card glass-card");
      card.append(
        el("div", "course-code", `${course.code} • ${course.credits} Credit Hours`),
        el("h2", "course-title", course.title),
        el("p", "muted", `Instructor: ${course.instructor}`),
        el("p", "muted", Time.describe(course)),
        buildSeatBar(course, left)
      );

      const actions = el("div", "card-actions");
      actions.append(
        button("Details", "btn btn-ghost", () => openDetails(course.code)),
        registerButton(course, left, registered)
      );
      card.appendChild(actions);
      return card;
    }

    function buildSeatBar(course, left) {
      const wrap = el("div", "seat-info");
      wrap.appendChild(el("div", "seat-text", `Seats available: ${left} / ${course.capacity}`));
      const track = el("div", "seat-track");
      const fill = el("div", "seat-fill" + (left <= Math.ceil(course.capacity * 0.1) ? " is-low" : ""));
      fill.style.width = `${(left / course.capacity) * 100}%`;
      track.appendChild(fill);
      wrap.appendChild(track);
      return wrap;
    }

    // The button label/state shows the FR-8 and FR-9 checks to the student
    function registerButton(course, left, registered) {
      const label = registered ? "Registered ✓" : left === 0 ? "Course Full" : "Register";
      const btn = button(label, "btn btn-primary", () => register(course.code));
      btn.disabled = registered || left === 0;
      return btn;
    }

    // FR-7: Registrar.register runs the FR-9 and FR-8 checks and tells us the result
    function register(code) {
      const result = Registrar.register(user.email, code);
      notify(result.ok ? "success" : "error", result.message);
      render();
    }

    // FR-6: fill the details dialog
    function openDetails(code) {
      const course = Store.findCourse(code);
      const left = Registrar.seatsLeft(course);
      const registered = Registrar.isRegistered(user.email, code);

      $("#d-title").textContent = course.title;
      $("#d-code").textContent = course.code;
      $("#d-instructor").textContent = course.instructor;
      $("#d-credits").textContent = `${course.credits} credit hours`;
      $("#d-time").textContent = Time.describe(course);
      $("#d-seats").textContent = `${left} available out of ${course.capacity}`;

      const registerBtn = $("#d-register");
      registerBtn.textContent = registered ? "Registered ✓" : left === 0 ? "Course Full" : "Register";
      registerBtn.disabled = registered || left === 0;
      registerBtn.onclick = () => { dialog.close(); register(code); };

      dialog.showModal();
    }

    // click on the dark background closes the dialog
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });

    [searchBox, creditFilter, statusFilter].forEach((control) => {
      control.addEventListener(control === searchBox ? "input" : "change", render);
    });
    render();
  },

  /* =================================================================
     FR-12 WEEKLY SCHEDULE   (schedule.html)
     A timetable: one column per day, one block per class, positioned by time.
     ================================================================= */
  schedule() {
    const user = Auth.current();
    const HOUR_HEIGHT = 64;               // px per hour (must match --hour-h in style.css)
    const mine = Registrar.coursesOf(user.email);

    $("#empty").hidden = mine.length > 0;
    $("#timetable-scroll").hidden = mine.length === 0;
    $("#summary").hidden = mine.length === 0;
    if (mine.length === 0) return;

    // 1) one "event" for every (course, day) pair
    const events = [];
    mine.forEach((course) => {
      course.days.forEach((day) => {
        events.push({ course, day, start: Time.toMinutes(course.start), end: Time.toMinutes(course.end) });
      });
    });

    // 2) the visible hour range: 8:00-17:00 at least, wider if a course needs it
    let firstMinute = 8 * 60;
    let lastMinute = 17 * 60;
    events.forEach((e) => {
      firstMinute = Math.min(firstMinute, Math.floor(e.start / 60) * 60);
      lastMinute = Math.max(lastMinute, Math.ceil(e.end / 60) * 60);
    });
    const totalHeight = ((lastMinute - firstMinute) / 60) * HOUR_HEIGHT;
    const toPixels = (minutes) => ((minutes - firstMinute) / 60) * HOUR_HEIGHT;

    // 3) build the grid
    const grid = $("#timetable");
    grid.replaceChildren();

    const head = el("div", "tt-row tt-head");
    head.appendChild(el("div", "tt-corner", "Time"));
    DAYS.forEach((day) => head.appendChild(el("div", "tt-day-label", day.label)));
    grid.appendChild(head);

    const body = el("div", "tt-row");
    const timeColumn = el("div", "tt-time-col");
    timeColumn.style.height = `${totalHeight}px`;
    for (let m = firstMinute; m < lastMinute; m += 60) {
      const label = el("span", "tt-time-label", Time.format(m));
      label.style.top = `${toPixels(m)}px`;
      timeColumn.appendChild(label);
    }
    body.appendChild(timeColumn);

    const conflicts = [];
    DAYS.forEach((day) => {
      const column = el("div", "tt-day-col");
      column.style.height = `${totalHeight}px`;
      placeDay(column, events.filter((e) => e.day === day.key), day.key);
      body.appendChild(column);
    });
    grid.appendChild(body);

    // Put one day's blocks in its column. Overlapping classes are placed
    // side by side (lanes) and reported as a time conflict.
    function placeDay(column, dayEvents, dayKey) {
      dayEvents.sort((a, b) => a.start - b.start);

      dayEvents.forEach((event) => {
        const overlapping = dayEvents.filter((o) => o !== event && o.start < event.end && event.start < o.end);

        // first lane not already used by an overlapping event that was placed before
        const usedLanes = overlapping.filter((o) => o.lane !== undefined).map((o) => o.lane);
        event.lane = 0;
        while (usedLanes.includes(event.lane)) event.lane++;

        overlapping.forEach((o) => {
          const pair = [event.course.code, o.course.code].sort().join(" & ") + ` (${dayKey})`;
          if (!conflicts.includes(pair)) conflicts.push(pair);
        });
      });

      dayEvents.forEach((event) => {
        const overlapping = dayEvents.filter((o) => o.start < event.end && event.start < o.end);
        const lanes = Math.max(...overlapping.map((o) => o.lane)) + 1;
        const hue = [...event.course.code].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 360, 0);

        const block = el("div", "tt-event" + (lanes > 1 ? " is-conflict" : ""));
        block.style.top = `${toPixels(event.start)}px`;
        block.style.height = `${Math.max(24, ((event.end - event.start) / 60) * HOUR_HEIGHT - 2)}px`;
        block.style.width = `calc(${100 / lanes}% - 4px)`;
        block.style.left = `calc(${(event.lane * 100) / lanes}% + 2px)`;
        block.style.background = `hsla(${hue}, 65%, 38%, 0.92)`;
        block.style.borderColor = `hsl(${hue}, 80%, 70%)`;
        block.title = `${event.course.code} — ${event.course.title}\n${event.course.instructor}`;
        block.append(
          el("strong", "", event.course.code),
          el("span", "", event.course.title),
          el("span", "tt-event-time", `${Time.format(event.start)} - ${Time.format(event.end)}`)
        );
        column.appendChild(block);
      });
    }

    if (conflicts.length > 0) {
      notify("error", `Time conflict: ${conflicts.join(", ")}. Consider dropping one of the overlapping courses.`);
    }

    // 4) summary list under the timetable
    const credits = mine.reduce((sum, course) => sum + course.credits, 0);
    $("#totals").textContent = `${mine.length} course${mine.length === 1 ? "" : "s"} • ${credits} total credit hours`;
    const list = $("#summary-list");
    list.replaceChildren();
    mine.forEach((course) => {
      const item = el("li", "item");
      const info = el("div", "item-info");
      info.append(
        el("strong", "", `${course.code} — ${course.title}`),
        el("span", "muted", Time.describe(course)),
        el("span", "muted", `${course.instructor} · ${course.credits} credit hours`)
      );
      item.appendChild(info);
      list.appendChild(item);
    });
  },

  /* =================================================================
     FR-13 ADD · FR-14 UPDATE · FR-15 DELETE   (admin.html)
     ================================================================= */
  admin() {
    const form = $("#course-form");
    const dialog = $("#course-dialog");
    const f = form.elements;               // f.courseCode, f.courseTitle, ...
    let editingCode = null;                // null = "Add" mode, otherwise the code being edited

    function render() {
      const tbody = $("#course-rows");
      tbody.replaceChildren();
      const courses = Store.courses();
      $("#empty").hidden = courses.length > 0;

      courses.forEach((course) => {
        const row = el("tr");
        [course.code, course.title, course.instructor, course.credits, Time.describe(course),
         `${Registrar.enrolledCount(course.code)} / ${course.capacity}`]
          .forEach((value) => row.appendChild(el("td", "", String(value))));

        const buttons = el("div", "row-actions");      // flex box inside the cell (keeps table borders aligned)
        buttons.append(
          button("Edit", "btn btn-ghost btn-sm", () => openForm(course)),
          button("Delete", "btn btn-danger btn-sm", () => remove(course))
        );
        const actionsCell = el("td");
        actionsCell.appendChild(buttons);
        row.appendChild(actionsCell);
        tbody.appendChild(row);
      });
    }

    // Open the same dialog for Add (course = null) or Edit (course = object)
    function openForm(course) {
      form.reset();
      UI.clearErrors(form);
      editingCode = course ? course.code : null;

      $("#form-title").textContent = course ? `Edit ${course.code}` : "Add Course";
      f.courseCode.readOnly = Boolean(course);           // the code is the course's identity: not editable

      if (course) {
        f.courseCode.value = course.code;
        f.courseTitle.value = course.title;
        f.instructor.value = course.instructor;
        f.credits.value = course.credits;
        f.startTime.value = course.start;
        f.endTime.value = course.end;
        f.capacity.value = course.capacity;
        $$("input[name='days']", form).forEach((box) => { box.checked = course.days.includes(box.value); });
      }
      dialog.showModal();
    }

    // Check every field. Returns the course object, or null if something is wrong.
    function readAndValidate() {
      UI.clearErrors(form);
      const code = f.courseCode.value.trim().toUpperCase();
      const title = f.courseTitle.value.trim();
      const instructor = f.instructor.value.trim();
      const credits = Number(f.credits.value);
      const capacity = Number(f.capacity.value);
      const days = $$("input[name='days']:checked", form).map((box) => box.value);
      const daysGroup = $("#days-group");

      let valid = true;
      if (!/^[A-Z]{2,5}\d{2,4}$/.test(code)) valid = UI.setError(f.courseCode, "Use letters then digits, e.g. CS101.") && valid;
      else if (editingCode === null && Store.findCourse(code)) valid = UI.setError(f.courseCode, "This course code already exists.") && valid;
      if (!title) valid = UI.setError(f.courseTitle, "Title is required.") && valid;
      if (!instructor) valid = UI.setError(f.instructor, "Instructor is required.") && valid;
      if (!Number.isInteger(credits) || credits < 1 || credits > 6) valid = UI.setError(f.credits, "Credits must be 1 to 6.") && valid;
      if (days.length === 0) valid = UI.setError(daysGroup, "Choose at least one day.") && valid;
      if (!f.startTime.value) valid = UI.setError(f.startTime, "Start time is required.") && valid;
      if (!f.endTime.value) valid = UI.setError(f.endTime, "End time is required.") && valid;
      else if (f.startTime.value && f.endTime.value <= f.startTime.value) valid = UI.setError(f.endTime, "End must be after start.") && valid;

      const enrolled = Registrar.enrolledCount(code);
      if (!Number.isInteger(capacity) || capacity < 1) valid = UI.setError(f.capacity, "Capacity must be 1 or more.") && valid;
      else if (capacity < enrolled) valid = UI.setError(f.capacity, `${enrolled} students are already registered; capacity cannot be lower.`) && valid;

      return valid ? { code, title, instructor, credits, days, start: f.startTime.value, end: f.endTime.value, capacity } : null;
    }

    // FR-13 (add) and FR-14 (update) both end here
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const course = readAndValidate();
      if (!course) return;

      const courses = Store.courses();
      if (editingCode === null) {
        courses.push(course);                                             // FR-13
        notify("success", `Course ${course.code} was added.`);
      } else {
        courses[courses.findIndex((c) => c.code === editingCode)] = course;   // FR-14
        notify("success", `Course ${course.code} was updated.`);
      }
      Store.saveCourses(courses);
      dialog.close();
      render();
    });

    // FR-15: delete the course and the registrations that belong to it
    function remove(course) {
      const enrolled = Registrar.enrolledCount(course.code);
      const warning = enrolled > 0 ? `\n\n${enrolled} student registration(s) in it will be removed too.` : "";
      if (!window.confirm(`Delete ${course.code} — ${course.title}?${warning}`)) return;

      const removed = Registrar.removeCourse(course.code);
      notify("success", `Course ${course.code} was deleted` + (removed ? ` (${removed} registration(s) removed).` : "."));
      render();
    }

    $("#add-btn").addEventListener("click", () => openForm(null));
    $("#cancel-btn").addEventListener("click", () => dialog.close());
    render();
  },

  /* =================================================================
     FR-16 STUDENT RECORDS + THEIR REGISTRATIONS   (students.html)
     ================================================================= */
  students() {
    const searchBox = $("#student-search");
    const list = $("#student-list");

    function render() {
      const query = searchBox.value.trim().toLowerCase();
      const allStudents = Store.users().filter((user) => user.role === "student");
      const shown = allStudents.filter((s) => (s.fullName + " " + s.email).toLowerCase().includes(query));

      $("#stat-students").textContent = allStudents.length;
      $("#stat-registrations").textContent = Store.registrations().length;
      list.replaceChildren();
      $("#empty").hidden = shown.length > 0;

      shown.forEach((student) => {
        const courses = Registrar.coursesOf(student.email);
        const credits = courses.reduce((sum, course) => sum + course.credits, 0);

        // <details> = built-in expand / collapse, no JS needed
        const card = el("details", "student-card glass-card");
        const summary = el("summary");
        summary.append(
          el("strong", "", student.fullName),
          el("span", "muted", student.email),
          el("span", "badge", `${courses.length} course${courses.length === 1 ? "" : "s"} · ${credits} credits`)
        );
        card.appendChild(summary);

        if (courses.length === 0) {
          card.appendChild(el("p", "muted", "Not registered in any course yet."));
        } else {
          const ul = el("ul", "item-list");
          courses.forEach((course) => {
            const record = Store.registrations().find((r) => r.email === student.email && r.courseCode === course.code);
            const item = el("li", "item");
            const info = el("div", "item-info");
            info.append(
              el("strong", "", `${course.code} — ${course.title}`),
              el("span", "muted", `${Time.describe(course)} · registered on ${new Date(record.registeredAt).toLocaleDateString()}`)
            );
            item.appendChild(info);
            ul.appendChild(item);
          });
          card.appendChild(ul);
        }
        list.appendChild(card);
      });
    }

    searchBox.addEventListener("input", render);
    render();
  },
};

/* ---------------------------------------------------------------------
   START: guard the page -> draw header/footer -> run this page's function
   --------------------------------------------------------------------- */
(function start() {
  const { page, access } = document.body.dataset;
  if (!Auth.guard(access)) return;      // not allowed here: already redirected
  Layout.render(page);
  Pages[page]();
})();
