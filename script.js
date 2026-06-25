// ─── Helpers ───────────────────────────────────────────────
function showToast(msg, type = 'info', duration = 3000) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  requestAnimationFrame(() => { requestAnimationFrame(() => toast.classList.add('show')); });
  setTimeout(() => {
    toast.classList.remove('show');
    toast.addEventListener('transitionend', () => toast.remove());
  }, duration);
}

function preventDefault(e) { e.preventDefault(); }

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

// ─── Auth Modal ────────────────────────────────────────────
const modalOverlay = document.getElementById('modalOverlay');
const loginForm    = document.getElementById('loginForm');
const signupForm   = document.getElementById('signupForm');
const modalSuccess = document.getElementById('modalSuccess');
const tabs         = document.querySelectorAll('.modal-tab');

function openModal(tab = 'login') {
  modalOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  switchTab(tab);
}

function closeModal() {
  modalOverlay.classList.remove('open');
  document.body.style.overflow = '';
  // reset after animation
  setTimeout(() => {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    modalSuccess.classList.add('hidden');
    loginForm.reset();
    signupForm.reset();
    switchTab('login', false);
  }, 250);
}

function switchTab(tab, animate = true) {
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  loginForm.classList.toggle('hidden', tab !== 'login');
  signupForm.classList.toggle('hidden', tab !== 'signup');
  modalSuccess.classList.add('hidden');
}

// Open / close triggers
document.getElementById('modalClose').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// Tab clicks
tabs.forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

// In-form switch links
document.querySelectorAll('[data-switch]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    switchTab(link.dataset.switch);
  });
});

// Forgot password
document.getElementById('forgotPassword').addEventListener('click', e => {
  e.preventDefault();
  showToast('📧 Password reset link sent to your email!', 'success');
});

// ─── Wire up all "Log In" buttons ─────────────────────────
document.querySelectorAll('a.btn-ghost').forEach(btn => {
  btn.addEventListener('click', e => { e.preventDefault(); openModal('login'); });
});

// ─── Wire up all "Sign Up" / "Get Started" / "Trial" buttons
document.querySelectorAll('a.btn-primary, a.btn-outline').forEach(btn => {
  const text = btn.textContent.trim().toLowerCase();
  if (
    text.includes('sign up') ||
    text.includes('get started') ||
    text.includes('free trial') ||
    text.includes('trial')
  ) {
    btn.addEventListener('click', e => { e.preventDefault(); openModal('signup'); });
  }
});

// Mobile menu Sign Up
mobileMenu.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('click', e => { e.preventDefault(); openModal('signup'); });
});

// ─── Login form submit ─────────────────────────────────────
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  if (!email || !password) {
    showToast('⚠️ Please fill in all fields.', 'info'); return;
  }
  // Simulate login
  const btn = loginForm.querySelector('button[type=submit]');
  btn.textContent = 'Logging in…';
  btn.disabled = true;
  setTimeout(() => {
    loginForm.classList.add('hidden');
    document.getElementById('successTitle').textContent = 'Welcome back!';
    document.getElementById('successMsg').textContent = 'You\'re now logged in. Start transcribing your files right away.';
    modalSuccess.classList.remove('hidden');
    tabs.forEach(t => t.classList.remove('active'));
    btn.textContent = 'Log In';
    btn.disabled = false;
  }, 1200);
});

// ─── Sign up form submit ───────────────────────────────────
signupForm.addEventListener('submit', e => {
  e.preventDefault();
  const name     = document.getElementById('signupName').value.trim();
  const email    = document.getElementById('signupEmail').value.trim();
  const password = document.getElementById('signupPassword').value;
  if (!name || !email || !password) {
    showToast('⚠️ Please fill in all fields.', 'info'); return;
  }
  if (password.length < 8) {
    showToast('⚠️ Password must be at least 8 characters.', 'info'); return;
  }
  const btn = signupForm.querySelector('button[type=submit]');
  btn.textContent = 'Creating account…';
  btn.disabled = true;
  setTimeout(() => {
    signupForm.classList.add('hidden');
    document.getElementById('successTitle').textContent = `Welcome, ${name.split(' ')[0]}! 🎉`;
    document.getElementById('successMsg').textContent = 'Your free account is ready. You get 3 transcripts per day — upgrade anytime for unlimited access.';
    modalSuccess.classList.remove('hidden');
    tabs.forEach(t => t.classList.remove('active'));
    btn.textContent = 'Create Free Account';
    btn.disabled = false;
  }, 1400);
});

// Success close button
document.getElementById('successClose').addEventListener('click', () => {
  closeModal();
  document.getElementById('upload').scrollIntoView({ behavior: 'smooth' });
});

