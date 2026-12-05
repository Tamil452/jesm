(function () {
  // Mobile menu
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('primaryNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // SBU dropdown: opens on hover (desktop) or click; each SBU expands like an accordion
  var dd = document.querySelector('.nav-dd');
  if (dd) {
    var ddToggle = dd.querySelector('.nav-dd-toggle');
    var groupToggles = dd.querySelectorAll('.dd-group-toggle');
    var hoverable = window.matchMedia('(hover: hover) and (min-width: 1041px)');
    var closeTimer;

    function setGroup(btn, open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.getElementById(btn.getAttribute('aria-controls')).hidden = !open;
    }
    function setMenu(open) {
      dd.classList.toggle('open', open);
      ddToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) groupToggles.forEach(function (b) { setGroup(b, false); });
    }

    ddToggle.addEventListener('click', function () {
      // With a mouse, hovering already opened it, so a click shouldn't immediately close it
      setMenu(hoverable.matches ? true : !dd.classList.contains('open'));
    });
    groupToggles.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        groupToggles.forEach(function (b) { setGroup(b, b === btn && open); });
      });
    });
    dd.addEventListener('mouseenter', function () {
      if (!hoverable.matches) return;
      clearTimeout(closeTimer); setMenu(true);
    });
    dd.addEventListener('mouseleave', function () {
      if (!hoverable.matches) return;
      closeTimer = setTimeout(function () { setMenu(false); }, 200);
    });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dd.classList.contains('open')) { setMenu(false); ddToggle.focus(); }
    });
    dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget) && e.relatedTarget) setMenu(false); });
    dd.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

  // Home hero: hovering or focusing a word swaps the image beside it
  var frame = document.getElementById('heroFrame');
  if (frame) {
    var imgs = frame.querySelectorAll('img');
    var caption = document.getElementById('heroCaption');
    var capText = caption.querySelector('span:last-child');
    var defaultText = capText.textContent;
    var words = document.querySelectorAll('.word');

    function show(key, label) {
      imgs.forEach(function (img) { img.classList.toggle('is-on', img.dataset.for === key); });
      words.forEach(function (w) { w.classList.toggle('is-active', w.dataset.p === key); });
      if (key === 'all') { caption.removeAttribute('data-p'); capText.textContent = defaultText; }
      else { caption.setAttribute('data-p', key); capText.textContent = label; }
    }
    words.forEach(function (w) {
      var label = w.querySelector('.word-meta b').textContent;
      w.addEventListener('mouseenter', function () { show(w.dataset.p, label); });
      w.addEventListener('focus', function () { show(w.dataset.p, label); });
    });
    var list = document.querySelector('.words');
    list.addEventListener('mouseleave', function () { show('all'); });
    list.addEventListener('focusout', function (e) { if (!list.contains(e.relatedTarget)) show('all'); });
  }

  // Contact form: saves to a Google Sheet via an Apps Script web app (see google-sheet/Code.gs).
  // Paste the deployed /exec URL below; while empty, the form falls back to opening the email app.
  var SHEET_URL = 'https://script.google.com/macros/s/AKfycbxt9ATEN98XZdWFaSIlpMuTfXTe4xcGZ8ltR64elIxLDB4tAXeDwdRfgJrxVJIfcWX6DA/exec';
  var form = document.getElementById('contactForm');
  if (form) {
    var note = document.getElementById('cf-note');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var message = form.message.value.trim();
      var interest = form.interest.value || 'Not specified';
      if (!name || !email || !message || !form.email.checkValidity()) {
        note.textContent = 'Add your name, a valid email and a message, then send again.';
        (!name ? form.name : (!email || !form.email.checkValidity()) ? form.email : form.message).focus();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      var fallback = function () {
        var body = 'Name: ' + name + '\nEmail: ' + email + '\nInterested in: ' + interest + '\n\n' + message;
        window.location.href = 'mailto:support@jesm.co.in?subject=' +
          encodeURIComponent('Consultation request from ' + name) + '&body=' + encodeURIComponent(body);
        note.textContent = 'Your email app should open with the message ready to send.';
      };
      if (!SHEET_URL) { fallback(); return; }
      btn.disabled = true;
      note.textContent = 'Sending…';
      // Apps Script web apps don't send CORS headers, so use no-cors and treat a completed request as sent.
      fetch(SHEET_URL, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({
        name: name, email: email, interest: interest, message: message }) })
        .then(function () { form.reset(); note.textContent = 'Thank you! We have received your message and will be in touch soon.'; })
        .catch(function () { fallback(); })
        .then(function () { btn.disabled = false; });
    });
  }
})();
