import {mountWorkspaceFiles} from './components/workspace-files.js';

const map = document.querySelector('.workspace-map');
const wires = map.querySelector('.workspace-wires');
const inputs = [...map.querySelectorAll('.map-harnesses li')];
const outcomeList = map.querySelector('.map-outcomes');
const core = map.querySelector('.map-core');
const lanes = new URLSearchParams(location.search).get('diagram') !== 'hub';
if (!lanes) {
  delete map.dataset.layout;
  outcomeList.querySelectorAll('.outcome-lane-label').forEach(label => label.remove());
  for (const action of ['rules', 'work', 'handoff', 'lessons', 'proposals', 'skills']) {
    outcomeList.append(outcomeList.querySelector(`[data-action="${action}"]`));
  }
}
const outputs = [...outcomeList.querySelectorAll('[data-action]')];
const workspaceItems = [
  {id: 'content', label: 'content', detail: 'Local project records, work and guidance.', children: [
    {id: 'projects', label: 'projects', detail: 'Registered checkouts, scoped project rules and knowledge.', actions: ['rules'], children: [
      {id: 'project-profile', label: 'project.yaml', detail: 'Project metadata. Each registered project can have its own manifest.', actions: ['rules']}
    ]},
    {id: 'missions', label: 'missions', detail: 'Project outcomes and linked sessions.', actions: ['work', 'handoff'], children: [
      {id: 'mission-record', label: 'README.md', detail: 'Each mission keeps its goal and status in its README.', actions: ['work']},
      {id: 'mission-sessions', label: 'sessions', detail: 'Saved sessions linked to the mission.', actions: ['handoff'], children: [
        {id: 'mission-summary', label: 'summary.md', detail: 'A session summary records outcomes, checks and open work.', actions: ['handoff']}
      ]}
    ]},
    {id: 'roadmaps', label: 'roadmaps', detail: 'Workstreams, dependency links and progress.', actions: ['work'], children: [
      {id: 'roadmap-record', label: 'roadmap.yaml', detail: 'A roadmap manifest connects workstreams and dependencies.', actions: ['work']}
    ]},
    {id: 'tasks', label: 'tasks', detail: 'Task status, scope and linked work.', actions: ['work'], children: [
      {id: 'task-settings', label: 'settings.yaml', detail: 'Workspace task settings and project references.', actions: ['work']}
    ]},
    {id: 'meta', label: 'meta', detail: 'Workspace operations and standalone sessions.', actions: ['handoff'], children: [
      {id: 'sessions', label: 'sessions', detail: 'Summaries and handoffs outside a linked mission or initiative.', actions: ['handoff'], children: [
        {id: 'session-handoff', label: 'handoff.md', detail: 'Save the next action and relevant links for a new session.', actions: ['handoff']}
      ]}
    ]},
    {id: 'vault', label: 'vault', detail: 'Saved knowledge and lessons.', actions: ['rules', 'lessons'], children: [
      {id: 'lessons', label: 'lessons', detail: 'Approved guidance surfaced by matching hooks.', actions: ['lessons', 'proposals'], children: [
        {id: 'lesson-record', label: 'README.md', detail: 'Each approved lesson has its own folder and README.', actions: ['lessons', 'proposals']}
      ]}
    ]}
  ]},
  {id: 'instructions', label: 'CLAUDE.md', detail: 'Workspace instructions and imports.', actions: ['rules', 'skills']},
  {id: 'settings', label: 'dodd.config.yaml', detail: 'Workspace settings, including modules and jobs.'}
];
const guideRoutes = {
  rules: ['/docs/#context', 'Project context'],
  work: ['/docs/#plan', 'Tasks and roadmaps'],
  handoff: ['/docs/#handoffs', 'Session handoffs'],
  lessons: ['/docs/#lessons', 'Lessons and proposals'],
  proposals: ['/docs/#lessons', 'Lessons and proposals'],
  skills: ['/docs/#context', 'Agent skills and context']
};
const guideLink = document.createElement('a');
guideLink.className = 'map-guide link-text';
guideLink.hidden = true;
core.append(guideLink);
let activeActions = [];
let isVisible = false;

mountWorkspaceFiles(map.querySelector('[data-workspace-files]'), {
  items: workspaceItems,
  defaultExpanded: ['content'],
  defaultSelected: 'projects',
  onSelect(item) {
    activeActions = item.actions ?? [];
    for (const action of outputs) action.toggleAttribute('data-related', activeActions.includes(action.dataset.action));
    const guide = guideRoutes[activeActions[0]];
    guideLink.hidden = !guide;
    if (guide) [guideLink.href, guideLink.textContent] = guide;
    requestAnimationFrame(drawWorkspaceRoutes);
  }
});

function drawWorkspaceRoutes() {
  const area = wires.getBoundingClientRect();
  const center = core.getBoundingClientRect();
  const mobile = getComputedStyle(map).gridTemplateColumns.split(' ').length === 1;
  const middleX = center.x + center.width / 2 - area.x;
  const connectors = [];
  const curves = (fromX, fromY, toX, toY) => {
    const middle = (fromX + toX) / 2;
    return `M ${fromX} ${fromY} C ${middle} ${fromY} ${middle} ${toY} ${toX} ${toY}`;
  };
  const safeY = (index, count) => center.y + (index + 1) / (count + 1) * center.height - area.y;
  const innerX = (r, index) => (index % 2 === 0 ? r.right : r.left) - area.x;

  inputs.forEach((node, index) => {
    const r = node.getBoundingClientRect();
    const y = r.y + r.height / 2 - area.y;
    const path = mobile
      ? `M ${innerX(r, index)} ${y} H ${middleX} V ${center.y - area.y - 4}`
      : curves(r.right - area.x, y, center.left - area.x - 4, safeY(index, inputs.length));
    connectors.push({path, direction: 'incoming', index});
  });
  outputs.forEach((node, index) => {
    if (lanes && !mobile && index % 2 !== 0) return;
    const r = node.getBoundingClientRect();
    const y = r.y + r.height / 2 - area.y;
    const side = index % 2 === 0 ? 1 : -1;
    const path = mobile
      ? `M ${middleX} ${center.bottom - area.y} V ${y} H ${innerX(r, index) + side * 4}`
      : curves(center.right - area.x, safeY(index, outputs.length), r.left - area.x - 4, y);
    const active = activeActions.includes(node.dataset.action)
      || (lanes && !mobile && activeActions.includes(outputs[index + 1]?.dataset.action));
    connectors.push({path, direction: 'outgoing', index, active});
  });

  wires.setAttribute('viewBox', `0 0 ${area.width} ${area.height}`);
  wires.innerHTML = '<defs><marker id="workspace-port" viewBox="0 0 8 8" refX="4" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse"><circle class="map-port" cx="4" cy="4" r="2.25"/></marker></defs>'
    + connectors.map(({path, active}) => `<path class="map-wire" ${active ? 'data-related' : ''} d="${path}" marker-end="url(#workspace-port)"/>`).join('')
    + connectors.map(({path, direction, index}) => `<path class="map-pulse ${direction}" d="${path}" pathLength="100" style="--slot:${index}"/>`).join('');
}

const resize = new ResizeObserver(drawWorkspaceRoutes);
[map, core, ...inputs, ...outputs].forEach(node => resize.observe(node));
function updateMapMotion() {
  map.toggleAttribute('data-running', isVisible && !document.hidden);
}
new IntersectionObserver(([entry]) => {
  isVisible = entry.isIntersecting;
  updateMapMotion();
}, {threshold: .05}).observe(map);
document.addEventListener('visibilitychange', updateMapMotion);
