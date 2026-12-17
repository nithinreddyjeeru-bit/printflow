const dialogs = { upload: document.querySelector('#upload-dialog'), signin: document.querySelector('#signin-dialog') };
document.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => dialogs[button.dataset.open].showModal()));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) { const box = dialog.getBoundingClientRect(); if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close(); } });
});
const fileInput = document.querySelector('#file');
const status = document.querySelector('#upload-status');
const fileLabel = document.querySelector('#file-label');
const dropzone = document.querySelector('#dropzone');
let selectedFile;
function chooseFile(file) {
  selectedFile = null;
  status.textContent = '';
  if (!file) return;
  if (!/\.(pdf|docx?|pptx?|jpe?g|png|zip)$/i.test(file.name)) { status.textContent = 'Please choose a supported document or image.'; fileInput.value = ''; return; }
  if (file.size > 25 * 1024 * 1024) { status.textContent = 'This file is too large. Please choose a file under 25 MB.'; fileInput.value = ''; return; }
  selectedFile = file;
  fileLabel.textContent = file.name;
}
fileInput.addEventListener('change', () => chooseFile(fileInput.files[0]));
['dragover', 'dragenter'].forEach(type => dropzone.addEventListener(type, event => { event.preventDefault(); dropzone.classList.add('dragging'); }));
['dragleave', 'drop'].forEach(type => dropzone.addEventListener(type, event => { event.preventDefault(); dropzone.classList.remove('dragging'); }));
dropzone.addEventListener('drop', event => { fileInput.files = event.dataTransfer.files; chooseFile(event.dataTransfer.files[0]); });
document.querySelector('#print-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!selectedFile) { status.textContent = 'Choose a file to continue.'; return; }
  const copies = document.querySelector('#copies').value;
  document.querySelector('#print-summary').textContent = `${selectedFile.name} · ${copies} ${copies === '1' ? 'copy' : 'copies'} · ${document.querySelector('#colour').value}`;
  event.target.hidden = true;
  document.querySelector('#print-success').hidden = false;
});
document.querySelector('#another-print').addEventListener('click', () => {
  document.querySelector('#print-form').reset();
  document.querySelector('#print-form').hidden = false;
  document.querySelector('#print-success').hidden = true;
  selectedFile = null;
  fileLabel.textContent = 'Choose a file or drop it here';
  status.textContent = '';
});
document.querySelector('#signin-form').addEventListener('submit', event => {
  event.preventDefault();
  try { localStorage.setItem('printflow-interest', document.querySelector('#email').value); document.querySelector('#signin-status').textContent = 'Saved on this device. No email has been sent.'; }
  catch { document.querySelector('#signin-status').textContent = 'Your browser could not save this locally. Please try again with storage enabled.'; }
});
