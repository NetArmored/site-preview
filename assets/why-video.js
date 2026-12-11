/* Home only: Why You Need Us. One cut, click to play, scan handoff after a real ending. */
(function () {
  'use strict';
  var video = document.getElementById('why-video');
  var end = document.getElementById('why-end');
  if (!video || !end) return;

  var countEl = end.querySelector('[data-count]');
  var labelEl = end.querySelector('[data-label]');
  var live = end.querySelector('[data-live]');
  var bar = end.querySelector('[data-bar]');
  var cta = end.querySelector('a[href]');
  var SECONDS = 3;
  var timer = null;
  var errored = false;
  var played = false;
  var redirecting = false;
  var narrowQuery = window.matchMedia('(max-width: 760px)');

  function fileName(url) {
    return String(url || '').split('/').pop().split('?')[0];
  }

  function chosen(attr) {
    return video.getAttribute(narrowQuery.matches ? attr + '-sm' : attr);
  }

  function selectCut() {
    if (!video.paused || !end.hidden) return;
    var poster = chosen('data-poster');
    if (poster && fileName(video.poster) !== fileName(poster)) video.poster = poster;
    var next = chosen('data-src');
    if (!next || fileName(video.currentSrc || video.src) === fileName(next)) return;
    errored = false;
    video.setAttribute('preload', 'metadata');
    video.src = next;
  }

  function clearTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function hideEnd() {
    clearTimer();
    end.hidden = true;
    video.controls = true;
    if (live) live.textContent = '';
  }

  function goScan() {
    if (redirecting || end.hidden || errored || video.error) return;
    redirecting = true;
    clearTimer();
    if (cta) cta.click();
  }

  function paint(left) {
    if (countEl) countEl.textContent = String(left);
    var text = 'Continuing in ' + left + (left === 1 ? ' second' : ' seconds');
    if (labelEl) labelEl.textContent = text;
    if (live) live.textContent = text + '. Get your free Business Scan, watch again, or cancel.';
    if (bar) bar.style.width = ((left / SECONDS) * 100) + '%';
  }

  function showEnd() {
    if (!end.hidden || errored || video.error || !played) return;
    if (!isFinite(video.duration) || video.duration <= 0) return;
    if (video.currentTime < video.duration - 0.75) return;
    end.hidden = false;
    video.controls = false;
    var left = SECONDS;
    paint(left);
    try { end.focus({ preventScroll: true }); } catch (err) { end.focus(); }
    timer = setInterval(function () {
      left -= 1;
      if (left <= 0) {
        clearTimer();
        if (bar) bar.style.width = '0%';
        if (live) live.textContent = 'Opening your free Business Scan.';
        goScan();
      } else {
        paint(left);
      }
    }, 1000);
  }

  selectCut();
  if (narrowQuery.addEventListener) narrowQuery.addEventListener('change', selectCut);

  video.addEventListener('playing', function () {
    played = true;
    errored = false;
    if (!end.hidden && video.currentTime < (video.duration || 0) - 0.5) hideEnd();
  });

  video.addEventListener('error', function () {
    errored = true;
    hideEnd();
  });

  video.addEventListener('ended', function () {
    if (errored || video.error) return;
    showEnd();
  });

  end.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-why]');
    if (!btn) return;
    var action = btn.getAttribute('data-why');
    if (action === 'cancel') {
      hideEnd();
      video.focus();
    } else if (action === 'replay') {
      hideEnd();
      errored = false;
      redirecting = false;
      try { video.currentTime = 0; } catch (err) {}
      var pending = video.play();
      if (pending && pending.catch) pending.catch(function () {});
    }
  });

  if (cta) {
    cta.addEventListener('click', function () {
      redirecting = true;
      clearTimer();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !end.hidden) {
      hideEnd();
      video.focus();
    }
  });
})();
