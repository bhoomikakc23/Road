
document.addEventListener('DOMContentLoaded', function () {
  const levelSelect = document.getElementById('educationLevel');
  const courseSelect = document.getElementById('courseId');

  if (!levelSelect || !courseSelect) return;

  function updateCourses() {
    const selectedLevel = levelSelect.value;

    courseSelect.value = '';

    const options = courseSelect.querySelectorAll('option[data-level]');

    options.forEach(function (option) {
      option.hidden = option.dataset.level !== selectedLevel;
    });

    courseSelect.disabled = !selectedLevel;

    courseSelect.options[0].textContent = selectedLevel
      ? 'Choose your course'
      : 'First select education level';
  }

  levelSelect.addEventListener('change', updateCourses);

  // Also initialize the dropdown when the page loads.
  updateCourses();
});
