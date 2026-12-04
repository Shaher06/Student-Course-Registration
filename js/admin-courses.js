(function () {
  "use strict";

  var session;

  try {
    session = JSON.parse(localStorage.getItem("scrs_session") || "null");
  } catch (error) {
    session = null;
  }

  if (!session || !session.email) {
    window.location.replace("login.html");
    return;
  }

  if (session.role !== "administrator") {
    window.location.replace("dashboard.html");
    return;
  }

  if (!window.CourseStore) {
    throw new Error(
      "CourseStore is missing. Load course-store.js before admin-courses.js."
    );
  }

  var addForm = document.getElementById("courseForm");
  var editForm = document.getElementById("editCourseForm");
  var tableBody = document.getElementById("courseTableBody");
  var message = document.getElementById("adminMessage");
  var editModal = document.getElementById("editCourseModal");
  var closeEditButton = document.getElementById("closeEditModal");
  var cancelEditButton = document.getElementById("cancelEditModal");
  var logoutButton = document.getElementById("logoutButton");
  var editingCode = null;

  function getCourses() {
    return window.CourseStore.getCourses();
  }

  function showMessage(text, isError) {
    message.textContent = text;
    message.className = isError
      ? "admin-message is-error"
      : "admin-message";
  }

  function makeCell(text) {
    var cell = document.createElement("td");
    cell.textContent = text;
    return cell;
  }

  function renderCourses() {
    var courses;

    try {
      courses = getCourses();
    } catch (error) {
      tableBody.replaceChildren();
      showMessage("Could not read the saved course list.", true);
      return;
    }

    tableBody.replaceChildren();

    if (courses.length === 0) {
      var emptyRow = document.createElement("tr");
      var emptyCell = makeCell("No courses in the catalog yet.");
      emptyCell.colSpan = 5;
      emptyCell.className = "empty-state";
      emptyRow.appendChild(emptyCell);
      tableBody.appendChild(emptyRow);
      return;
    }

    courses.forEach(function (course) {
      var row = document.createElement("tr");

      row.appendChild(
        makeCell(
          course.code +
            " — " +
            course.title +
            " (" +
            (course.schedule || course.dayTime || "") +
            ")"
        )
      );
      row.appendChild(makeCell(course.instructor));
      row.appendChild(makeCell(String(course.credits)));
      row.appendChild(
        makeCell(
          window.CourseStore.getAvailableSeats(course.code) +
            " / " +
            course.totalSeats
        )
      );

      var actionsCell = document.createElement("td");
      var actions = document.createElement("div");
      actions.className = "course-actions";

      var editButton = document.createElement("button");
      editButton.type = "button";
      editButton.className = "btn btn-ghost";
      editButton.textContent = "Edit";
      editButton.addEventListener("click", function () {
        openEditModal(course);
      });

      var deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "btn btn-ghost";
      deleteButton.textContent = "Delete";
      deleteButton.addEventListener("click", function () {
        deleteCourse(course.code);
      });

      actions.append(editButton, deleteButton);
      actionsCell.appendChild(actions);
      row.appendChild(actionsCell);
      tableBody.appendChild(row);
    });
  }

  function readCourseForm(form) {
    return {
      code: form.elements.code.value.trim().toUpperCase(),
      title: form.elements.title.value.trim(),
      instructor: form.elements.instructor.value.trim(),
      credits: Number(form.elements.credits.value),
      schedule: form.elements.schedule.value.trim(),
      seatsAvailable: Number(form.elements.seatsAvailable.value),
      totalSeats: Number(form.elements.totalSeats.value)
    };
  }

  function isValidCourse(course) {
    return (
      course.code &&
      course.title &&
      course.instructor &&
      course.schedule &&
      Number.isInteger(course.credits) &&
      course.credits >= 1 &&
      Number.isInteger(course.seatsAvailable) &&
      course.seatsAvailable >= 0 &&
      Number.isInteger(course.totalSeats) &&
      course.totalSeats >= 1 &&
      course.seatsAvailable <= course.totalSeats
    );
  }

  function saveCatalog(courses) {
    try {
      window.CourseStore.saveCourses(courses);
      return true;
    } catch (error) {
      showMessage(
        "Could not save changes. Browser storage may be unavailable.",
        true
      );
      return false;
    }
  }

  function openEditModal(course) {
    editingCode = course.code;

    editForm.elements.code.value = course.code;
    editForm.elements.title.value = course.title;
    editForm.elements.instructor.value = course.instructor;
    editForm.elements.credits.value = course.credits;
    editForm.elements.schedule.value =
      course.schedule || course.dayTime || "";
    editForm.elements.seatsAvailable.value = course.seatsAvailable;
    editForm.elements.totalSeats.value = course.totalSeats;

    editModal.hidden = false;
    editForm.elements.title.focus();
  }

  function closeEditModal() {
    editModal.hidden = true;
    editForm.reset();
    editingCode = null;
  }

  function deleteCourse(code) {
    var shouldDelete = window.confirm(
      "Delete " +
        code +
        " from this browser's course catalog? Existing registration records will remain saved."
    );

    if (!shouldDelete) return;

    var courses;

    try {
      courses = getCourses().filter(function (course) {
        return course.code !== code;
      });
    } catch (error) {
      showMessage("Could not read the saved course list.", true);
      return;
    }

    if (!saveCatalog(courses)) return;

    showMessage(code + " deleted from this browser's catalog.");
    renderCourses();
  }

  addForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var course = readCourseForm(addForm);

    if (!isValidCourse(course)) {
      showMessage(
        "Enter valid course details. Available seats cannot exceed total seats.",
        true
      );
      return;
    }

    var courses;

    try {
      courses = getCourses();
    } catch (error) {
      showMessage("Could not read the saved course list.", true);
      return;
    }

    var duplicateCode = courses.some(function (item) {
      return item.code.toUpperCase() === course.code;
    });

    if (duplicateCode) {
      showMessage("A course with this code already exists.", true);
      return;
    }

    courses.push(course);

    if (!saveCatalog(courses)) return;

    addForm.reset();
    showMessage(course.code + " added.");
    renderCourses();
  });

  editForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!editingCode) return;

    var updatedCourse = readCourseForm(editForm);
    updatedCourse.code = editingCode;

    if (!isValidCourse(updatedCourse)) {
      showMessage(
        "Enter valid course details. Available seats cannot exceed total seats.",
        true
      );
      return;
    }

    var courses;

    try {
      courses = getCourses().map(function (course) {
        if (course.code !== editingCode) return course;

        return Object.assign({}, course, updatedCourse, {
          dayTime: updatedCourse.schedule
        });
      });
    } catch (error) {
      showMessage("Could not read the saved course list.", true);
      return;
    }

    if (!saveCatalog(courses)) return;

    showMessage(updatedCourse.code + " updated.");
    closeEditModal();
    renderCourses();
  });

  closeEditButton.addEventListener("click", closeEditModal);
  cancelEditButton.addEventListener("click", closeEditModal);

  editModal
    .querySelector("[data-close-edit-modal]")
    .addEventListener("click", closeEditModal);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !editModal.hidden) {
      closeEditModal();
    }
  });

  logoutButton.addEventListener("click", function () {
    localStorage.removeItem("scrs_session");
    window.location.href = "login.html";
  });

  window.addEventListener("storage", function (event) {
    if (
      event.key === window.CourseStore.storageKey ||
      event.key === window.CourseStore.registrationsStorageKey
    ) {
      renderCourses();
    }
  });

  renderCourses();
})();

