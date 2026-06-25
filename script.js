// ─── Navbar scroll shadow ──────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 10);
});

// ─── Mobile hamburger menu ─────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  mobileMenu.classList.toggle('open');
});

mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ─── Upload zone drag & drop ───────────────────────────────
const uploadZone = document.getElementById('uploadZone');
const fileInput = document.getElementById('fileInput');
const transcribeBtn = document.getElementById('transcribeBtn');
const uploadResult = document.getElementById('uploadResult');
let selectedFile = null;

['dragenter', 'dragover'].forEach(evt => {
  uploadZone.addEventListener(evt, e => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
  });
});

['dragleave', 'drop'].forEach(evt => {
  uploadZone.addEventListener(evt, e => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
  });
});

uploadZone.addEventListener('drop', e => {
  const file = e.dataTransfer.files[0];
  if (file) handleFileSelected(file);
});

fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFileSelected(fileInput.files[0]);
});

uploadZone.addEventListener('click', e => {
  if (e.target.classList.contains('upload-link')) return;
  fileInput.click();
});

function handleFileSelected(file) {
  selectedFile = file;
  const title = uploadZone.querySelector('.upload-title');
  const sub = uploadZone.querySelector('.upload-sub');
  title.textContent = `✅ ${file.name}`;
  sub.textContent = `${(file.size / 1024 / 1024).toFixed(1)} MB · Ready to transcribe`;
  uploadZone.style.borderColor = 'var(--purple)';
  uploadZone.style.background = '#f5f3ff';
}

// ─── Transcription mode pills ──────────────────────────────
document.querySelectorAll('.mode-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.mode-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
  });
});

// ─── Transcribe button ─────────────────────────────────────
transcribeBtn.addEventListener('click', () => {
  if (!selectedFile) {
    fileInput.click();
    return;
  }

  transcribeBtn.textContent = 'Processing…';
  transcribeBtn.disabled = true;
  transcribeBtn.style.opacity = '0.7';

  // Simulate processing delay then show result
  setTimeout(() => {
    document.querySelector('.upload-zone').style.display = 'none';
    document.querySelector('.upload-options').style.display = 'none';
    uploadResult.style.display = 'block';
  }, 2000);
});

// ─── FAQ accordion ─────────────────────────────────────────
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const answer = btn.nextElementSibling;
    const isOpen = btn.classList.contains('open');

    // Close all others
    document.querySelectorAll('.faq-question.open').forEach(openBtn => {
      openBtn.classList.remove('open');
      openBtn.nextElementSibling.style.maxHeight = null;
    });

    if (!isOpen) {
      btn.classList.add('open');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  });
});

// ─── Pricing toggle (yearly / monthly) ────────────────────
const billingToggle = document.getElementById('billingToggle');
const priceAmount = document.getElementById('priceAmount');
const planBilling = document.getElementById('planBilling');

billingToggle.addEventListener('change', () => {
  if (billingToggle.checked) {
    priceAmount.textContent = '$10';
    planBilling.textContent = 'Billed yearly — save $120/yr';
  } else {
    priceAmount.textContent = '$20';
    planBilling.textContent = 'Billed monthly';
  }
});
