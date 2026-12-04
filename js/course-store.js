(function (window) {
  "use strict";

  const STORAGE_KEY = "scrs_courses";
  const REGISTRATIONS_KEY = "scrs_course_registrations";

  function hasStoredCourses() {
    return localStorage.getItem(STORAGE_KEY) !== null;
  }

  function getCourses() {
    const data = localStorage.getItem(STORAGE_KEY);

    if (data === null) return [];

    const courses = JSON.parse(data);

    if (!Array.isArray(courses)) {
      throw new Error("Invalid courses data.");
    }

    return courses.map(function (course) {
      return {
        ...course,
        schedule: course.schedule || course.dayTime || "",
        dayTime: course.dayTime || course.schedule || ""
      };
    });
  }

  function getCourseByCode(code) {
    return getCourses().find(function (course) {
      return course.code === code;
    }) || null;
  }

  function getAvailableSeats(code) {
    const course = getCourseByCode(code);
    if (!course) return 0;

    let registrations = [];

    try {
      const savedRecords = localStorage.getItem(REGISTRATIONS_KEY);

      if (savedRecords !== null) {
        const parsedRecords = JSON.parse(savedRecords);
        if (Array.isArray(parsedRecords)) {
          registrations = parsedRecords;
        }
      }
    } catch (error) {
      registrations = [];
    }

    const registeredCount = registrations.filter(function (record) {
      return record.courseCode === code;
    }).length;

    const savedAvailableSeats = Number(course.seatsAvailable);
    if (!Number.isFinite(savedAvailableSeats)) return 0;

    return Math.max(0, savedAvailableSeats - registeredCount);
  }

  function saveCourses(courses) {
    if (!Array.isArray(courses)) {
      throw new Error("Courses must be an array.");
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  }

  window.CourseStore = {
    hasStoredCourses: hasStoredCourses,
    getCourses: getCourses,
    getCourseByCode: getCourseByCode,
    getAvailableSeats: getAvailableSeats,
    saveCourses: saveCourses,
    storageKey: STORAGE_KEY,
    registrationsStorageKey: REGISTRATIONS_KEY
  };
})(window);