// ─── Upload zone drag & drop ───────────────────────────────
const uploadZone    = document.getElementById('uploadZone');
const fileInput     = document.getElementById('fileInput');
const transcribeBtn = document.getElementById('transcribeBtn');
const uploadResult  = document.getElementById('uploadResult');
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
  uploadZone.querySelector('.upload-title').textContent = `✅ ${file.name}`;
  uploadZone.querySelector('.upload-sub').textContent = `${(file.size / 1024 / 1024).toFixed(1)} MB · Ready to transcribe`;
  uploadZone.style.borderColor = 'var(--purple)';
  uploadZone.style.background = '#f5f3ff';
  showToast(`📁 "${file.name}" selected`, 'success', 2500);
}

// ─── Transcription mode pills ──────────────────────────────
document.querySelectorAll('.mode-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('.mode-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const labels = { cheetah: 'Fastest mode selected', dolphin: 'Balanced mode selected', whale: 'Most accurate mode selected' };
    showToast(`🔄 ${labels[pill.dataset.mode]}`, 'info', 2000);
  });
});

// ─── Transcribe button ─────────────────────────────────────
transcribeBtn.addEventListener('click', () => {
  if (!selectedFile) {
    showToast('📂 Please select a file first', 'info');
    fileInput.click();
    return;
  }
  transcribeBtn.textContent = 'Transcribing…';
  transcribeBtn.classList.add('btn-progress');
  requestAnimationFrame(() => transcribeBtn.classList.add('running'));

  setTimeout(() => {
    transcribeBtn.classList.remove('btn-progress', 'running');
    uploadZone.style.display = 'none';
    document.querySelector('.upload-options').style.display = 'none';
    uploadResult.style.display = 'block';
    showToast('✅ Transcription complete!', 'success', 3000);
  }, 2200);
});

// ─── Download Transcript ───────────────────────────────────
document.querySelector('#uploadResult .btn-primary').addEventListener('click', e => {
  e.preventDefault();
  const lang   = document.getElementById('langSelect')?.value || 'en';
  const mode   = document.querySelector('.mode-pill.active')?.dataset.mode || 'dolphin';
  const fname  = selectedFile ? selectedFile.name.replace(/\.[^.]+$/, '') : 'transcript';
  const sample = `SwiftScribe Transcript
File: ${selectedFile ? selectedFile.name : 'audio.mp3'}
Language: ${lang.toUpperCase()}
Mode: ${mode.charAt(0).toUpperCase() + mode.slice(1)}
Generated: ${new Date().toLocaleString()}
──────────────────────────────────────────

[00:00:00] Speaker 1: Welcome everyone, thank you for joining today's session.

[00:00:06] Speaker 2: Happy to be here. Let's dive right in.

[00:00:10] Speaker 1: Absolutely. So the first thing I want to cover is the progress we've made over the last quarter. We have seen remarkable growth across all our key metrics.

[00:00:22] Speaker 2: That's great to hear. Can you give us some specifics on the numbers?

[00:00:27] Speaker 1: Of course. Revenue is up thirty-two percent year over year. Customer satisfaction scores are at an all-time high of ninety-four percent. And our team has grown from forty-five to sixty-eight people.

[00:00:41] Speaker 2: Incredible. The team growth especially is impressive given the current hiring environment.

[00:00:47] Speaker 1: We've been very intentional about it. We're bringing people on who truly believe in the mission.

[00:00:53] Speaker 2: And speaking of mission — where do you see the company heading in the next twelve months?

[00:00:59] Speaker 1: Great question. We're doubling down on our AI capabilities, expanding into three new markets, and launching a mobile app in Q3.

[00:01:09] Speaker 2: That sounds like an ambitious roadmap. Thank you so much for sharing all of this.

[00:01:14] Speaker 1: My pleasure. Let's open it up for questions.

──────────────────────────────────────────
Transcribed by SwiftScribe · swiftscribe.ai
`;
  const blob = new Blob([sample], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = `${fname}_transcript.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('📄 Transcript downloaded!', 'success', 2500);
});

// ─── Pricing toggle (yearly / monthly) ────────────────────
const billingToggle = document.getElementById('billingToggle');
const priceAmount   = document.getElementById('priceAmount');
const planBilling   = document.getElementById('planBilling');

billingToggle.addEventListener('change', () => {
  if (billingToggle.checked) {
    priceAmount.textContent = '$10';
    planBilling.textContent = 'Billed yearly — save $120/yr';
  } else {
    priceAmount.textContent = '$20';
    planBilling.textContent = 'Billed monthly';
  }
});

// ─── FAQ accordion ─────────────────────────────────────────
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const answer = btn.nextElementSibling;
    const isOpen = btn.classList.contains('open');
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

// ─── Footer & misc href="#" links — show coming soon toast
document.querySelectorAll('footer a[href="#"], .footer a[href="#"]').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    showToast('🚧 Coming soon!', 'info', 2000);
  });
});

// ─── Logo links — scroll to top ────────────────────────────
document.querySelectorAll('a.logo').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});
