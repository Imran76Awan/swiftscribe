// ─── Helpers ───────────────────────────────────────────────
function showToast(msg, type = 'info', duration = 3000) {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('show')));
  setTimeout(() => {
    toast.classList.remove('show');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
  }, duration);
}

function extractYouTubeId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1).split('?')[0];
    if (u.hostname.includes('youtube.com')) return u.searchParams.get('v');
  } catch (_) {}
  return null;
}

function buildMockTranscript(sourceName, lang, mode) {
  return `SwiftScribe Transcript
Source: ${sourceName}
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
}

function triggerDownload(content, filename) {
  const blob = new Blob([content], { type: 'text/plain' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Navbar scroll shadow ──────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 10);
});

// ─── Mobile hamburger menu ─────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
mobileMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => mobileMenu.classList.remove('open'));
});

// ─── Tool tabs (File / YouTube) ────────────────────────────
const filePanel    = document.getElementById('filePanel');
const youtubePanel = document.getElementById('youtubePanel');

document.querySelectorAll('.tool-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tool-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const tool = tab.dataset.tool;
    filePanel.style.display    = tool === 'file'    ? 'block' : 'none';
    youtubePanel.style.display = tool === 'youtube' ? 'block' : 'none';
  });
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
  setTimeout(() => {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    modalSuccess.classList.add('hidden');
    loginForm.reset();
    signupForm.reset();
    switchTab('login');
  }, 250);
}
function switchTab(tab) {
  tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  loginForm.classList.toggle('hidden', tab !== 'login');
  signupForm.classList.toggle('hidden', tab !== 'signup');
  modalSuccess.classList.add('hidden');
}

document.getElementById('modalClose').addEventListener('click', closeModal);
modalOverlay.addEventListener('click', e => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
tabs.forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));
document.querySelectorAll('[data-switch]').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); switchTab(link.dataset.switch); });
});
document.getElementById('forgotPassword').addEventListener('click', e => {
  e.preventDefault();
  showToast('📧 Password reset link sent to your email!', 'success');
});

// Log In buttons
document.querySelectorAll('a.btn-ghost').forEach(btn => {
  btn.addEventListener('click', e => { e.preventDefault(); openModal('login'); });
});
// Sign Up / Get Started / Trial buttons
document.querySelectorAll('a.btn-primary, a.btn-outline').forEach(btn => {
  const text = btn.textContent.trim().toLowerCase();
  if (text.includes('sign up') || text.includes('get started') || text.includes('trial')) {
    btn.addEventListener('click', e => { e.preventDefault(); openModal('signup'); });
  }
});
mobileMenu.querySelectorAll('.btn-primary').forEach(btn => {
  btn.addEventListener('click', e => { e.preventDefault(); openModal('signup'); });
});

// Login submit
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPassword').value;
  if (!email || !pass) { showToast('⚠️ Please fill in all fields.', 'info'); return; }
  const btn = loginForm.querySelector('button[type=submit]');
  btn.textContent = 'Logging in…'; btn.disabled = true;
  setTimeout(() => {
    loginForm.classList.add('hidden');
    document.getElementById('successTitle').textContent = 'Welcome back!';
    document.getElementById('successMsg').textContent = 'You\'re now logged in. Start transcribing your files right away.';
    modalSuccess.classList.remove('hidden');
    tabs.forEach(t => t.classList.remove('active'));
    btn.textContent = 'Log In'; btn.disabled = false;
  }, 1200);
});
// Signup submit
signupForm.addEventListener('submit', e => {
  e.preventDefault();
  const name  = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const pass  = document.getElementById('signupPassword').value;
  if (!name || !email || !pass) { showToast('⚠️ Please fill in all fields.', 'info'); return; }
  if (pass.length < 8) { showToast('⚠️ Password must be at least 8 characters.', 'info'); return; }
  const btn = signupForm.querySelector('button[type=submit]');
  btn.textContent = 'Creating account…'; btn.disabled = true;
  setTimeout(() => {
    signupForm.classList.add('hidden');
    document.getElementById('successTitle').textContent = `Welcome, ${name.split(' ')[0]}! 🎉`;
    document.getElementById('successMsg').textContent = 'Your free account is ready. You get 3 transcripts per day — upgrade anytime for unlimited access.';
    modalSuccess.classList.remove('hidden');
    tabs.forEach(t => t.classList.remove('active'));
    btn.textContent = 'Create Free Account'; btn.disabled = false;
  }, 1400);
});
document.getElementById('successClose').addEventListener('click', () => {
  closeModal();
  document.getElementById('upload').scrollIntoView({ behavior: 'smooth' });
});

// ─── FILE UPLOAD ───────────────────────────────────────────
const uploadZone    = document.getElementById('uploadZone');
const fileInput     = document.getElementById('fileInput');
const transcribeBtn = document.getElementById('transcribeBtn');
const fileOptions   = document.getElementById('fileOptions');
const uploadResult  = document.getElementById('uploadResult');
let selectedFile = null;

['dragenter', 'dragover'].forEach(evt => {
  uploadZone.addEventListener(evt, e => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
});
['dragleave', 'drop'].forEach(evt => {
  uploadZone.addEventListener(evt, e => { e.preventDefault(); uploadZone.classList.remove('drag-over'); });
});
uploadZone.addEventListener('drop', e => {
  const file = e.dataTransfer.files[0];
  if (file) handleFileSelected(file);
});
fileInput.addEventListener('change', () => {
  if (fileInput.files[0]) handleFileSelected(fileInput.files[0]);
});
uploadZone.addEventListener('click', e => {
  if (e.target.tagName === 'LABEL' || e.target.closest('label')) return;
  fileInput.click();
});

function handleFileSelected(file) {
  selectedFile = file;
  uploadZone.querySelector('.upload-title').textContent = `✅ ${file.name}`;
  uploadZone.querySelector('.upload-sub').textContent = `${(file.size / 1024 / 1024).toFixed(1)} MB · Ready to transcribe`;
  uploadZone.style.borderColor = 'var(--purple)';
  uploadZone.style.background  = '#f5f3ff';
  showToast(`📁 "${file.name}" selected`, 'success', 2500);
}

// Mode pills (file)
document.querySelectorAll('#fileOptions .mode-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('#fileOptions .mode-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
    const labels = { cheetah: 'Fastest mode selected', dolphin: 'Balanced mode selected', whale: 'Most accurate mode selected' };
    showToast(`🔄 ${labels[pill.dataset.mode]}`, 'info', 2000);
  });
});

// Transcribe button (file)
transcribeBtn.addEventListener('click', () => {
  if (!selectedFile) {
    showToast('📂 Please select a file first', 'info');
    fileInput.click();
    return;
  }
  const originalText = transcribeBtn.textContent;
  transcribeBtn.textContent = 'Transcribing…';
  transcribeBtn.classList.add('btn-progress');
  requestAnimationFrame(() => transcribeBtn.classList.add('running'));

  setTimeout(() => {
    transcribeBtn.classList.remove('btn-progress', 'running');
    transcribeBtn.textContent = originalText;
    uploadZone.style.display  = 'none';
    fileOptions.style.display = 'none';
    uploadResult.style.display = 'block';
    showToast('✅ Transcription complete!', 'success', 3000);
  }, 2200);
});

// Download transcript (file)
document.getElementById('downloadTranscriptBtn').addEventListener('click', e => {
  e.preventDefault();
  const lang  = document.getElementById('langSelect')?.value || 'en';
  const mode  = document.querySelector('#fileOptions .mode-pill.active')?.dataset.mode || 'dolphin';
  const fname = selectedFile ? selectedFile.name.replace(/\.[^.]+$/, '') : 'transcript';
  triggerDownload(buildMockTranscript(selectedFile ? selectedFile.name : 'audio.mp3', lang, mode), `${fname}_transcript.txt`);
  showToast('📄 Transcript downloaded!', 'success', 2500);
});

// Transcribe Another (file)
document.getElementById('transcribeAnotherBtn').addEventListener('click', () => {
  selectedFile = null;
  fileInput.value = '';
  uploadZone.querySelector('.upload-title').textContent = 'Drop your file here';
  uploadZone.querySelector('.upload-sub').innerHTML = 'or <label class="upload-link" for="fileInput">browse to upload</label>';
  uploadZone.style.borderColor = '';
  uploadZone.style.background  = '';
  uploadZone.style.display     = 'block';
  fileOptions.style.display    = 'flex';
  uploadResult.style.display   = 'none';
});

// ─── YOUTUBE ───────────────────────────────────────────────
const ytUrlInput        = document.getElementById('ytUrl');
const ytLoadBtn         = document.getElementById('ytLoadBtn');
const ytPreview         = document.getElementById('ytPreview');
const ytIframe          = document.getElementById('ytIframe');
const ytOptions         = document.getElementById('ytOptions');
const ytResult          = document.getElementById('ytResult');
const ytInputRow        = document.getElementById('ytInputRow');
const ytLoadedLabel     = document.getElementById('ytLoadedLabel');
let currentYtId = null;

// Mode pills (YouTube)
document.querySelectorAll('#ytModePills .mode-pill').forEach(pill => {
  pill.addEventListener('click', () => {
    document.querySelectorAll('#ytModePills .mode-pill').forEach(p => p.classList.remove('active'));
    pill.classList.add('active');
  });
});

// Load YouTube video
ytLoadBtn.addEventListener('click', loadYouTubeVideo);
ytUrlInput.addEventListener('keydown', e => { if (e.key === 'Enter') loadYouTubeVideo(); });

function loadYouTubeVideo() {
  const url = ytUrlInput.value.trim();
  if (!url) { showToast('⚠️ Please paste a YouTube URL', 'info'); return; }
  const id = extractYouTubeId(url);
  if (!id) {
    showToast('❌ Invalid YouTube URL — please check and try again', 'info', 4000);
    return;
  }
  currentYtId = id;
  ytIframe.src = `https://www.youtube-nocookie.com/embed/${id}`;
  ytPreview.style.display = 'block';
  ytOptions.style.display = 'flex';
  ytResult.style.display  = 'none';
  ytLoadedLabel.textContent = `Video loaded ✅  (ID: ${id})`;
  showToast('▶️ YouTube video loaded!', 'success', 2500);
  // Scroll to options
  setTimeout(() => ytOptions.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 300);
}

