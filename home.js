import {mountWorkspaceFiles} from './components/workspace-files.js';
import {motionToggle, moving, sequence, whileVisible} from './components/sequence.js';

const home = document.querySelector('#dodd');
motionToggle(home.querySelector('.still-toggle'));
home.querySelectorAll('[data-sequence]').forEach(scene => {
  sequence(scene, scene.dataset.sequence === 'days' ? {unit: 430, hold: 10} : {unit: 520, hold: 7});
});

/* 1. Work goes on: every beat, one project moves to its next state and a signal runs down its track. */
const tracks = home.querySelector('.tracks');
const slips = [...tracks.querySelectorAll('.slip')];
const wires = [...tracks.querySelectorAll('[data-line]')];
const macron = tracks.querySelector('.hub path');
const states = [
  [['done', 'Work saved'], ['running', 'Agent at work'], ['running', 'Tests running'], ['done', 'Tests pass']],
  [['running', 'Agent at work'], ['done', 'Tests pass'], ['done', 'Work saved'], ['running', 'Next task']],
  [['waiting', 'Waits for you'], ['running', 'Back at work'], ['done', 'Fix is merged'], ['running', 'Agent at work']],
  [['waiting', 'Waits for you'], ['running', 'Back at work'], ['running', 'Tests running'], ['done', 'Work saved']],
  [['done', 'Tests pass'], ['todo', 'Next task ready'], ['running', 'Agent at work'], ['done', 'Docs updated']],
  [['todo', 'Not started'], ['running', 'Reads rules'], ['running', 'Agent at work'], ['waiting', 'Has a question']]
];
const at = states.map(() => 0);
const order = [2, 5, 1, 0, 3, 4];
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
  slip.className = `slip ${state} flash`;
  slip.querySelector('span').textContent = label;
  slip.querySelector('use').setAttribute('href', '#i-' + state);
  wires[index].setAttribute('class', state);
  setTimeout(() => slip.classList.remove('flash'), 900);
  pulses[index].animate([{strokeDashoffset: 9, opacity: 1}, {strokeDashoffset: -91, opacity: 1}], {duration: 700, delay: 120, easing: 'ease-in'});
  macron.animate([{transform: 'translateY(0)'}, {transform: 'translateY(4px)'}, {transform: 'translateY(0)'}], {duration: 380, delay: 780, easing: 'ease-out'});
}
whileVisible(tracks, () => {
  const loop = () => { beatTimer = setTimeout(() => { advance(); loop(); }, 1400); };
  loop();
}, () => clearTimeout(beatTimer));

/* 2. A round of questions to try. Nothing leaves the page. */
const round = home.querySelector('[data-round]');
const questions = [...round.querySelectorAll('[data-q]')];
const send = round.querySelector('[data-send]');
const all = round.querySelector('[data-all]');
const sent = round.querySelector('footer p');
const chosen = question => question.querySelector('[aria-pressed="true"]');
function updateRound() {
  const done = questions.filter(chosen).length;
  round.style.setProperty('--done', done / questions.length);
  round.querySelector('.round-state span').textContent = `${done} of ${questions.length} answered`;
  send.disabled = !done;
}
const choose = button => button.parentNode.querySelectorAll('button').forEach(other => other.setAttribute('aria-pressed', other === button));
round.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const again = 'again' in button.dataset;
  if (button === all) questions.filter(question => !chosen(question)).forEach(question => choose(question.querySelector('[data-recommended]')));
  else if (button === send || again) {
    round.classList.toggle('sent', !again);
    if (again) questions.forEach(question => chosen(question)?.setAttribute('aria-pressed', 'false'));
    all.hidden = send.hidden = !again;
    sent.hidden = again;
    (again ? all : sent.querySelector('button')).focus({preventScroll: true});
  } else if (!round.classList.contains('sent')) choose(button);
  updateRound();
});

/* 3. Two pages of a project, one at a time */
home.querySelectorAll('[data-switch]').forEach(host => {
  const tabs = [...host.querySelectorAll('[role="tab"]')];
  const show = tab => tabs.forEach(other => {
    const on = other === tab;
    other.setAttribute('aria-selected', on);
    other.tabIndex = on ? 0 : -1;
    document.getElementById(other.getAttribute('aria-controls')).hidden = !on;
  });
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => show(tab));
    tab.addEventListener('keydown', event => {
      const step = {ArrowRight: 1, ArrowLeft: -1}[event.key];
      if (!step) return;
      const next = tabs[(index + step + tabs.length) % tabs.length];
      show(next);
      next.focus();
    });
  });
  show(tabs[0]);
});

/* 4. The file tree shows what is inside, and walks through a few files until you take over. */
const previews = {
  'project-profile': ['projects/relay/project.yaml', 'Where the project lives', `version: 1
key: RELAY
name: Relay
status: active
purpose: Accepts events, signs them and delivers them.
knowledge:
  primary: [README.md, AGENTS.md]
repos:
  - id: relay
    remote: example/relay`],
  'project-rules': ['projects/relay/AGENTS.md', 'What every agent has to know here', `# Rules for Relay

- Never log a request body. It holds personal data.
- Never edit an old migration. Add a new one.
- A migration goes out one release before its code.`],
  'mission-record': ['2026-12-14-relay-outbox/README.md', 'The goal and its status', `# Deliver webhooks from an outbox

Status    active
Goal      No event is lost when a
          process stops
Done      The outbox table
Next      Send the first 5 %`],
  'mission-summary': ['2026-12-22-renew-the-lease/summary.md', 'What one session did', `# The lease is renewed

A lease is a lock with an end time. The
dispatcher now renews it every 20 seconds
while a request is open.
200 of 200 runs pass.

Still open: none
Friction: the test needs a slow endpoint`],
  'session-handoff': ['2026-12-21-double-delivery/handoff.md', 'What the next session reads first', `# Handoff: webhooks that are sent twice

Goal      One dispatcher at a time
Found     The lease ends too early
Files     dispatcher/lease.ts
Checked   The test fails 1 time in 40
Open      The lease isn’t renewed yet
Next      Renew it every 20 seconds`],
  tasks: ['tasks/T-0025-fix-the-race.md', 'One file per task', `---
id: T-0025
title: Fix the race between two dispatchers
status: doing
owner: ai
priority: p1
project: RELAY
---

- [x] repeat it with a slow endpoint
- [x] write a test that fails
- [ ] renew the lease while a request is open`],
  lessons: ['vault/lessons/migration-one-release-early/README.md', 'A reminder you approved', `---
type: lesson
title: A migration goes out one release before its code
summary: The old version still runs during a release.
status: active
triggers:
  prompt: [migration]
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
  defaultExpanded: ['content', 'projects', 'relay', 'missions', 'mission', 'mission-sessions', 'first-session', 'second-session', 'vault'],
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
        {id: 'relay', label: 'relay', children: [
          {id: 'project-profile', label: 'project.yaml'},
          {id: 'project-rules', label: 'AGENTS.md'}
        ]}
      ]},
      {id: 'missions', label: 'missions', children: [
        {id: 'mission', label: '2026-12-14-relay-outbox', children: [
          {id: 'mission-record', label: 'README.md'},
          {id: 'mission-sessions', label: 'sessions', children: [
            {id: 'first-session', label: '2026-12-21-double-delivery', children: [{id: 'session-handoff', label: 'handoff.md'}]},
            {id: 'second-session', label: '2026-12-22-renew-the-lease', children: [{id: 'mission-summary', label: 'summary.md'}]}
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
