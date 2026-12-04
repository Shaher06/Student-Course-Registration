(function () {
  "use strict";

  if (!window.CourseStore) {
    throw new Error(
      "CourseStore is missing. Load course-store.js before registration.js."
    );
  }

  var REGISTRATIONS_KEY = "scrs_course_registrations";
  var COURSES = window.CourseStore.getCourses();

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
    return records.filter(function (record) {
      return record.email === session.email;
    });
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

  function renderMyRegistrations(records) {
    listEl.replaceChildren();

    var mine = currentStudentRecords(records);

    if (!mine.length) {
      listEl.appendChild(
        makeElement(
          "li",
          "empty-state",
          "You have not registered for any courses yet."
        )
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
      var dropButton = makeElement(
        "button",
        "btn btn-ghost drop-button",
        "Drop Course"
      );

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

    if (!COURSES.length) {
      coursesEl.appendChild(
        makeElement(
          "p",
          "empty-state",
          "No courses are saved yet. Open the course catalog first."
        )
      );
      renderMyRegistrations(records);
      return;
    }

    var filtered = COURSES.filter(function (course) {
      var remaining = CourseStore.getAvailableSeats(course.code);
      var registered = mine.some(function (record) {
        return record.courseCode === course.code;
      });

      var matchesQuery = [course.code, course.title, course.instructor]
        .join(" ")
        .toLowerCase()
        .includes(query);

      var matchesFilter =
        filter === "all" ||
        (filter === "available" && remaining > 0) ||
        (filter === "full" && remaining <= 0) ||
        (filter === "registered" && registered);

      return matchesQuery && matchesFilter;
    });

    if (!filtered.length) {
      coursesEl.appendChild(
        makeElement(
          "p",
          "empty-state",
          "No courses match your search or filter."
        )
      );
      renderMyRegistrations(records);
      return;
    }

    filtered.forEach(function (course) {
      var remaining = CourseStore.getAvailableSeats(course.code);
      var registered = mine.some(function (record) {
        return record.courseCode === course.code;
      });
      var percentage = Math.max(
        0,
        Math.min(100, (remaining / course.totalSeats) * 100)
      );

      var card = makeElement("article", "registration-card glass-card");
      card.appendChild(
        makeElement(
          "div",
          "course-code",
          course.code + " • " + course.credits + " Credit Hours"
        )
      );
      card.appendChild(makeElement("h2", "", course.title));
      card.appendChild(
        makeElement("p", "course-detail", "Instructor: " + course.instructor)
      );
      card.appendChild(
        makeElement("p", "course-detail", course.schedule || course.dayTime || "")
      );

      var seatRow = makeElement("div", "seat-row");
      seatRow.appendChild(makeElement("span", "", "Available seats"));
      seatRow.appendChild(
        makeElement("strong", "", remaining + " / " + course.totalSeats)
      );
      card.appendChild(seatRow);

      var track = makeElement("div", "seat-track");
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", "Available seats for " + course.code);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", String(course.totalSeats));
      track.setAttribute("aria-valuenow", String(remaining));

      var fill = makeElement(
        "div",
        "seat-fill" + (remaining <= 30 ? " is-low" : "")
      );
      fill.style.width = percentage + "%";
      track.appendChild(fill);
      card.appendChild(track);

      var button = makeElement(
        "button",
        "btn btn-primary",
        registered
          ? "Already Registered"
          : remaining === 0
            ? "Course Full"
            : "Register"
      );
      button.type = "button";
      button.disabled = registered || remaining === 0;
      button.addEventListener("click", function () {
        registerForCourse(course.code);
      });

      card.appendChild(button);
      coursesEl.appendChild(card);
    });

    renderMyRegistrations(records);
  }

  function registerForCourse(courseCode) {
    var course = COURSES.find(function (item) {
      return item.code === courseCode;
    });

    if (!course) {
      showMessage("error", "The selected course could not be found.");
      return;
    }

    var records = getRegistrations();

    var alreadyRegistered = records.some(function (record) {
      return (
        record.email === session.email &&
        record.courseCode === courseCode
      );
    });

    if (alreadyRegistered) {
      showMessage(
        "error",
        "You are already registered for " +
          courseCode +
          ". Duplicate registration is not allowed."
      );
      renderCourses();
      return;
    }

    if (CourseStore.getAvailableSeats(courseCode) <= 0) {
      showMessage(
        "error",
        "Registration failed: " +
          courseCode +
          " is full. No seats are currently available."
      );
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

    showMessage(
      "success",
      "Registration confirmed! You are now enrolled in " +
        course.code +
        " — " +
        course.title +
        "."
    );

    renderCourses();
  }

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

  welcomeEl.textContent =
    "Signed in as " + session.fullName + " (" + session.email + ")";

  searchEl.addEventListener("input", renderCourses);
  filterEl.addEventListener("change", renderCourses);

  window.addEventListener("storage", function (event) {
    if (
      event.key === CourseStore.storageKey ||
      event.key === CourseStore.registrationsStorageKey
    ) {
      if (event.key === CourseStore.storageKey) {
        COURSES = CourseStore.getCourses();
      }
      renderCourses();
    }
  });

  renderCourses();
})();

