/* Kiran & Anju — small enhancements. The page is fully readable without this file. */
(function () {
  'use strict';

  /* ---------- countdown ---------- */
  var box = document.querySelector('.countdown[data-to]');
  if (box) {
    var target = new Date(box.getAttribute('data-to')).getTime();
    var cells = {};
    box.querySelectorAll('[data-unit]').forEach(function (el) { cells[el.getAttribute('data-unit')] = el; });
    var pad = function (n) { return n < 10 ? '0' + n : String(n); };

    var tick = function () {
      var left = target - Date.now();
      if (isNaN(target) || left <= 0) {
        box.classList.add('is-past');
        return false;
      }
      var s = Math.floor(left / 1000);
      cells.d.textContent = Math.floor(s / 86400);
      cells.h.textContent = pad(Math.floor(s % 86400 / 3600));
      cells.m.textContent = pad(Math.floor(s % 3600 / 60));
      cells.s.textContent = pad(s % 60);
      return true;
    };
    if (tick()) {
      var timer = setInterval(function () { if (!tick()) clearInterval(timer); }, 1000);
    }
  }

  /* ---------- background music (play / pause button) ---------- */
  var audio = document.getElementById('bg-music');
  var toggle = document.querySelector('.music-toggle');
  if (audio && toggle) {
    toggle.hidden = false;
    var fade = null;
    /* iOS ignores volume changes, so fade only where it works */
    var canFade = (function () { var a = new Audio(); a.volume = 0.5; return a.volume === 0.5; })();
    var setVolume = function (to, done) {
      clearInterval(fade);
      if (!canFade) { if (done) done(); return; }
      fade = setInterval(function () {
        var v = audio.volume + (to > audio.volume ? 0.05 : -0.05);
        if ((to > audio.volume && v >= to) || (to < audio.volume && v <= to)) {
          audio.volume = to; clearInterval(fade); if (done) done();
        } else { audio.volume = v; }
      }, 60);
    };
    var show = function (on) {
      toggle.setAttribute('aria-pressed', on ? 'true' : 'false');
      toggle.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
    };
    var pausedByUs = false;
    toggle.addEventListener('click', function () {
      toggle.classList.add('was-played');
      if (audio.paused) {
        clearInterval(fade);
        if (canFade) audio.volume = 0;
        var p = audio.play();
        if (p && p.catch) p.catch(function () { show(false); });
        setVolume(0.8);
      } else {
        setVolume(0, function () { audio.pause(); });
      }
    });
    audio.addEventListener('play', function () { show(true); });
    audio.addEventListener('pause', function () { show(false); });
    /* stop when the guest switches apps / tabs, carry on when they come back */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && !audio.paused) { pausedByUs = true; audio.pause(); }
      else if (!document.hidden && pausedByUs) { pausedByUs = false; audio.play().catch(function () {}); }
    });
  }

  /* ---------- reveal on scroll ---------- */
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-in'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });

  /* make sure print / save-as-PDF shows everything */
  window.addEventListener('beforeprint', function () {
    items.forEach(function (el) { el.classList.add('is-in'); });
  });
})();
