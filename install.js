document.querySelectorAll('.cmd').forEach(command => {
  const code = command.querySelector('code');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn';
  button.textContent = 'Copy command';
  command.append(button);

  function selectText() {
    let field = command.querySelector('textarea');
    if (!field) {
      field = document.createElement('textarea');
      field.setAttribute('aria-label', 'Select and copy the command');
      field.readOnly = true;
      field.value = code.textContent;
      command.insertBefore(field, button);
    }
    field.focus();
    field.select();
    button.textContent = 'Text selected';
  }

  button.addEventListener('click', () => {
    if (!navigator.clipboard?.writeText) {
      selectText();
      return;
    }
    navigator.clipboard.writeText(code.textContent).then(() => {
      button.textContent = '✓ Copied';
    }, selectText);
  });
});
