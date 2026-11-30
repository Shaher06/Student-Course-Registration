(function () {
  "use strict";

  /* =========================================================
     Task 5 (Omar) - FR-12: Students can view their weekly schedule.
     READ-ONLY: this file never writes to localStorage, so it cannot
     conflict with registration.js (Sabrin) or the Drop feature (Alaa).
     ========================================================= */

  var REGISTRATIONS_KEY = "scrs_course_registrations"; // same key as registration.js
  var SESSION_KEY = "scrs_session";                    // same key as auth.js

  // Same course inventory as js/registration.js (demo data).
  var COURSES = [
    { code: "CS101", title: "Introduction to AI", instructor: "Dr. Amr Ghonem", credits: 4, schedule: "Sun / Tue 10:00 AM - 11:30 AM" },
    { code: "CS204", title: "Database Management Systems 2", instructor: "Dr. Mona El-Sayed", credits: 3, schedule: "Mon / Wed 12:00 PM - 1:30 PM" },
    { code: "SE301", title: "Software Engineering", instructor: "Dr. Amr Ghonem", credits: 4, schedule: "Tue / Thu 2:00 PM - 4:00 PM" },
    { code: "MATH201", title: "Discrete Mathematics", instructor: "Dr. Khaled Mohamed", credits: 3, schedule: "Sun / Wed 8:30 AM - 10:00 AM" },
    { code: "IT105", title: "Network 1", instructor: "Dr. Eslam Zakarya", credits: 3, schedule: "Thu 10:00 AM - 12:00 PM" },
    { code: "IT202", title: "Operating Systems & Linux Administration", instructor: "Ahmed Hesham Mostafa", credits: 3, schedule: "Sun / Tue 12:00 PM - 1:30 PM" },
    { code: "PS210", title: "Programming Language 3", instructor: "Dr. Islam Gamal", credits: 3, schedule: "Mon / Wed 2:00 PM - 3:30 PM" }
  ];

  var DAYS = [
    { key: "Sun", label: "Sunday" },
    { key: "Mon", label: "Monday" },
    { key: "Tue", label: "Tuesday" },
    { key: "Wed", label: "Wednesday" },
    { key: "Thu", label: "Thursday" }
  ];

  var HOUR_HEIGHT = 64; // px per hour (must match --hour-h in schedule.html)

  var gridEl = document.getElementById("scheduleGrid");
  var messageEl = document.getElementById("scheduleMessage");
  var summaryEl = document.getElementById("scheduleSummary");
  var summaryListEl = document.getElementById("scheduleList");
  var totalsEl = document.getElementById("scheduleTotals");
  var welcomeEl = document.getElementById("schedule-welcome");
  var emptyEl = document.getElementById("scheduleEmpty");

  var session = readJSON(SESSION_KEY, null);

  /* ---------- Helpers ---------- */

  function readJSON(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function makeElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function getMyCourses() {
    var records = readJSON(REGISTRATIONS_KEY, []);
    if (!Array.isArray(records)) records = [];
    var seen = {};
    var mine = [];
    records.forEach(function (record) {
      if (record.email !== session.email || seen[record.courseCode]) return;
      var course = COURSES.find(function (item) { return item.code === record.courseCode; });
      if (course) {
        seen[record.courseCode] = true;
        mine.push(course);
      }
    });
    return mine;
  }

  function toMinutes(hour, minute, period) {
    var h = Number(hour) % 12;
    if (period.toUpperCase() === "PM") h += 12;
    return h * 60 + Number(minute);
  }

  // "Sun / Tue 10:00 AM - 11:30 AM" -> { days: ["Sun","Tue"], start: 600, end: 690 }
  function parseSchedule(text) {
    var match = /^(.+?)\s+(\d{1,2}):(\d{2})\s*(AM|PM)\s*-\s*(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(text);
    if (!match) return null;
    var days = match[1].split("/").map(function (day) { return day.trim().slice(0, 3); });
    return {
      days: days,
      start: toMinutes(match[2], match[3], match[4]),
      end: toMinutes(match[5], match[6], match[7])
    };
  }

  function formatTime(minutes) {
    var h24 = Math.floor(minutes / 60);
    var m = minutes % 60;
    var period = h24 >= 12 ? "PM" : "AM";
    var h = h24 % 12 === 0 ? 12 : h24 % 12;
    return h + ":" + (m < 10 ? "0" : "") + m + " " + period;
  }

  function colorFor(code) {
    var hash = 0;
    for (var i = 0; i < code.length; i++) hash = (hash * 31 + code.charCodeAt(i)) % 360;
    return hash;
  }

  /* ---------- Build timetable events ---------- */

  function buildEvents(courses) {
    var events = [];
    courses.forEach(function (course) {
      var parsed = parseSchedule(course.schedule);
      if (!parsed) return;
      parsed.days.forEach(function (day) {
        events.push({ course: course, day: day, start: parsed.start, end: parsed.end });
      });
    });
    return events;
  }

  // Assign side-by-side lanes to overlapping events in one day and report conflicts.
  function layoutDay(events, conflicts) {
    events.sort(function (a, b) { return a.start - b.start || a.end - b.end; });
    var cluster = [];
    var clusterEnd = -1;

    function closeCluster() {
      var lanes = 0;
      cluster.forEach(function (event) { lanes = Math.max(lanes, event.lane + 1); });
      cluster.forEach(function (event) { event.lanes = lanes; });
      cluster = [];
    }

    events.forEach(function (event) {
      if (cluster.length && event.start >= clusterEnd) closeCluster();
      var used = {};
      cluster.forEach(function (other) {
        if (other.end > event.start) {
          used[other.lane] = true;
          var pair = [other.course.code, event.course.code].sort().join(" & ") + " (" + event.day + ")";
          if (conflicts.indexOf(pair) === -1) conflicts.push(pair);
        }
      });
      var lane = 0;
      while (used[lane]) lane++;
      event.lane = lane;
      cluster.push(event);
      clusterEnd = Math.max(clusterEnd, event.end);
    });
    if (cluster.length) closeCluster();
  }

  /* ---------- Rendering ---------- */

  function renderGrid(events) {
    gridEl.replaceChildren();

    var minStart = 8 * 60;
    var maxEnd = 17 * 60;
    events.forEach(function (event) {
      minStart = Math.min(minStart, Math.floor(event.start / 60) * 60);
      maxEnd = Math.max(maxEnd, Math.ceil(event.end / 60) * 60);
    });
    var totalHeight = ((maxEnd - minStart) / 60) * HOUR_HEIGHT;

    var head = makeElement("div", "tt-row tt-head");
    head.appendChild(makeElement("div", "tt-corner", "Time"));
    DAYS.forEach(function (day) {
      head.appendChild(makeElement("div", "tt-day-label", day.label));
    });
    gridEl.appendChild(head);

    var body = makeElement("div", "tt-row tt-body");

    var timeCol = makeElement("div", "tt-time-col");
    timeCol.style.height = totalHeight + "px";
    for (var m = minStart; m < maxEnd; m += 60) {
      var label = makeElement("span", "tt-time-label", formatTime(m));
      label.style.top = ((m - minStart) / 60) * HOUR_HEIGHT + "px";
      timeCol.appendChild(label);
    }
    body.appendChild(timeCol);

    var conflicts = [];
    DAYS.forEach(function (day) {
      var col = makeElement("div", "tt-day-col");
      col.style.height = totalHeight + "px";
      col.setAttribute("data-day", day.key);

      var dayEvents = events.filter(function (event) { return event.day === day.key; });
      layoutDay(dayEvents, conflicts);

      dayEvents.forEach(function (event) {
        var hue = colorFor(event.course.code);
        var block = makeElement("div", "tt-event" + (event.lanes > 1 ? " is-conflict" : ""));
        block.style.top = ((event.start - minStart) / 60) * HOUR_HEIGHT + "px";
        block.style.height = Math.max(24, ((event.end - event.start) / 60) * HOUR_HEIGHT - 2) + "px";
        block.style.width = "calc(" + (100 / event.lanes) + "% - 4px)";
        block.style.left = "calc(" + (event.lane * 100 / event.lanes) + "% + 2px)";
        block.style.background = "hsla(" + hue + ", 65%, 38%, 0.92)";
        block.style.borderColor = "hsl(" + hue + ", 80%, 70%)";
        block.setAttribute("tabindex", "0");
        block.title = event.course.code + " — " + event.course.title + "\n" +
          formatTime(event.start) + " - " + formatTime(event.end) + "\n" + event.course.instructor;
        block.appendChild(makeElement("strong", "tt-event-code", event.course.code));
        block.appendChild(makeElement("span", "tt-event-title", event.course.title));
        block.appendChild(makeElement("span", "tt-event-time", formatTime(event.start) + " - " + formatTime(event.end)));
        col.appendChild(block);
      });
      body.appendChild(col);
    });

    gridEl.appendChild(body);
    return conflicts;
  }

  function renderSummary(courses) {
    summaryListEl.replaceChildren();
    var credits = 0;
    courses.forEach(function (course) {
      credits += course.credits;
      var item = makeElement("li", "");
      item.appendChild(makeElement("strong", "", course.code + " — " + course.title));
      item.appendChild(makeElement("span", "course-detail", course.schedule));
      item.appendChild(makeElement("span", "course-detail", "Instructor: " + course.instructor + " • " + course.credits + " Credit Hours"));
      summaryListEl.appendChild(item);
    });
    totalsEl.textContent = courses.length + (courses.length === 1 ? " course" : " courses") +
      " • " + credits + " total credit hours";
  }

  function render() {
    var courses = getMyCourses();
    var hasCourses = courses.length > 0;

    emptyEl.hidden = hasCourses;
    gridEl.hidden = !hasCourses;
    summaryEl.hidden = !hasCourses;
    messageEl.hidden = true;

    if (!hasCourses) {
      gridEl.replaceChildren();
      return;
    }

    var conflicts = renderGrid(buildEvents(courses));
    renderSummary(courses);

    if (conflicts.length) {
      messageEl.textContent = "Time conflict detected: " + conflicts.join(", ") + ". Consider dropping one of the overlapping courses.";
      messageEl.className = "schedule-message is-error";
      messageEl.hidden = false;
    }
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "login.html";
  }

  /* ---------- Bootstrap ---------- */

  if (!session || !session.email) {
    window.location.replace("login.html");
    return;
  }

  welcomeEl.textContent = "Signed in as " + session.fullName + " (" + session.email + ")";

  document.querySelectorAll("[data-action='logout']").forEach(function (button) {
    button.addEventListener("click", logout);
  });

  // Keep the timetable in sync if registrations change in another tab / after a drop.
  window.addEventListener("storage", function (event) {
    if (event.key === REGISTRATIONS_KEY) render();
  });
  window.addEventListener("pageshow", render);

  render();
})();
