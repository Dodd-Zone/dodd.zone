(() => {
  const workflow = document.querySelector('#workflow');
  const get = (id) => workflow.querySelector('#' + id);
  const host = get('diagram');
  const play = get('play');
  const previous = get('prev');
  const next = get('next');
  const number = get('number');
  const ticks = Array.from(workflow.querySelectorAll('.ticks i'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 5400;
  let active = 0;
  let timer = 0;

  function updatePlay() {
    const label = timer ? 'Pause' : active === workflowStages.length - 1 ? 'Replay' : 'Play workflow';
    play.setAttribute('aria-label', label);
    play.innerHTML = '<span aria-hidden="true">' + (timer ? 'Ⅱ' : '▶') + '</span> ' + label;
  }

  function stop() {
    clearInterval(timer);
    timer = 0;
    updatePlay();
  }

  function render(animate) {
    const step = workflowStages[active];
    get('stepActor').textContent = step.agent;
    get('stepTitle').textContent = step.title;
    get('stepDetail').textContent = step.detail;
    const source = document.createElement('span');
    source.className = 'mono';
    source.textContent = step.source;
    const evidence = document.createElement('strong');
    evidence.textContent = step.artifact;
    get('stepSource').replaceChildren(source, evidence);
    number.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(workflowStages.length).padStart(2, '0');
    get('activeShort').textContent = step.short + ' · ' + step.artifact;
    previous.setAttribute('aria-disabled', String(active === 0));
    next.setAttribute('aria-disabled', String(active === workflowStages.length - 1));
    ticks.forEach((tick, index) => {
      tick.classList.toggle('seen', index < active);
      tick.classList.toggle('current', index === active);
    });
    drawWorkflow(host, workflowStages, active, animate && !motion.matches, select);
    updatePlay();
  }

  function select(index) {
    stop();
    active = index;
    render(true);
  }

  play.addEventListener('click', () => {
    if (timer) {
      stop();
      return;
    }
    if (active === workflowStages.length - 1) active = 0;
    timer = setInterval(() => {
      active += 1;
      if (active === workflowStages.length - 1) stop();
      render(true);
    }, interval);
    render(true);
  });
  previous.addEventListener('click', () => { if (active > 0) select(active - 1); });
  next.addEventListener('click', () => { if (active < workflowStages.length - 1) select(active + 1); });
  motion.addEventListener('change', () => { if (motion.matches) stop(); render(false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  workflow.querySelector('.outline').addEventListener('toggle', event => { if (event.target.open) stop(); });
  workflow.querySelector('.replaybody').hidden = false;
  workflow.querySelector('.controls').hidden = false;
  workflow.querySelector('.outline').open = false;
  render(false);

  let lastWidth = host.clientWidth;
  const resize = new ResizeObserver(() => {
    const width = host.clientWidth;
    if (width && width !== lastWidth) {
      lastWidth = width;
      drawWorkflow(host, workflowStages, active, false, select);
    }
  });
  resize.observe(host);
})();