// Transcribe YouTube video
document.getElementById('ytTranscribeBtn').addEventListener('click', () => {
  if (!currentYtId) { showToast('⚠️ Please load a YouTube video first', 'info'); return; }
  const btn = document.getElementById('ytTranscribeBtn');
  btn.textContent = 'Transcribing…';
  btn.classList.add('btn-progress');
  requestAnimationFrame(() => btn.classList.add('running'));

  setTimeout(() => {
    btn.classList.remove('btn-progress', 'running');
    btn.textContent = 'Transcribe Video →';
    ytPreview.style.display = 'none';
    ytOptions.style.display = 'none';
    ytResult.style.display  = 'block';
    showToast('✅ YouTube transcription complete!', 'success', 3000);
  }, 2500);
});

// Download YouTube transcript
document.getElementById('ytDownloadTranscriptBtn').addEventListener('click', e => {
  e.preventDefault();
  const lang = document.getElementById('ytLangSelect')?.value || 'en';
  const mode = document.querySelector('#ytModePills .mode-pill.active')?.dataset.mode || 'dolphin';
  const src  = `YouTube video (ID: ${currentYtId})`;
  triggerDownload(buildMockTranscript(src, lang, mode), `youtube_${currentYtId}_transcript.txt`);
  showToast('📄 Transcript downloaded!', 'success', 2500);
});

