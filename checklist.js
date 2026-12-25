(function () {
  var key = 'checklist-' + location.pathname.replace(/.*\//, '').replace('.html', '');
  var skipKey = key + '-skipped';
  var checked = JSON.parse(localStorage.getItem(key) || '[]');
  var skipped = JSON.parse(localStorage.getItem(skipKey) || '[]');

  var items = document.querySelectorAll('.item');
  // Save by "section|item" text, not position, so adding/removing items doesn't shift progress
  function id(el) {
    return el.closest('.section').querySelector('.section-header').textContent.trim() + '|' + el.textContent.trim();
  }

  function updateSections() {
    document.querySelectorAll('.section').forEach(function (sec) {
      var all = sec.querySelectorAll('.item');
      var done = sec.querySelectorAll('.item.checked, .item.skipped');
      sec.classList.toggle('completed', all.length === done.length);
    });
  }

  // "Hide done": one setting shared by all checklists
  var hideTimer;
  var hideLabel = document.createElement('label');
  hideLabel.className = 'reset-btn';
  hideLabel.innerHTML = '<input type="checkbox"> Hide done';
  var hideBox = hideLabel.firstChild;
  hideBox.checked = localStorage.getItem('checklist-hide-done') === '1';
  hideBox.addEventListener('change', function () {
    localStorage.setItem('checklist-hide-done', hideBox.checked ? '1' : '0');
    applyHide();
  });

  function applyHide() {
    clearTimeout(hideTimer);
    document.querySelectorAll('.item, .section').forEach(function (el) {
      el.classList.toggle('gone', hideBox.checked && el.matches('.checked, .skipped, .completed'));
    });
  }

  function indexesWith(cls) {
    var state = [];
    items.forEach(function (el) {
      if (el.classList.contains(cls)) state.push(id(el));
    });
    return state;
  }

  function save() {
    localStorage.setItem(key, JSON.stringify(indexesWith('checked')));
    localStorage.setItem(skipKey, JSON.stringify(indexesWith('skipped')));
    updateSections();
    // Wait for a pause in tapping, so a second tap can still skip and rows don't move under the finger
    clearTimeout(hideTimer);
    hideTimer = setTimeout(applyHide, 2000);
  }

  // Tap cycles: blank -> checked (packed) -> skipped (not taking) -> blank
  items.forEach(function (el) {
    if (checked.indexOf(id(el)) !== -1) el.classList.add('checked');
    else if (skipped.indexOf(id(el)) !== -1) el.classList.add('skipped');
    el.addEventListener('click', function () {
      if (el.classList.contains('checked')) {
        el.classList.remove('checked');
        el.classList.add('skipped');
      } else if (el.classList.contains('skipped')) {
        el.classList.remove('skipped');
      } else {
        el.classList.add('checked');
      }
      save();
    });
  });
  updateSections();
  applyHide();

  var btn = document.createElement('button');
  btn.textContent = 'Reset';
  btn.className = 'reset-btn';
  btn.addEventListener('click', function () {
    if (!confirm('Reset all items?')) return;
    items.forEach(function (el) { el.classList.remove('checked', 'skipped'); });
    localStorage.removeItem(key);
    localStorage.removeItem(skipKey);
    updateSections();
    applyHide();
  });
  var toolbar = document.createElement('div');
  toolbar.className = 'toolbar';
  toolbar.append(hideLabel, btn);
  document.querySelector('h1').insertAdjacentElement('afterend', toolbar);
})();

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
