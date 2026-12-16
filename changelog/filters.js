const filters = document.querySelector('.release-filters');
const entries = [...document.querySelectorAll('.release-entry')];
const filterLinks = [...filters.querySelectorAll('[data-topic]')];
const status = document.querySelector('.release-status');
const allowed = new Set(filterLinks.map(link => link.dataset.topic));

function applyFilter() {
  const requested = new URLSearchParams(location.search).get('topic');
  const topic = allowed.has(requested) ? requested : 'all';
  let visible = 0;
  for (const entry of entries) {
    entry.hidden = topic !== 'all' && !entry.dataset.topics.split(' ').includes(topic);
    if (!entry.hidden) visible += 1;
  }
  for (const link of filterLinks) {
    if (link.dataset.topic === topic) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  status.textContent = `${visible} ${visible === 1 ? 'release' : 'releases'} shown.`;
}

filters.addEventListener('click', event => {
  const link = event.target.closest('a[data-topic]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.href !== location.href) history.pushState(null, '', link.href);
  applyFilter();
});
window.addEventListener('popstate', applyFilter);
applyFilter();
filters.hidden = false;
