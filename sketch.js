/* 下絵の動く所: 日めくりと、回る輪 */
(function () {
  'use strict';
  var d = new Date(), hi = document.querySelector('.sk-hi');
  hi.querySelector('[data-ym]').textContent = d.getMonth() + 1 + '月';
  hi.querySelector('[data-d]').textContent = d.getDate();
  hi.querySelector('[data-w]').textContent = '日月火水木金土'[d.getDay()] + '曜日';
  if (!d.getDay()) hi.classList.add('is-red');
  var g = document.querySelector('.sk-wheel g'), at = 0;
  document.querySelector('.sk-atsumari .lv-btn').addEventListener('click', function () {
    at += 1080 + Math.floor(Math.random() * 360);
    g.style.transition = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'none' : 'transform 3.2s cubic-bezier(.12,.7,.1,1)';
    g.style.transform = 'rotate(' + at + 'deg)';
  });
})();
