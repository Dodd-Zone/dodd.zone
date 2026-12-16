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
    <svg class="icon copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>
    </svg>
    <svg class="icon copy-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="m5 12 4 4L19 6"/>
    </svg>`;
  status.className = 'copy-status';
  status.setAttribute('role', 'status');
  command.append(button, status);

  button.addEventListener('click', async () => {
    clearTimeout(resetTimer);
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.dataset.state = 'copied';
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
      status.textContent = '';
    }, 2500);
  });
});
