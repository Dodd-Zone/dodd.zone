import {mountWorkspaceFiles} from './components/workspace-files.js';
import {motionToggle, moving, sequence, whileVisible} from './components/sequence.js';

const home = document.querySelector('#dodd');
motionToggle(home.querySelector('.still-toggle'));
home.querySelectorAll('[data-sequence]').forEach(scene => {
  sequence(scene, scene.dataset.sequence === 'days' ? {unit: 430, hold: 10} : {unit: 520, hold: 7});
});

/* 1. The projects line up, then the work goes on: every beat, one project moves to its next state. */
const tracks = home.querySelector('.tracks');
const slips = [...tracks.querySelectorAll('.slip')];
const wires = [...tracks.querySelectorAll('[data-line]')].sort((a, b) => a.dataset.line - b.dataset.line);
const macron = tracks.querySelector('.mark path');
const states = [
  [['done', 'Handoff saved'], ['running', 'Agent at work'], ['running', 'Tests running'], ['done', 'Tests pass']],
  [['running', 'Agent at work'], ['done', 'Tests pass'], ['done', 'Handoff saved'], ['running', 'Next task']],
  [['waiting', 'Waits for you'], ['running', 'Answered, goes on'], ['done', 'Fix is merged'], ['running', 'Agent at work']],
  [['done', 'Release checked'], ['running', 'Writes the notes'], ['waiting', 'Notes to approve'], ['done', 'Notes approved']],
  [['todo', 'Not started'], ['running', 'Reads the rules'], ['running', 'Agent at work'], ['done', 'First task done']],
  [['running', 'Tests running'], ['waiting', 'Has a question'], ['running', 'Answered, goes on'], ['done', 'Tests pass']],
  [['done', 'Docs updated'], ['todo', 'Next task ready'], ['running', 'Agent at work'], ['done', 'Handoff saved']]
];
const at = states.map(() => 0);
const order = [2, 4, 1, 5, 0, 3, 6];
let beat = 0;
let beatTimer = 0;

const pulses = wires.map(wire => {
  const pulse = wire.cloneNode();
  pulse.removeAttribute('data-line');
  pulse.setAttribute('class', 'pulse');
  pulse.setAttribute('pathLength', '100');
  pulse.style.strokeDasharray = '9 200';
  wire.parentNode.append(pulse);
  return pulse;
});

function advance() {
  const index = order[beat++ % order.length];
  at[index] = (at[index] + 1) % states[index].length;
  const [state, label] = states[index][at[index]];
  const slip = slips[index];
  macron.animate([{transform: 'translateY(0)'}, {transform: 'translateY(4px)'}, {transform: 'translateY(0)'}], {duration: 380, easing: 'ease-out'});
  pulses[index].animate(
    [{strokeDashoffset: 9, opacity: 1}, {strokeDashoffset: -91, opacity: 1}],
    {duration: 620, delay: 120, easing: 'cubic-bezier(.4, 0, .6, 1)'}
  ).finished.then(() => {
    wires[index].setAttribute('class', state);
    slip.className = 'slip flash ' + state;
    slip.querySelector('use').setAttribute('href', '#i-' + state);
    const text = slip.querySelector('span');
    text.textContent = label;
    text.animate([{opacity: 0, transform: 'translateY(9px)'}, {opacity: 1, transform: 'none'}], {duration: 260, easing: 'ease-out'});
    setTimeout(() => slip.classList.remove('flash'), 700);
  }).catch(() => {});
}

document.fonts.ready.then(() => setTimeout(() => {
  tracks.classList.add('lined');
  whileVisible(tracks, () => {
    const loop = () => { beatTimer = setTimeout(() => { advance(); loop(); }, 1250); };
    loop();
  }, () => clearTimeout(beatTimer));
}, moving() ? 1300 : 0));

/* 3. Example question list. The last question arrives while you look. */
const queue = home.querySelector('[data-queue]');
const list = queue.querySelector('ul');
const count = queue.querySelector('.queue-count');
const empty = queue.querySelector('.queue-empty');
const original = list.innerHTML;
const late = list.querySelector('.late');
function updateQueue() {
  const open = list.querySelectorAll('li:not(.answered, [hidden])').length;
  count.innerHTML = open ? `<b>${open}</b> waiting` : 'All answered';
  count.classList.toggle('clear', !open);
  empty.hidden = open > 0;
}
if (moving()) {
  // Keep the row's height, so nothing below jumps when it arrives.
  late.style.visibility = 'hidden';
  count.innerHTML = '<b>2</b> waiting';
  const arrival = new IntersectionObserver(entries => {
    if (!entries.at(-1).isIntersecting) return;
    arrival.disconnect();
    setTimeout(() => {
      late.style.visibility = '';
      late.classList.add('arrives');
      updateQueue();
    }, 1500);
  }, {threshold: .6});
  arrival.observe(queue);
}
queue.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.closest('.queue-empty')) {
    list.innerHTML = original;
    updateQueue();
    list.querySelector('.options button').focus({preventScroll: true});
    return;
  }
  const given = document.createElement('span');
  given.className = 'given';
  given.innerHTML = '<svg aria-hidden="true"><use href="#i-done"/></svg>';
  given.append(button.textContent);
  button.closest('li').classList.add('answered');
  button.closest('.options').replaceChildren(given);
  updateQueue();
  (list.querySelector('.options button') || empty.querySelector('button')).focus({preventScroll: true});
});

