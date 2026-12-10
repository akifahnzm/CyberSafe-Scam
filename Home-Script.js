(function () {
  'use strict';
  var TOTAL = 12;
  var RULES_NOTE = '';

  var SCEN = [
    { id: 'S004', file: 'scenario-s004.html', title: 'Redelivery fee for a held parcel',
      answer: { q1: 'Suspicious', cues: ['A', 'B'], q3: '1' },
      why: {
        q1: 'You were not expecting a parcel, and the message pushes you to pay through a link, so it is suspicious.',
        cues: 'The real warning signs are A (payment and card details through a link) and B (a 24-hour deadline). A tracking number and the word redelivery can appear in genuine notices, so C and D are not warning signs on their own.',
        q3: 'Opening the courier’s official app or website yourself avoids the link. Paying the fee or forwarding the link would spread the risk.' } },
    { id: 'S005', file: 'scenario-s005.html', title: 'Rider asks you to install a file',
      answer: { q1: 'Suspicious', cues: ['A', 'B'], q3: '2' },
      why: {
        q1: 'A message from an unknown number that asks you to install a file is suspicious.',
        cues: 'The real warning signs are A (an app file to install) and B (an unknown number with no order reference). A friendly greeting and a mention of your address are common in genuine messages, so C and D are not warning signs on their own.',
        q3: 'Do not open the file. Check your order status in the shop’s own app and block the number. Installing it could give an attacker access to your phone, and replying confirms your number is active.' } },
    { id: 'S006', file: 'scenario-s006.html', title: 'Shop order dispatched',
      answer: { q1: 'Routine', cues: [], q3: '0' },
      why: {
        q1: 'You placed this order, the details match, and the message asks nothing of you, so it is routine.',
        cues: 'None of the listed cues is a warning sign. An order number, a delivery estimate, the items and a mention of the app are normal in a genuine dispatch notice. Selecting none is the correct answer.',
        q3: 'Opening Orders in the app you already use is safe if you want to track the parcel. Sharing a card number is never needed, and reporting a genuine message is unnecessary.' } }
  ];

  /* ---------- helpers ---------- */
  var mem = {};
  function load(k, f) { try { var v = localStorage.getItem(k); if (v !== null) return v; } catch (e) {} return mem.hasOwnProperty(k) ? mem[k] : f; }
  function save(k, v) { mem[k] = v; try { localStorage.setItem(k, v); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function find(id) { for (var i = 0; i < SCEN.length; i++) if (SCEN[i].id === id) return SCEN[i]; return null; }
  function emptyDraft() { return { q1: '', cues: [], q3: '', submitted: false, score: 0 }; }
  function getDraft(id) {
    try { var d = JSON.parse(load('csl-s-' + id, 'null')); if (d) return d; } catch (e) {}
    return emptyDraft();
  }
  function putDraft(id, d) { save('csl-s-' + id, JSON.stringify(d)); }
  function hasDraft(d) { return !!(d.q1 || d.q3 !== '' || d.cues.length); }
  function statusOf(d) { return d.submitted ? 'Submitted, score ' + d.score + ' of 3' : (hasDraft(d) ? 'Draft saved' : 'Not started'); }
  function doneCount() { var n = 0; SCEN.forEach(function (s) { if (getDraft(s.id).submitted) n++; }); return n; }
  function firstOpen() { for (var i = 0; i < SCEN.length; i++) if (!getDraft(SCEN[i].id).submitted) return SCEN[i]; return null; }
  function nextAfter(id) {
    var i = SCEN.indexOf(find(id));
    for (var j = i + 1; j < SCEN.length; j++) if (!getDraft(SCEN[j].id).submitted) return SCEN[j];
    return null;
  }

  var page = document.body.getAttribute('data-page');
  var main = document.getElementById('main');

  /* ---------- theme picker ---------- */
  (function () {
    var root = document.documentElement;
    var themeBtn = document.getElementById('theme-btn');
    var themeMenu = document.getElementById('theme-menu');
    var themeLabel = document.getElementById('theme-label');
    var items = Array.prototype.slice.call(themeMenu.querySelectorAll('button'));
    var names = { light: 'Light', dark: 'Dark', contrast: 'High contrast' };
    function applyTheme(t) {
      if (!names[t]) t = 'light';
      root.setAttribute('data-theme', t);
      themeLabel.textContent = names[t];
      items.forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.theme === t)); });
      save('csl-theme', t);
    }
    function openMenu() {
      themeMenu.hidden = false; themeBtn.setAttribute('aria-expanded', 'true');
      var cur = items.filter(function (b) { return b.getAttribute('aria-checked') === 'true'; })[0];
      (cur || items[0]).focus();
    }
    function closeMenu(rf) { themeMenu.hidden = true; themeBtn.setAttribute('aria-expanded', 'false'); if (rf) themeBtn.focus(); }
    themeBtn.addEventListener('click', function () { themeMenu.hidden ? openMenu() : closeMenu(false); });
    items.forEach(function (b) { b.addEventListener('click', function () { applyTheme(b.dataset.theme); closeMenu(true); }); });
    themeMenu.addEventListener('keydown', function (e) {
      var i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === 'Escape') { closeMenu(true); }
      else if (e.key === 'Tab') { closeMenu(false); }
    });
    document.addEventListener('click', function (e) {
      if (!themeMenu.hidden && !themeMenu.contains(e.target) && !themeBtn.contains(e.target)) closeMenu(false);
    });
    applyTheme(load('csl-theme', 'light'));
  })();

  /* ---------- skip link ---------- */
  var skip = document.querySelector('.skip-link');
  if (skip) skip.addEventListener('click', function () { setTimeout(function () { main.focus(); }, 0); });

  /* ---------- Home ---------- */
  function initHome() {
    var started = load('csl-started', 'false') === 'true';
    document.getElementById('done').textContent = doneCount();
    document.getElementById('total').textContent = TOTAL;
    var btn = document.getElementById('start-btn');
    btn.textContent = started ? 'Continue Learning' : 'Start Learning';
    btn.addEventListener('click', function () {
      save('csl-started', 'true');
      var s = firstOpen();
      window.location.href = s ? s.file : 'library.html';
    });
  }

  /* ---------- Library ---------- */
  function initLibrary() {
    SCEN.forEach(function (s) {
      var d = getDraft(s.id);
      var st = document.querySelector('[data-status="' + s.id + '"]');
      var ln = document.querySelector('[data-link="' + s.id + '"]');
      if (st) st.textContent = statusOf(d);
      if (ln && d.submitted) ln.firstChild.nodeValue = 'Review';
    });
  }

  /* ---------- Progress ---------- */
  function initProgress() {
    document.getElementById('done').textContent = doneCount();
    document.getElementById('total').textContent = TOTAL;
    var body = document.getElementById('prog-body');
    function render() {
      var rows = '';
      SCEN.forEach(function (s) {
        var d = getDraft(s.id);
        rows += '<tr><td>' + s.id + '</td><td><a href="' + s.file + '">' + esc(s.title) + '</a></td><td>' +
          (d.submitted ? 'Submitted' : (hasDraft(d) ? 'Draft saved' : 'Not started')) + '</td><td>' +
          (d.submitted ? d.score + ' of 3' : '-') + '</td></tr>';
      });
      body.innerHTML = rows;
      document.getElementById('done').textContent = doneCount();
    }
    render();
    document.getElementById('reset-btn').addEventListener('click', function () {
      SCEN.forEach(function (s) { putDraft(s.id, emptyDraft()); });
      save('csl-started', 'false');
      render();
      document.getElementById('reset-msg').textContent = 'Practice data cleared.';
    });
  }

  /* ---------- Scenario ---------- */
  function initScenario() {
    var id = document.body.getAttribute('data-scenario');
    var sc = find(id);
    var form = document.getElementById('answer');
    var statusEl = document.getElementById('status');
    var d = getDraft(id);

    function labelText(name, value) {
      var inp = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
      return inp ? inp.nextElementSibling.textContent : '';
    }
    function collect() {
      var q1 = form.querySelector('input[name="q1"]:checked');
      var q3 = form.querySelector('input[name="q3"]:checked');
      var cues = Array.prototype.map.call(form.querySelectorAll('input[name="cue"]:checked'), function (i) { return i.value; });
      return { q1: q1 ? q1.value : '', cues: cues, q3: q3 ? q3.value : '', submitted: false, score: 0 };
    }
    function setErr(which, on) {
      var err = document.getElementById('err-' + which), fs = document.getElementById('fs-' + which);
      err.hidden = !on;
      if (on) fs.setAttribute('aria-describedby', 'err-' + which); else fs.removeAttribute('aria-describedby');
    }
    function lock() {
      Array.prototype.forEach.call(form.querySelectorAll('input'), function (i) { i.disabled = true; });
      var sb = document.getElementById('submit-btn'); if (sb && sb.parentNode) sb.parentNode.removeChild(sb);
      statusEl.textContent = 'Status: Submitted. Form locked';
    }
    function showFeedback(dd) {
      var a = sc.answer, w = sc.why;
      var ok1 = dd.q1 === a.q1;
      var ok2 = dd.cues.slice().sort().join() === a.cues.slice().sort().join();
      var ok3 = String(dd.q3) === String(a.q3);
      var mine2 = dd.cues.length ? dd.cues.join(', ') : 'none';
      var right2 = a.cues.length ? a.cues.join(', ') : 'none';
      var nxt = nextAfter(id);
      document.getElementById('fb-slot').innerHTML =
        '<section class="card feedback" aria-labelledby="fb-h"><h2 id="fb-h" tabindex="-1">Feedback</h2>' +
        '<p class="score">Your practice score: ' + dd.score + ' of 3 (this describes your practice in this exercise only)</p>' +
        '<ul class="fb-list">' +
        '<li><strong>1. Suspicious or Routine: ' + (ok1 ? 'Correct.' : 'Not quite.') + '</strong> You chose ' + esc(dd.q1) + '. Best answer: ' + a.q1 + '. ' + esc(w.q1) + '</li>' +
        '<li><strong>2. Cues: ' + (ok2 ? 'Correct.' : 'Not quite.') + '</strong> You chose: ' + mine2 + '. Best answer: ' + right2 + '. ' + esc(w.cues) + '</li>' +
        '<li><strong>3. Next step: ' + (ok3 ? 'Correct.' : 'Not quite.') + '</strong> You chose: ' + esc(labelText('q3', dd.q3)) + '. Best answer: ' + esc(labelText('q3', a.q3)) + '. ' + esc(w.q3) + '</li>' +
        '</ul><div class="fb-actions">' +
        (nxt ? '<a class="btn-primary" href="' + nxt.file + '">Next scenario</a>' : '') +
        '<a class="btn-secondary" href="library.html">Back to Library</a></div></section>';
    }

    /* restore saved draft */
    if (d.q1) { var r1 = form.querySelector('input[name="q1"][value="' + d.q1 + '"]'); if (r1) r1.checked = true; }
    if (d.q3 !== '') { var r3 = form.querySelector('input[name="q3"][value="' + d.q3 + '"]'); if (r3) r3.checked = true; }
    d.cues.forEach(function (c) { var cb = form.querySelector('input[name="cue"][value="' + c + '"]'); if (cb) cb.checked = true; });
    statusEl.textContent = d.submitted ? 'Status: Submitted. Form locked' : (hasDraft(d) ? 'Status: Draft saved' : 'Status: No draft yet');
    if (d.submitted) { lock(); showFeedback(d); }

    form.addEventListener('change', function () {
      if (getDraft(id).submitted) return;
      var nd = collect();
      putDraft(id, nd);
      if (nd.q1) setErr('q1', false);
      if (nd.q3 !== '') setErr('q3', false);
      statusEl.textContent = 'Status: Draft saved';
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (getDraft(id).submitted) return;
      var nd = collect();
      putDraft(id, nd);
      var bad1 = !nd.q1, bad3 = nd.q3 === '';
      setErr('q1', bad1); setErr('q3', bad3);
      if (bad1 || bad3) {
        statusEl.textContent = 'Status: Submit blocked. Choose the required answers. Draft kept';
        var first = form.querySelector(bad1 ? 'input[name="q1"]' : 'input[name="q3"]');
        if (first) first.focus();
        return;
      }
      var a = sc.answer, score = 0;
      if (nd.q1 === a.q1) score++;
      if (nd.cues.slice().sort().join() === a.cues.slice().sort().join()) score++;
      if (String(nd.q3) === String(a.q3)) score++;
      nd.submitted = true; nd.score = score;
      putDraft(id, nd);
      lock();
      showFeedback(nd);
      var h = document.getElementById('fb-h'); if (h) h.focus();
    });
  }

  if (page === 'home') initHome();
  else if (page === 'library') initLibrary();
  else if (page === 'progress') initProgress();
  else if (page === 'scenario') initScenario();
})();
