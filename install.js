document.querySelectorAll('.cmd').forEach(command => {
  const code = command.querySelector('code');
  const button = document.createElement('button');
  const status = document.createElement('span');
  const label = 'Copy ' + (command.dataset.copyLabel || 'command');
  let resetTimer;

  button.type = 'button';
  button.className = 'copy-command';
  button.setAttribute('aria-label', label);
  button.title = label;
  button.innerHTML = `
    <svg class="icon copy-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="5.5" y="5.5" width="8" height="8" rx="1"/><path d="M10.5 5.5V3.3a.8.8 0 0 0-.8-.8H3.3a.8.8 0 0 0-.8.8v6.4a.8.8 0 0 0 .8.8h2.2"/>
    </svg>
    <svg class="icon copy-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m3.5 8 3 3 6-6"/>
    </svg>`;
  status.className = 'copy-status';
  status.setAttribute('role', 'status');
  command.append(button, status);

  button.addEventListener('click', async () => {
    clearTimeout(resetTimer);
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.dataset.state = 'copied';
      button.setAttribute('aria-label', 'Copied');
      button.title = 'Copied';
      status.textContent = 'Copied.';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      button.dataset.state = 'selected';
      status.textContent = 'Command selected. Press Ctrl+C or Command+C.';
    }
    resetTimer = setTimeout(() => {
      delete button.dataset.state;
      button.setAttribute('aria-label', label);
      button.title = label;
      status.textContent = '';
    }, 2200);
  });
});