/* 4. The file tree shows what is inside, and walks through a few files until you take over. */
const previews = {
  'project-profile': ['projects/orbit/project.yaml', 'Where the project lives', `version: 1
key: ORB
name: Orbit
status: active
purpose: Online shop and checkout.
aliases: [shop, checkout]
knowledge:
  primary: [README.md, rules.md]
repos:
  - id: orbit
    remote: example/orbit`],
  'project-rules': ['projects/orbit/rules.md', 'What every agent has to know here', `# Rules for Orbit

- Test every currency before a change to prices.
- Never edit an old migration. Add a new one.
- Release notes name every migration.`],
  'mission-record': ['missions/2026-12-checkout/README.md', 'The goal and its status', `# A checkout without surprises

Status    active
Goal      Totals are right in every currency
Done      Cart total
Next      Refunds, then invoices`],
  'mission-summary': ['sessions/12-15-refunds/summary.md', 'What one session did', `# Refund rounding

Refunds in yen now round to whole amounts.
48 of 48 tests pass.

Still open: none
Friction: the test data had no yen order`],
  'session-handoff': ['sessions/12-14-checkout/handoff.md', 'What the next session reads first', `# Handoff: checkout rounding

Goal      Totals are right in every currency
Changed   Cart total rounds per currency
Files     cart/total.ts, cart/total.test.ts
Checked   47 of 48 tests pass
Open      Refunds in yen still round wrong
Next      Fix the refund case, then run all tests`],
  tasks: ['tasks/T-0042-fix-refund-rounding.md', 'One file per task', `---
id: T-0042
title: Fix refund rounding
status: todo
owner: ai
priority: p2
project: ORB
---

- [x] cart total
- [ ] refunds in yen`],
  lessons: ['vault/lessons/release-notes-migrations/README.md', 'A reminder you approved', `---
type: lesson
title: Release notes name every migration
summary: Check for migrations before you write release notes.
status: active
triggers:
  prompt: ["release notes"]
---`],
  instructions: ['CLAUDE.md', 'What agents read when they open the workspace', `# My workspace

- Look up the project first, then open its repo.
- Read the last handoff before you continue work.
- Ask questions that can wait in the dashboard.`],
  settings: ['dodd.config.yaml', 'What runs, and when', `jobs:
  lessons-intake:
    enabled: true
  release-check:
    enabled: true
  dodd-improve-weekly:
    enabled: false`]
};
const path = home.querySelector('[data-preview-path]');
const note = home.querySelector('[data-preview-note]');
const code = home.querySelector('[data-preview]');
const host = home.querySelector('[data-workspace-files]');
const tree = mountWorkspaceFiles(host, {
  defaultExpanded: ['content', 'projects', 'orbit', 'missions', 'mission', 'mission-sessions', 'vault'],
  defaultSelected: 'session-handoff',
  onSelect(item) {
    const preview = previews[item.id];
    if (!preview) return;
    [path.textContent, note.textContent] = preview;
    code.replaceChildren(...preview[2].split('\n').map((line, index) => {
      const row = document.createElement('span');
      row.style.setProperty('--n', index);
      if (/^(#|title:|name:)/.test(line)) row.className = 'strong';
      row.textContent = line;
      return row;
    }));
  },
  items: [
    {id: 'content', label: 'content', children: [
      {id: 'projects', label: 'projects', children: [
        {id: 'orbit', label: 'orbit', children: [
          {id: 'project-profile', label: 'project.yaml'},
          {id: 'project-rules', label: 'rules.md'}
        ]}
      ]},
      {id: 'missions', label: 'missions', children: [
        {id: 'mission', label: '2026-12-checkout', children: [
          {id: 'mission-record', label: 'README.md'},
          {id: 'mission-sessions', label: 'sessions', children: [
            {id: 'session-handoff', label: '12-14-checkout/handoff.md'},
            {id: 'mission-summary', label: '12-15-refunds/summary.md'}
          ]}
        ]}
      ]},
      {id: 'tasks', label: 'tasks'},
      {id: 'vault', label: 'vault', children: [{id: 'lessons', label: 'lessons'}]}
    ]},
    {id: 'instructions', label: 'CLAUDE.md'},
    {id: 'settings', label: 'dodd.config.yaml'}
  ]
});
const tour = ['project-profile', 'project-rules', 'session-handoff', 'mission-summary', 'tasks', 'lessons', 'settings'];
let stop = 2;
let tourTimer = 0;
let touring = true;
whileVisible(home.querySelector('.files-window'), () => {
  const loop = () => {
    tourTimer = setTimeout(() => {
      if (!touring) return;
      tree.show(tour[++stop % tour.length]);
      loop();
    }, 3000);
  };
  loop();
}, () => clearTimeout(tourTimer));
for (const type of ['pointerdown', 'keydown']) host.addEventListener(type, () => { touring = false; }, {once: true});
