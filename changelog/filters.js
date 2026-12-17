const filters = document.querySelector('.release-filters');
const entries = [...document.querySelectorAll('.release-entry')];
const filterButtons = [...filters.querySelectorAll('[data-topic]')];
const status = document.querySelector('.release-status');
const allowed = new Set(filterButtons.map(button => button.dataset.topic));

function applyFilter() {
  const requested = new URLSearchParams(location.search).get('topic');
  const topic = allowed.has(requested) ? requested : 'all';
  let visible = 0;
  for (const entry of entries) {
    entry.hidden = topic !== 'all' && !entry.dataset.topics.split(' ').includes(topic);
    if (!entry.hidden) visible += 1;
  }
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.topic === topic));
  }
  status.textContent = `${visible} ${visible === 1 ? 'release' : 'releases'} shown.`;
}

filters.addEventListener('click', event => {
  const button = event.target.closest('button[data-topic]');
  if (!button) return;
  const url = new URL(location.href);
  if (button.dataset.topic === 'all') url.searchParams.delete('topic');
  else url.searchParams.set('topic', button.dataset.topic);
  if (url.href !== location.href) history.pushState(null, '', url.href);
  applyFilter();
});
window.addEventListener('popstate', applyFilter);
applyFilter();
filters.hidden = false;
