// WorkspaceFiles adapted from the supplied component. See workspace-files.LICENSE.txt.
const chevron = '<path d="M6 3.5 10.5 8 6 12.5"/>';
const folder = '<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.8l1.4 1.5h4.8A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5Z"/>';
const openFolder = '<path d="M2 11.5v-7A1.5 1.5 0 0 1 3.5 3h2.8l1.4 1.5h4A1.5 1.5 0 0 1 13.2 6v.7M2 11.5 3.6 7.6A1 1 0 0 1 4.5 7h9.2a.7.7 0 0 1 .6 1l-1.6 4a1.5 1.5 0 0 1-1.4 1H3.5A1.5 1.5 0 0 1 2 11.5Z"/>';
const file = '<path d="M4 2h5l3 3v8.5a.5.5 0 0 1-.5.5h-7a.5.5 0 0 1-.5-.5Z M9 2v3h3"/>';
const icon = (path, width) => `<svg viewBox="0 0 16 16" width="${width}" height="${width}" fill="none" stroke="currentColor" stroke-width="${width === 12 ? 1.6 : 1.3}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

export function mountWorkspaceFiles(host, {items, defaultExpanded = [], defaultSelected, onSelect}) {
  const entries = new Map();
  function index(nodes, parent, depth) {
    nodes.forEach((item, position) => {
      if (entries.has(item.id)) throw new Error('Duplicate workspace file ID: ' + item.id);
      entries.set(item.id, {item, parent, depth, position: position + 1, total: nodes.length});
      if (item.children) index(item.children, item.id, depth + 1);
    });
  }
  index(items, null, 1);

  host.innerHTML = '<div class="workspace-files-title">Workspace files</div><ul class="tv" role="tree" aria-label="Workspace files" data-guides></ul><div class="workspace-files-status" aria-live="polite"></div>';
  const tree = host.querySelector('.tv');
  const status = host.querySelector('.workspace-files-status');
  const opened = new Set(defaultExpanded);
  const rows = new Map();
  let selected = defaultSelected;
  let focused = selected;
  let typed = '';
  let typedAt = 0;

  const visible = () => [...rows.values()].filter(row => !row.hidden && !entries.get(row.dataset.id).item.disabled);
  const branch = item => Array.isArray(item.children);
  const isVisible = entry => !entry.parent || (opened.has(entry.parent) && isVisible(entries.get(entry.parent)));

  for (const entry of entries.values()) {
    const {item, depth, position, total} = entry;
    const row = document.createElement('li');
    row.className = 'tv-item';
    row.dataset.id = item.id;
    row.setAttribute('role', 'treeitem');
    row.setAttribute('aria-level', depth);
    row.setAttribute('aria-posinset', position);
    row.setAttribute('aria-setsize', total);
    if (item.disabled) row.setAttribute('aria-disabled', 'true');
    row.innerHTML = '<span class="tv-row"><span class="tv-guides" aria-hidden="true"></span><span class="tv-chev" aria-hidden="true"></span><span class="tv-icon" aria-hidden="true"></span><span class="tv-label"></span></span>';
    row.firstElementChild.style.setProperty('--tv-d', depth - 1);
    const guides = row.querySelector('.tv-guides');
    for (let child = entry; child.parent;) {
      const parent = entries.get(child.parent);
      const joinsRow = child === entry;
      const continues = child.position < child.total;
      if (joinsRow || continues) {
        const guide = document.createElement('span');
        guide.className = 'tv-guide';
        guide.style.setProperty('--tv-guide-depth', parent.depth - 1);
        if (joinsRow) guide.classList.add('tv-guide-join');
        if (!continues) guide.classList.add('tv-guide-end');
        guides.append(guide);
      }
      child = parent;
    }
    row.querySelector('.tv-label').textContent = item.label;
    if (branch(item)) row.querySelector('.tv-chev').innerHTML = icon(chevron, 12);
    rows.set(item.id, row);
    tree.append(row);
  }

  function render() {
    for (const [id, row] of rows) {
      const entry = entries.get(id);
      const expanded = opened.has(id);
      row.hidden = !isVisible(entry);
      row.setAttribute('aria-selected', String(id === selected));
      if (branch(entry.item)) row.setAttribute('aria-expanded', String(expanded));
      const glyph = branch(entry.item) ? (expanded ? openFolder : folder) : file;
      const mark = row.querySelector('.tv-icon');
      if (mark.dataset.glyph !== glyph) {
        mark.innerHTML = icon(glyph, 16);
        mark.dataset.glyph = glyph;
      }
      if (row.hidden) row.setAttribute('data-collapsed', '');
    }
    const stop = visible().find(row => row.dataset.id === focused) || visible()[0];
    for (const row of rows.values()) row.tabIndex = row === stop ? 0 : -1;
  }

  function select(id) {
    const {item} = entries.get(id);
    if (item.disabled) return;
    selected = id;
    status.textContent = item.detail || item.label;
    onSelect?.(item);
  }

  function toggle(id) {
    if (opened.has(id)) opened.delete(id);
    else opened.add(id);
  }

  tree.addEventListener('focusin', event => {
    const row = event.target.closest('.tv-item');
    if (!row) return;
    focused = row.dataset.id;
    render();
  });
  tree.addEventListener('click', event => {
    const row = event.target.closest('.tv-item');
    if (!row || row.getAttribute('aria-disabled') === 'true') return;
    const id = row.dataset.id;
    if (!event.target.closest('.tv-chev')) select(id);
    if (branch(entries.get(id).item)) toggle(id);
    row.focus();
    render();
  });
  tree.addEventListener('keydown', event => {
    const row = event.target.closest('.tv-item');
    if (!row || event.altKey || event.ctrlKey || event.metaKey) return;
    const id = row.dataset.id;
    const {item, parent} = entries.get(id);
    const shown = visible();
    const current = shown.indexOf(row);
    const inward = getComputedStyle(tree).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const outward = inward === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft';
    let next;
    switch (event.key) {
      case 'ArrowDown': next = shown[current + 1]; break;
      case 'ArrowUp': next = shown[current - 1]; break;
      case 'Home': next = shown[0]; break;
      case 'End': next = shown.at(-1); break;
      case inward:
        if (branch(item)) {
          if (opened.has(id)) next = rows.get(item.children.find(child => !child.disabled)?.id);
          else opened.add(id);
        }
        break;
      case outward:
        if (opened.has(id)) opened.delete(id);
        else next = rows.get(parent);
        break;
      case 'Enter': select(id); if (branch(item)) toggle(id); break;
      case ' ': select(id); break;
      case '*':
        for (const {item: sibling, parent: siblingParent} of entries.values()) {
          if (parent === siblingParent && branch(sibling) && !sibling.disabled) opened.add(sibling.id);
        }
        break;
      default: {
        if (event.key.length !== 1) return;
        const now = Date.now();
        const key = event.key.toLowerCase();
        typed = now - typedAt > 700 ? key : typed + key;
        typedAt = now;
        const repeated = [...typed].every(char => char === key);
        const offset = current + Number(repeated);
        const ordered = shown.slice(offset).concat(shown.slice(0, offset));
        next = ordered.find(candidate => entries.get(candidate.dataset.id).item.label.toLowerCase().startsWith(repeated ? key : typed));
      }
    }
    event.preventDefault();
    render();
    next?.focus();
  });
  if (selected) select(selected);
  render();
  return {
    show(id) {
      selected = focused = id;
      onSelect?.(entries.get(id).item);
      render();
    }
  };
}