// Download YouTube video (opens cobalt.tools — free, open-source downloader)
function openVideoDownloader() {
  if (!currentYtId) return;
  const ytUrl = `https://www.youtube.com/watch?v=${currentYtId}`;
  window.open(`https://cobalt.tools/`, '_blank', 'noopener');
  showToast('🔗 Opening video downloader — paste the URL there', 'info', 5000);
}
document.getElementById('ytDownloadVideoBtn').addEventListener('click', openVideoDownloader);
document.getElementById('ytDownloadVideoBtn2').addEventListener('click', openVideoDownloader);

// Transcribe Another (YouTube)
document.getElementById('ytAnotherBtn').addEventListener('click', () => {
  ytUrlInput.value    = '';
  currentYtId         = null;
  ytIframe.src        = '';
  ytPreview.style.display = 'none';
  ytOptions.style.display = 'none';
  ytResult.style.display  = 'none';
  ytInputRow.style.display = 'flex';
});

// ─── Pricing toggle ────────────────────────────────────────
document.getElementById('billingToggle').addEventListener('change', function() {
  document.getElementById('priceAmount').textContent = this.checked ? '$10' : '$20';
  document.getElementById('planBilling').textContent = this.checked
    ? 'Billed yearly — save $120/yr'
    : 'Billed monthly';
});

// ─── FAQ accordion ─────────────────────────────────────────
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    const answer = btn.nextElementSibling;
    const isOpen = btn.classList.contains('open');
    document.querySelectorAll('.faq-question.open').forEach(b => {
      b.classList.remove('open');
      b.nextElementSibling.style.maxHeight = null;
    });
    if (!isOpen) {
      btn.classList.add('open');
      answer.style.maxHeight = answer.scrollHeight + 'px';
    }
  });
});

// ─── Footer links → coming soon ───────────────────────────
document.querySelectorAll('footer a[href="#"]').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); showToast('🚧 Coming soon!', 'info', 2000); });
});

// ─── Logo → scroll to top ──────────────────────────────────
document.querySelectorAll('a.logo').forEach(link => {
  link.addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
});
