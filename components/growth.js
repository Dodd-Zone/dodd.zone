/* Curves that grow day by day, again and again while they are on screen. The page holds the finished curves.
   The mouse on a curve shows that day, and the loop waits. With reduced motion nothing moves by itself. */
import {whileVisible} from '/components/sequence.js';

export function growth(host, {seconds = 3, hold = 2.5} = {}) {
  const head = host.querySelector('.growth-day');
  const label = head.querySelector('b');
  const bar = head.querySelector('i');
  const first = Number(head.dataset.first);
  const tiles = [...host.querySelectorAll('[data-values]')].map(node => ({
    values: node.dataset.values.split(' ').map(Number), unit: node.dataset.unit, curve: node.querySelector('.curve'),
    number: node.querySelector('.grown'), dot: node.querySelector('.curve i'), svg: node.querySelector('svg')
  }));
  const last = tiles[0].values.length - 1;
  let frame = 0;
  let start = 0;
  let held = false;

  function show(at) {
    const day = Math.round(at);
    const low = Math.floor(at);
    const share = at / last * 100;
    label.textContent = 'Day ' + (first + day);
    bar.style.width = share + '%';
    for (const {values, unit, number, dot, svg} of tiles) {
      const exact = values[low] + ((values[low + 1] ?? values[low]) - values[low]) * (at - low);
      number.textContent = unit ? (Math.floor(values[day] * 10) / 10).toFixed(1) + ' ' + unit : values[day].toLocaleString('en-US');
      svg.style.clipPath = `inset(-4px ${100 - share}% -4px 0)`;
      dot.style.left = share + '%';
      dot.style.top = 100 - exact / values[last] * 100 + '%';
    }
  }
  function tick(now) {
    start ||= now;
    const gone = (now - start) / 1000;
    if (gone > seconds + hold) start = now;
    if (!held) show(last * Math.min(1, gone > seconds + hold ? 0 : gone / seconds));
    frame = requestAnimationFrame(tick);
  }
  for (const {curve} of tiles) {
    curve.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      held = true;
      const box = curve.getBoundingClientRect();
      show(Math.round(Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)) * last));
    });
    curve.addEventListener('pointerleave', () => {
      if (!held) return;
      held = false;
      start = 0;
      show(last);
    });
  }
  show(last);
  whileVisible(host, () => { start = 0; frame = requestAnimationFrame(tick); }, () => { cancelAnimationFrame(frame); show(last); }, .2);
}
