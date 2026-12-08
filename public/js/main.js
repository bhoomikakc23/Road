(function () {
  // Live filter on the After 10th / After 12th pages
  var filter = document.getElementById('liveFilter');
  if (filter) filter.addEventListener('input', function () {
    var q = filter.value.trim().toLowerCase();
    document.querySelectorAll('.course-item').forEach(function (el) { el.style.display = !q || el.dataset.name.indexOf(q) > -1 ? '' : 'none'; });
    document.querySelectorAll('.group-block').forEach(function (g) { g.style.display = g.querySelector('.course-item:not([style*="none"])') ? '' : 'none'; });
  });
  // Compare selection bar (2 to 6 courses)
  var bar = document.getElementById('compareForm');
  if (bar) {
    var btn = document.getElementById('compareBtn'), count = document.getElementById('compareCount');
    var update = function (e) {
      var checked = document.querySelectorAll('.compare-check:checked');
      if (checked.length > 6 && e && e.target) { e.target.checked = false; checked = document.querySelectorAll('.compare-check:checked'); }
      count.textContent = checked.length + ' selected';
      btn.disabled = checked.length < 2;
      bar.classList.toggle('show', checked.length > 0);
    };
    document.addEventListener('change', function (e) { if (e.target.classList && e.target.classList.contains('compare-check')) update(e); });
  }
  // Confirm destructive admin actions
  document.addEventListener('submit', function (e) {
    var msg = e.target.getAttribute && e.target.getAttribute('data-confirm');
    if (msg && !window.confirm(msg)) e.preventDefault();
  });
  document.querySelectorAll('.course-card,.big-card,.step-card').forEach(function (el) { el.classList.add('fade-in'); });
})();
