/* Plays a scene by itself while it is on screen: parts with data-at="n" get .on at step n, then the scene starts over.
   Nothing runs with reduced motion, in a hidden tab, out of view, or while motion is paused. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const players = new Set();
const scenes = new Set();
let still = false;

const resting = () => still || calm.matches;
export const moving = () => !resting() && !document.hidden;

/** Calls start() and stop() as the host comes into view and motion is allowed. */
export function whileVisible(host, start, stop, threshold = .3) {
  let seen = false;
  let running = false;
  const player = {
    update() {
      const next = seen && moving();
      if (next === running) return;
      running = next;
      if (next) start(); else stop();
    }
  };
  players.add(player);
  new IntersectionObserver(entries => {
    seen = entries.at(-1).isIntersecting;
    player.update();
  }, {threshold}).observe(host);
}

export function sequence(host, {unit = 450, hold = 8, loop = true} = {}) {
  const parts = [...host.querySelectorAll('[data-at]')].map(node => ({node, at: Number(node.dataset.at)}));
  const last = Math.max(...parts.map(part => part.at));
  const typed = new Map([...host.querySelectorAll('[data-type]')].map(node => [node, node.textContent]));
  let step = 0;
  let timer = 0;

  function type(node, shown) {
    const text = typed.get(node);
    const rest = document.createElement('span');
    rest.style.opacity = 0;
    rest.textContent = text.slice(shown);
    node.replaceChildren(text.slice(0, shown), rest);
    if (shown < text.length && shown > 0) setTimeout(() => !resting() && node.classList.contains('on') && type(node, shown + 1), 26);
  }
  function show() {
    for (const {node, at} of parts) {
      const on = at <= step;
      if (typed.has(node) && on !== node.classList.contains('on')) {
        node.classList.toggle('on', on);
        type(node, on ? 1 : 0);
      }
      node.classList.toggle('on', on);
    }
    host.style.setProperty('--step', Math.min(1, step / last).toFixed(3));
  }
  function next() {
    if (!loop && step >= last) return;
    step = step >= last + hold ? 0 : step + 1;
    show();
    timer = setTimeout(next, unit);
  }

  function begin() {
    step = 0;
    // The finished picture goes at once. Fading it out would look like a fault.
    host.classList.add('cut', 'live', 'seq');
    for (const node of typed.keys()) type(node, 0);
    show();
    host.getBoundingClientRect();
    host.classList.remove('cut');
  }
  // Paused or reduced motion shows the finished picture, never a half-drawn one.
  function finish() {
    clearTimeout(timer);
    host.classList.add('live');
    host.classList.remove('seq');
    for (const [node, text] of typed) node.textContent = text;
  }

  if (resting()) finish(); else begin();
  scenes.add({begin, finish});
  whileVisible(host, () => { timer = setTimeout(next, unit); }, () => clearTimeout(timer));
}

function update() {
  document.documentElement.classList.toggle('still', still);
  players.forEach(player => player.update());
}
document.addEventListener('visibilitychange', update);

// Motion was paused, resumed, or changed in the system settings while the page is open.
function change() {
  if (!resting()) scenes.forEach(scene => scene.begin());
  update();
  if (resting()) scenes.forEach(scene => scene.finish());
}
calm.addEventListener('change', change);

export function motionToggle(button) {
  const offer = () => { button.hidden = calm.matches; };
  offer();
  calm.addEventListener('change', offer);
  button.addEventListener('click', () => {
    still = !still;
    button.textContent = still ? 'Play motion' : 'Pause motion';
    change();
  });
}
