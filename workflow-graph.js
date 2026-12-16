const workflowGlyphs = [
  '<path d="M3 7h18M3 12h18M3 17h12M17 17h4"/>',
  '<path d="M3 7a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  '<path d="m9 5-6 7 6 7m6-14 6 7-6 7m-2-15-2 16"/>',
  '<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8"/>',
  '<path d="m3 7 2 2 4-4m3 2h9M3 17l2 2 4-4m3 2h9"/>',
  '<path d="M20 10a8 8 0 1 0-2 8m2-13v5h-5M10 10l2 2 4-4"/>',
  '<path d="M12 3 4 6v5c0 5 4 8 8 10 4-2 8-5 8-10V6l-8-3Z"/><path d="m8 12 3 3 5-6"/>',
  '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5Zm0 0v5h5M9 12h6m-6 4h4"/>'
];

const wideGraph = {
  size: [1024, 356],
  centers: [[89, 174], [249, 174], [412, 174], [579, 107], [579, 243], [750, 174], [927, 107], [927, 243]],
  routes: [
    ['M89 174H174', 1],
    ['M249 174H337', 2],
    ['M412 174H480Q492 174 492 162V119Q492 107 504 107', 3],
    ['M412 174H480Q492 174 492 186V231Q492 243 504 243', 4],
    ['M579 107H651Q662 107 662 119V162Q662 174 674 174', 5],
    ['M579 243H651Q662 243 662 231V186Q662 174 674 174', 5],
    ['M750 174H828Q839 174 839 162V119Q839 107 851 107', 6],
    ['M750 174H828Q839 174 839 186V231Q839 243 851 243', 7],
    ['M927 107V217', 7],
    ['M750 148V65Q750 52 737 52H425Q412 52 412 65V148', 5, true],
    ['M927 81V67Q927 52 912 52H750', 6, true, true],
    ['M927 269V300Q927 313 914 313H102Q89 313 89 300V202', 7, true]
  ]
};

const narrowGraph = {
  size: [320, 574],
  centers: [[160, 31], [160, 96], [160, 161], [88, 248], [232, 248], [160, 334], [160, 409], [160, 501]],
  routes: [
    ['M160 53V74', 1],
    ['M160 118V139', 2],
    ['M160 183V194Q160 201 153 201H96Q88 201 88 209V226', 3],
    ['M160 183V194Q160 201 167 201H224Q232 201 232 209V226', 4],
    ['M88 270V282Q88 291 97 291H151Q160 291 160 300V312', 5],
    ['M232 270V282Q232 291 223 291H169Q160 291 160 300V312', 5],
    ['M160 356V387', 6],
    ['M160 431V479', 7],
    ['M224 334H278Q291 334 291 347V488Q291 501 278 501H244', 7],
    ['M85 334H40Q28 334 28 322V173Q28 161 40 161H83', 5, true],
    ['M232 409H293Q307 409 307 395V175Q307 161 293 161H237', 6, true],
    ['M160 523V536Q160 549 147 549H22Q10 549 10 537V43Q10 31 22 31H83', 7, true]
  ]
};

function drawWorkflow(host, steps, active, animated, choose) {
  const compact = host.clientWidth < 690;
  const { size, centers, routes } = compact ? narrowGraph : wideGraph;
  const [width, height] = size;
  let diagram = host.querySelector('.work-map');
  if (!diagram || diagram.dataset.compact !== String(compact)) {
    const focusStage = host.contains(document.activeElement) ? document.activeElement.dataset.stage : undefined;
    diagram = document.createElement('div');
    diagram.className = 'work-map';
    diagram.dataset.compact = String(compact);
    diagram.style.setProperty('--diagram-height', height + 'px');
    diagram.innerHTML = '<svg class="work-wires" viewBox="0 0 ' + width + ' ' + height + '" preserveAspectRatio="none" aria-hidden="true">'
      + '<defs><marker id="route-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1 5 3 1 5" /></marker></defs>'
      + routes.map(([path, , loop, hidden], index) => '<path d="' + path + '" data-route="' + index + '"'
        + (loop ? ' class="loop-wire" marker-end="url(#route-arrow)"' : '')
        + (hidden ? ' data-idle-hidden="true"' : '') + '/>').join('') + '</svg>'
      + '<span class="mono wire-caption iterate">↺ Iterate on findings</span><span class="mono wire-caption carry">↳ Carry records into the next session</span>';
    steps.forEach((step, index) => {
      const node = document.createElement('button');
      node.type = 'button';
      node.className = 'work-node';
      node.dataset.stage = String(index);
      node.style.left = centers[index][0] / width * 100 + '%';
      node.style.top = centers[index][1] / height * 100 + '%';
      node.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + workflowGlyphs[index]
        + '</svg><span><b></b><small aria-hidden="true">' + String(index + 1).padStart(2, '0') + '</small></span>';
      node.querySelector('b').textContent = step.short;
      diagram.append(node);
    });
    host.replaceChildren(diagram);
    if (focusStage !== undefined) diagram.querySelector('[data-stage="' + focusStage + '"]')?.focus({preventScroll:true});
  }
  diagram.querySelectorAll('[data-route]').forEach((wire, index) => {
    const [, target, loop] = routes[index];
    const state = target === active ? 'current' : target < active && !loop ? 'complete' : 'upcoming';
    if (wire.dataset.state === state && animated) return;
    wire.getAnimations().forEach(animation => animation.cancel());
    wire.dataset.state = state;
    if (state === 'current' && animated) {
      const length = wire.getTotalLength();
      wire.animate([
        { strokeDasharray: length + ' ' + length, strokeDashoffset: length },
        { strokeDasharray: length + ' ' + length, strokeDashoffset: 0 }
      ], { duration: 650, easing: 'ease-out' });
    }
  });
  const nodes = Array.from(diagram.querySelectorAll('button'));
  nodes.forEach((node, index) => {
    node.dataset.state = index === active ? 'current' : index < active ? 'complete' : 'upcoming';
    if (index === active) node.setAttribute('aria-current', 'step');
    else node.removeAttribute('aria-current');
    node.onclick = () => choose(index);
    node.onkeydown = event => {
      const moves = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      let target;
      if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = nodes.length - 1;
      else if (Object.hasOwn(moves, event.key)) target = Math.max(0, Math.min(nodes.length - 1, index + moves[event.key]));
      if (target === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      nodes[target].focus();
    };
  });
}
