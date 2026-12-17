const viewer = document.createElement('dialog');
viewer.className = 'image-viewer';
viewer.setAttribute('aria-labelledby', 'image-viewer-title');
viewer.innerHTML = '<header><strong id="image-viewer-title"></strong><button class="btn" type="button">Close</button></header><img alt="">';
document.getElementById('dodd').append(viewer);

const fullImage = viewer.querySelector('img');
const imageTitle = viewer.querySelector('strong');
let trigger;
viewer.querySelector('button').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener('close', () => {
  fullImage.removeAttribute('src');
  trigger?.focus();
});

document.querySelectorAll('.product-shot img').forEach(image => {
  const content = image.closest('picture') || image;
  const label = image.closest('figure').querySelector('figcaption strong').textContent;
  const button = document.createElement('button');
  button.className = 'image-open';
  button.type = 'button';
  button.setAttribute('aria-label', 'Open image: ' + label);
  button.setAttribute('aria-haspopup', 'dialog');
  content.replaceWith(button);
  button.append(content);
  button.addEventListener('click', () => {
    trigger = button;
    imageTitle.textContent = label;
    fullImage.alt = image.alt;
    const mobile = image.dataset.fullPhone && matchMedia('(max-width: 600px)').matches;
    fullImage.src = (mobile ? image.dataset.fullPhone : image.dataset.fullSrc) || image.currentSrc || image.src;
    viewer.showModal();
  });
});
