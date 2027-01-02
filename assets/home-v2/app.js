/* Медіа-Пласт — головна: інтерактив без бібліотек */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* мобільне меню */
  var burger = $('#burger'), drawer = $('#drawer');
  if (burger && drawer) {
    burger.addEventListener('click', function () {
      var open = drawer.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.documentElement.classList.toggle('nav-open', open);
    });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) { drawer.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); document.documentElement.classList.remove('nav-open'); }
    });
  }

  /* hero-слайдер */
  var slides = $$('.hero-slide');
  if (slides.length > 1) {
    var dots = $$('.hero-dots button'), idx = 0, timer;
    var show = function (n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('is-on', i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle('is-on', i === idx); d.setAttribute('aria-current', i === idx ? 'true' : 'false'); });
    };
    var auto = function () { clearInterval(timer); timer = setInterval(function () { show(idx + 1); }, 5000); };
    dots.forEach(function (d, i) { d.addEventListener('click', function () { show(i); auto(); }); });
    var hero = $('.hero');
    if (hero) {
      hero.addEventListener('pointerenter', function () { clearInterval(timer); });
      hero.addEventListener('pointerleave', auto);
    }
    show(0); auto();
  }

  /* квіз */
  var quiz = $('#quiz');
  if (quiz) {
    var state = { obj: '', type: '', qty: '' };
    var steps = $$('.quiz-step', quiz);
    var result = $('.quiz-result', quiz);
    var fill = $('.quiz-fill', quiz);
    var cur = 0;
    var render = function () {
      steps.forEach(function (s, i) { s.classList.toggle('is-active', i === cur); });
      if (fill) fill.style.width = Math.round(((cur + (result && !result.hidden ? 1 : 0)) / steps.length) * 100) + '%';
      var rObj = $('.r-obj', quiz), rType = $('.r-type', quiz), rQty = $('.r-qty', quiz);
      if (rObj) rObj.textContent = state.obj || '—';
      if (rType) rType.textContent = state.type || '—';
      if (rQty) rQty.textContent = state.qty || '—';
    };
    quiz.addEventListener('click', function (e) {
      var opt = e.target.closest('[data-opt]');
      if (opt) {
        var stepIdx = steps.indexOf(opt.closest('.quiz-step'));
        state[steps[stepIdx].dataset.key] = opt.dataset.opt;
        opt.parentNode.querySelectorAll('[data-opt]').forEach(function (b) { b.classList.toggle('is-on', b === opt); b.setAttribute('aria-pressed', b === opt ? 'true' : 'false'); });
        cur = Math.min(stepIdx + 1, steps.length);
        render();
        if (cur >= steps.length && result) {
          result.hidden = false;
          result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          var msg = 'Вітаю! Потрібні двері: ' + state.obj + ', ' + state.type + ', ' + state.qty + '. Надішліть, будь ласка, прайс.';
          $$('.quiz-send', quiz).forEach(function (a) {
            var base = a.dataset.base;
            a.href = base + encodeURIComponent(msg);
          });
          var mail = $('.quiz-mail', quiz);
          if (mail) mail.href = 'mailto:' + mail.dataset.mail + '?subject=' + encodeURIComponent('Запит прайсу з сайту') + '&body=' + encodeURIComponent(msg);
        }
        return;
      }
      if (e.target.closest('.quiz-back')) { cur = Math.max(0, cur - 1); render(); }
    });
    render();
  }

  /* галерея: фільтр + лайтбокс */
  var gal = $('#gallery');
  if (gal) {
    var items = $$('.gal-item', gal);
    $$('.gal-filter button', gal).forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.dataset.filter;
        $$('.gal-filter button', gal).forEach(function (x) { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        items.forEach(function (it) { it.hidden = !(f === 'all' || it.dataset.cat === f); });
      });
    });
    var lb = $('.lightbox', gal), lbImg = $('.lightbox img', gal), lbCap = $('.lightbox p', gal), pos = 0;
    var visible = function () { return items.filter(function (i) { return !i.hidden; }); };
    var open = function (it) {
      visible(); pos = visible().indexOf(it);
      lbImg.src = it.dataset.full; lbImg.alt = it.dataset.cap || ''; lbCap.textContent = it.dataset.cap || '';
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    };
    var move = function (d) {
      var v = visible(); if (!v.length) return;
      pos = (pos + d + v.length) % v.length;
      lbImg.src = v[pos].dataset.full; lbImg.alt = v[pos].dataset.cap || ''; lbCap.textContent = v[pos].dataset.cap || '';
    };
    items.forEach(function (it) {
      it.addEventListener('click', function (e) { e.preventDefault(); open(it); });
    });
    if (lb) {
      $('.lb-close', lb).addEventListener('click', function () { lb.close ? lb.close() : lb.removeAttribute('open'); });
      $('.lb-prev', lb).addEventListener('click', function () { move(-1); });
      $('.lb-next', lb).addEventListener('click', function () { move(1); });
      lb.addEventListener('click', function (e) { if (e.target === lb) { lb.close ? lb.close() : lb.removeAttribute('open'); } });
      lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') move(1); if (e.key === 'ArrowLeft') move(-1); });
    }
  }

  /* рік у футері */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
