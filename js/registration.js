
(function () {
  "use strict";

  var REGISTRATIONS_KEY = "scrs_course_registrations";
  var COURSES = [
    { code: "CS101", title: "Introduction to AI", instructor: "Dr. Amr Ghonem", credits: 4, schedule: "Sun / Tue 10:00 AM - 11:30 AM", seatsAvailable: 586, totalSeats: 600 },
    { code: "CS204", title: "Database Management Systems 2", instructor: "Dr. Mona El-Sayed", credits: 3, schedule: "Mon / Wed 12:00 PM - 1:30 PM", seatsAvailable: 580, totalSeats: 600 },
    { code: "SE301", title: "Software Engineering", instructor: "Dr. Amr Ghonem", credits: 4, schedule: "Tue / Thu 2:00 PM - 4:00 PM", seatsAvailable: 578, totalSeats: 600 },
    { code: "MATH201", title: "Discrete Mathematics", instructor: "Dr. Khaled Mohamed", credits: 3, schedule: "Sun / Wed 8:30 AM - 10:00 AM", seatsAvailable: 548, totalSeats: 600 },
    { code: "IT105", title: "Network 1", instructor: "Dr. Eslam Zakarya", credits: 3, schedule: "Thu 10:00 AM - 12:00 PM", seatsAvailable: 579, totalSeats: 600 },
    { code: "IT202", title: "Operating Systems & Linux Administration", instructor: "Ahmed Hesham Mostafa", credits: 3, schedule: "Sun / Tue 12:00 PM - 1:30 PM", seatsAvailable: 590, totalSeats: 600 },
    { code: "PS210", title: "Programming Language 3", instructor: "Dr. Islam Gamal", credits: 3, schedule: "Mon / Wed 2:00 PM - 3:30 PM", seatsAvailable: 587, totalSeats: 600 }
  ];

  var coursesEl = document.getElementById("registrationCourses");
  var messageEl = document.getElementById("registrationMessage");
  var searchEl = document.getElementById("registrationSearch");
  var filterEl = document.getElementById("availabilityFilter");
  var listEl = document.getElementById("myRegistrationList");
  var welcomeEl = document.getElementById("registration-welcome");
  var session = readJSON("scrs_session", null);

  function readJSON(key, fallback) {
    try {
      var value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function getRegistrations() {
    var records = readJSON(REGISTRATIONS_KEY, []);
    return Array.isArray(records) ? records : [];
  }

  function saveRegistrations(records) {
    localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(records));
  }

  function currentStudentRecords(records) {
    return records.filter(function (record) { return record.email === session.email; });
  }

  function countForCourse(records, code) {
    return records.filter(function (record) { return record.courseCode === code; }).length;
  }

  function showMessage(type, message) {
    messageEl.textContent = message;
    messageEl.className = "registration-message is-" + type;
    messageEl.hidden = false;
  }

  function makeElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  // Updated: Display registered courses with Drop buttons
  function renderMyRegistrations(records) {
    listEl.replaceChildren();

    var mine = currentStudentRecords(records);

    if (!mine.length) {
      listEl.appendChild(
        makeElement("li", "empty-state", "You have not registered for any courses yet.")
      );
      return;
    }

    mine.forEach(function (record) {
      var course = COURSES.find(function (item) {
        return item.code === record.courseCode;
      });

      var item = makeElement("li", "my-course-item");

      var courseName = course
        ? course.code + " — " + course.title
        : record.courseCode;

      var courseInfo = makeElement("span", "my-course-info", courseName);

      var dropButton = makeElement("button", "btn btn-ghost drop-button", "Drop Course");

      dropButton.type = "button";

      dropButton.addEventListener("click", function () {
        dropCourse(record.courseCode);
      });

      item.appendChild(courseInfo);
      item.appendChild(dropButton);

      listEl.appendChild(item);
    });
  }

  function renderCourses() {
    var records = getRegistrations();
    var mine = currentStudentRecords(records);
    var query = searchEl.value.trim().toLowerCase();
    var filter = filterEl.value;
    coursesEl.replaceChildren();

    var filtered = COURSES.filter(function (course) {
      var count = countForCourse(records, course.code);
      var remaining = course.seatsAvailable - count;
      var registered = mine.some(function (record) { return record.courseCode === course.code; });
      var matchesQuery = [course.code, course.title, course.instructor].join(" ").toLowerCase().includes(query);
      var matchesFilter = filter === "all" ||
        (filter === "available" && remaining > 0) ||
        (filter === "full" && remaining <= 0) ||
        (filter === "registered" && registered);
      return matchesQuery && matchesFilter;
    });

    if (!filtered.length) {
      coursesEl.appendChild(makeElement("p", "empty-state", "No courses match your search or filter."));
      renderMyRegistrations(records);
      return;
    }

    filtered.forEach(function (course) {
      var count = countForCourse(records, course.code);
      var remaining = Math.max(0, course.seatsAvailable - count);
      var registered = mine.some(function (record) { return record.courseCode === course.code; });
      var percentage = Math.max(0, Math.min(100, (remaining / course.totalSeats) * 100));
      var card = makeElement("article", "registration-card glass-card");
      card.appendChild(makeElement("div", "course-code", course.code + " • " + course.credits + " Credit Hours"));
      card.appendChild(makeElement("h2", "", course.title));
      card.appendChild(makeElement("p", "course-detail", "Instructor: " + course.instructor));
      card.appendChild(makeElement("p", "course-detail", course.schedule));

      var seatRow = makeElement("div", "seat-row");
      seatRow.appendChild(makeElement("span", "", "Available seats"));
      seatRow.appendChild(makeElement("strong", "", remaining + " / " + course.totalSeats));
      card.appendChild(seatRow);

      var track = makeElement("div", "seat-track");
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", "Available seats for " + course.code);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", String(course.totalSeats));
      track.setAttribute("aria-valuenow", String(remaining));
      var fill = makeElement("div", "seat-fill" + (remaining <= 30 ? " is-low" : ""));
      fill.style.width = percentage + "%";
      track.appendChild(fill);
      card.appendChild(track);

      var button = makeElement("button", "btn btn-primary", registered ? "Already Registered" : (remaining === 0 ? "Course Full" : "Register"));
      button.type = "button";
      button.disabled = registered || remaining === 0;
      button.addEventListener("click", function () { registerForCourse(course.code); });
      card.appendChild(button);
      coursesEl.appendChild(card);
    });

    renderMyRegistrations(records);
  }

  function registerForCourse(courseCode) {
    var course = COURSES.find(function (item) { return item.code === courseCode; });
    if (!course) {
      showMessage("error", "The selected course could not be found.");
      return;
    }

    var records = getRegistrations();
    if (records.some(function (record) { return record.email === session.email && record.courseCode === courseCode; })) {
      showMessage("error", "You are already registered for " + courseCode + ". Duplicate registration is not allowed.");
      renderCourses();
      return;
    }

    if (countForCourse(records, courseCode) >= course.seatsAvailable) {
      showMessage("error", "Registration failed: " + courseCode + " is full. No seats are currently available.");
      renderCourses();
      return;
    }

    records.push({
      email: session.email,
      studentName: session.fullName,
      courseCode: course.code,
      registeredAt: new Date().toISOString()
    });

    saveRegistrations(records);

    showMessage("success", "Registration confirmed! You are now enrolled in " + course.code + " — " + course.title + ".");
    renderCourses();
  }

  // New: Drop registered course
  function dropCourse(courseCode) {
    var course = COURSES.find(function (item) {
      return item.code === courseCode;
    });

    var courseName = course ? course.title : courseCode;

    if (!window.confirm("Are you sure you want to drop " + courseName + "?")) {
      return;
    }

    var records = getRegistrations();

    var updatedRecords = records.filter(function (record) {
      return !(
        record.email === session.email &&
        record.courseCode === courseCode
      );
    });

    try {
      saveRegistrations(updatedRecords);

      showMessage("success", "You have successfully dropped " + courseName + ".");

      renderCourses();
    } catch (error) {
      showMessage("error", "Unable to drop this course. Please try again.");
    }
  }

  if (!session || !session.email) {
    window.location.replace("login.html");
    return;
  }

  welcomeEl.textContent = "Signed in as " + session.fullName + " (" + session.email + ")";
  searchEl.addEventListener("input", renderCourses);
  filterEl.addEventListener("change", renderCourses);
  renderCourses();
})();
