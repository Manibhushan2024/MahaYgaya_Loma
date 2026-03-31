/* ============================================
   🕉️ MAHAYAGYA WEBSITE — JAVASCRIPT
   श्री सियाराम नाम महायज्ञ
   ============================================ */

'use strict';

/* ── Global config (populated from /api/config on load) ── */
let RAZORPAY_KEY = 'rzp_test_SRWwE2hFUWY471'; // fallback

/* ── DOM READY ── */
document.addEventListener('DOMContentLoaded', async () => {
  // Fetch config from backend (loads live/test Razorpay key)
  try {
    const cfg = await fetch('/api/config').then(r => r.json());
    if (cfg.razorpayKey) RAZORPAY_KEY = cfg.razorpayKey;
  } catch (_) { /* use fallback key */ }

  initParticles();
  initNavbar();
  initScrollReveal();
  initBackToTop();
  initRegisterForm();
  initDonationForm();
  initCountdown();
  initWelcomeOverlay();
  highlightActiveNav();
  initDonorsTicker();
});

/* ============================================
   ✨ FLOATING PARTICLES — petals & sparks
   ============================================ */
function initParticles() {
  const container = document.getElementById('particles');
  if (!container) return;

  const EMOJIS = ['🌸', '✨', '🌼', '💫', '🌺', '⭐', '🪷', '🌟', '🔆', '🌹'];
  const COUNT  = 28;

  for (let i = 0; i < COUNT; i++) {
    const p = document.createElement('div');
    p.classList.add('particle');
    p.style.cssText = `
      left:               ${Math.random() * 100}%;
      width:              ${Math.random() * 14 + 8}px;
      height:             ${Math.random() * 14 + 8}px;
      animation-duration: ${Math.random() * 14 + 8}s;
      animation-delay:    ${Math.random() * 12}s;
      font-size:          ${Math.random() * 12 + 10}px;
      background:         transparent;
    `;
    p.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    container.appendChild(p);
  }
}

/* ============================================
   🧭 NAVBAR — scroll + hamburger
   ============================================ */
function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 80);
  }, { passive: true });

  if (hamburger) {
    hamburger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      hamburger.textContent = navLinks.classList.contains('open') ? '✕' : '☰';
    });
  }
}

window.closeMenu = function () {
  const navLinks  = document.getElementById('navLinks');
  const hamburger = document.getElementById('hamburger');
  if (navLinks)  navLinks.classList.remove('open');
  if (hamburger) hamburger.textContent = '☰';
};

/* ============================================
   🔍 ACTIVE NAV HIGHLIGHT on scroll
   ============================================ */
function highlightActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navAs    = document.querySelectorAll('.nav-links a');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAs.forEach(a => a.classList.remove('active'));
        const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.35, rootMargin: '-100px 0px -50% 0px' });

  sections.forEach(s => observer.observe(s));

  // Inject active style
  const style = document.createElement('style');
  style.textContent = `.nav-links a.active { background: var(--gold) !important; color: var(--crimson) !important; }`;
  document.head.appendChild(style);
}

/* ============================================
   👁️ SCROLL REVEAL ANIMATION
   ============================================ */
function initScrollReveal() {
  const targets = document.querySelectorAll(
    '.feature-card, .schedule-card, .saint-card, .reg-info-card, ' +
    '.contact-card, .about-card, .main-about, .doha-box, ' +
    '.daily-schedule-banner, .shloka-banner, .org-info-inner, ' +
    '.footer-col, .dev-inner'
  );
  targets.forEach(el => el.classList.add('reveal'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), 80 * (i % 6));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  targets.forEach(el => observer.observe(el));
}

/* ============================================
   ⬆️ BACK TO TOP
   ============================================ */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ============================================
   💰 DONATION AMOUNT BUTTONS
   ============================================ */
window.setAmount = function (amount, el) {
  const input = document.getElementById('donorAmount');
  if (input) { input.value = amount; input.focus(); }
  document.querySelectorAll('.amt-btn').forEach(btn => btn.classList.remove('selected'));
  if (el) el.classList.add('selected');
};

/* ============================================
   📝 REGISTRATION FORM
   ============================================ */
function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn     = document.getElementById('regSubmitBtn');
    const name    = document.getElementById('regName').value.trim();
    const phone   = document.getElementById('regPhone').value.trim();
    const type    = document.getElementById('regType').value;
    const village = document.getElementById('regVillage').value.trim();
    const message = document.getElementById('regMessage').value.trim();

    if (phone.replace(/\D/g, '').length < 10) {
      showNotification('⚠️ कृपया सही मोबाइल नंबर भरें।', 'warning');
      return;
    }

    btn.disabled = true;
    btn.textContent = '⏳ पंजीकरण हो रहा है...';

    // Always save locally first (works offline + as backup)
    try {
      const regs = JSON.parse(localStorage.getItem('maha_registrations') || '[]');
      regs.unshift({ name, phone, village, type, message, time: new Date().toISOString() });
      localStorage.setItem('maha_registrations', JSON.stringify(regs.slice(0, 50)));
    } catch (_) {}

    // Try to notify admin via API (works on Vercel; silent fallback locally)
    try {
      await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ Name: name, Mobile: phone, Registration_Type: type, City_Village: village, Message: message })
      });
    } catch (_) { /* backend not running locally — data saved in localStorage */ }

    // Always show success to user
    showModal('🙏 पंजीकरण सफल!', `${name} जी, आपका पंजीकरण सफलतापूर्वक हो गया है। हम जल्द संपर्क करेंगे।`);
    form.reset();
    btn.disabled = false;
    btn.textContent = '✅ पंजीकरण पूरा करें';
  });
}

/* ============================================
   💛 DONATION FORM + RAZORPAY
   ============================================ */
function initDonationForm() {
  const form = document.getElementById('donationForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn     = document.getElementById('donateSubmitBtn');
    const name    = document.getElementById('donorName').value.trim();
    const phone   = document.getElementById('donorPhone').value.trim();
    const amount  = document.getElementById('donorAmount').value.trim();
    const village = document.getElementById('donorVillage').value.trim();

    if (phone.replace(/\D/g, '').length < 10) {
      showNotification('⚠️ कृपया सही मोबाइल नंबर भरें।', 'warning');
      return;
    }
    if (!amount || Number(amount) < 1) {
      showNotification('⚠️ कृपया दान राशि भरें।', 'warning');
      return;
    }

    btn.disabled = true;
    btn.textContent = '⏳ प्रोसेस हो रहा है...';

    if (typeof window.Razorpay === 'undefined') {
      showNotification('❌ Razorpay लोड नहीं हुआ। इंटरनेट जाँचें।', 'warning');
      btn.disabled = false;
      btn.textContent = '💳 अभी दान करें — Razorpay से';
      return;
    }

    // Open Razorpay checkout inline (same window popup)
    const options = {
      key:         RAZORPAY_KEY,
      amount:      Math.round(Number(amount) * 100),  // paise
      currency:    'INR',
      name:        'श्री सियाराम नाम महायज्ञ',
      description: `महायज्ञ दान ₹${amount} — विश्व शांति एवं मानव कल्याण`,
      image:       'yagya-ceremony.jpg',
      handler: async function (response) {
        // ✅ Only on SUCCESSFUL payment — add to ticker + save
        window.addDonorToTicker(name);

        try {
          const donations = JSON.parse(localStorage.getItem('maha_donations') || '[]');
          donations.unshift({ name, phone, village, amount, paymentId: response.razorpay_payment_id, time: new Date().toISOString() });
          localStorage.setItem('maha_donations', JSON.stringify(donations.slice(0, 50)));
        } catch (_) {}

        // Try admin email notification (works on Vercel)
        try {
          await fetch('/api/donate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              Donor_Name: name, Mobile_Number: phone,
              Village: village, Amount: amount,
              Payment_ID: response.razorpay_payment_id
            })
          });
        } catch (_) {}

        showModal(
          '💛 जय श्री राम! दान के लिए धन्यवाद!',
          `${name} जी, ₹${amount} का दान सफलतापूर्वक प्राप्त हुआ। 🙏\n\n` +
          `✅ Payment ID: ${response.razorpay_payment_id}\n\n` +
          `📧 Razorpay से receipt आपके मोबाइल पर आएगी।\n` +
          `इस Payment ID को पावती के रूप में सहेजें।\n\n` +
          `आपकी भक्ति से यह महायज्ञ सफल होगा। 🌸 जय श्री राम 🌸`
        );
        document.querySelectorAll('.amt-btn').forEach(b => b.classList.remove('selected'));
        form.reset();
        btn.disabled = false;
        btn.textContent = '💳 अभी दान करें — Razorpay से';
      },
      prefill: { name, contact: phone, email: '' },
      notes: { donor_village: village, purpose: 'MahaYagya Donation' },
      theme: { color: '#9B1B30' },
      modal: {
        ondismiss: function () {
          btn.disabled = false;
          btn.textContent = '💳 अभी दान करें — Razorpay से';
          showNotification('⚠️ भुगतान रद्द किया गया।', 'warning');
        },
        confirm_close: true,
        escape: false
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', function (resp) {
      btn.disabled = false;
      btn.textContent = '💳 अभी दान करें — Razorpay से';
      showNotification('❌ भुगतान विफल: ' + (resp.error.description || 'पुनः प्रयास करें'), 'warning');
    });
    rzp.open();
  });
}

/* ============================================
   ⏳ COUNTDOWN TIMER
   ============================================ */
function initCountdown() {
  const heroContent = document.querySelector('.hero-content');
  if (!heroContent) return;

  const targetDate  = new Date('2026-05-20T06:00:00+05:30');
  const countdownEl = document.createElement('div');
  countdownEl.className = 'countdown-wrapper';
  countdownEl.innerHTML = `
    <div class="countdown-label">🕉️ महायज्ञ शुरू होने में</div>
    <div class="countdown-boxes" id="countdownBoxes">
      <div class="cbox"><span id="cd-days">--</span><small>दिन</small></div>
      <div class="cbox"><span id="cd-hours">--</span><small>घंटे</small></div>
      <div class="cbox"><span id="cd-mins">--</span><small>मिनट</small></div>
      <div class="cbox"><span id="cd-secs">--</span><small>सेकंड</small></div>
    </div>
  `;

  const heroButtons = heroContent.querySelector('.hero-buttons');
  if (heroButtons) {
    heroContent.insertBefore(countdownEl, heroButtons);
  } else {
    heroContent.appendChild(countdownEl);
  }

  function tick() {
    const diff = targetDate - new Date();
    if (diff <= 0) {
      document.getElementById('countdownBoxes').innerHTML =
        '<div class="cbox started">🔥 महायज्ञ प्रारंभ हो चुका है! 🔥</div>';
      return;
    }
    const days  = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins  = Math.floor((diff % 3600000)  / 60000);
    const secs  = Math.floor((diff % 60000)    / 1000);

    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(val).padStart(2, '0');
    };
    set('cd-days',  days);
    set('cd-hours', hours);
    set('cd-mins',  mins);
    set('cd-secs',  secs);
  }

  tick();
  setInterval(tick, 1000);
}

/* ============================================
   🔊 OM SOUND — Web Audio API
   ============================================ */
let omAudioCtx = null;
let omPlaying  = false;

window.playOmSound = function () {
  const btn = document.getElementById('omSoundBtn');

  if (omPlaying) {
    if (omAudioCtx) { omAudioCtx.close(); omAudioCtx = null; }
    omPlaying = false;
    if (btn) { btn.style.background = ''; btn.title = 'ॐ ध्वनि बजाएं'; }
    return;
  }

  try {
    const AudioCtx = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
    omAudioCtx = new AudioCtx();
    if (omAudioCtx.state === 'suspended') omAudioCtx.resume();

    omPlaying = true;
    if (btn) { btn.style.background = 'linear-gradient(135deg,#C8A600,#FFD700)'; btn.title = 'ॐ ध्वनि बंद करें'; }

    // Create layered Om-like drone sound
    const frequencies = [
      { freq: 136.1, gain: 0.35, type: 'sine' },   // fundamental "Om" frequency (C#3)
      { freq: 272.2, gain: 0.15, type: 'sine' },   // 2nd harmonic
      { freq: 408.3, gain: 0.08, type: 'sine' },   // 3rd harmonic
      { freq: 100,   gain: 0.05, type: 'sine' },   // deep bass
    ];

    const masterGain = omAudioCtx.createGain();
    masterGain.gain.setValueAtTime(0, omAudioCtx.currentTime);
    masterGain.gain.linearRampToValueAtTime(0.7, omAudioCtx.currentTime + 2);
    masterGain.connect(omAudioCtx.destination);

    frequencies.forEach(({ freq, gain, type }) => {
      const osc  = omAudioCtx.createOscillator();
      const gNode = omAudioCtx.createGain();
      osc.type      = type;
      osc.frequency.setValueAtTime(freq, omAudioCtx.currentTime);
      // Slight vibrato for a more organic drone sound
      const lfo = omAudioCtx.createOscillator();
      const lfoGain = omAudioCtx.createGain();
      lfo.frequency.setValueAtTime(0.3, omAudioCtx.currentTime);
      lfoGain.gain.setValueAtTime(0.8, omAudioCtx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start();
      gNode.gain.setValueAtTime(gain, omAudioCtx.currentTime);
      osc.connect(gNode);
      gNode.connect(masterGain);
      osc.start();
    });

    showNotification('🕉️ ॐ ध्वनि बज रही है... फिर से दबाएं बंद करने के लिए', 'info');
  } catch (err) {
    showNotification('⚠️ ध्वनि नहीं बज सकी। ब्राउज़र अनुमति जाँचें।', 'warning');
    omPlaying = false;
  }
};

/* ============================================
   🎉 WELCOME OVERLAY
   ============================================ */
function initWelcomeOverlay() {
  if (sessionStorage.getItem('maha_welcomed')) return;
  setTimeout(() => {
    createWelcomeOverlay();
    sessionStorage.setItem('maha_welcomed', '1');
  }, 1500);
}

function createWelcomeOverlay() {
  const overlay = document.createElement('div');
  overlay.id = 'welcomeOverlay';
  overlay.style.cssText = `
    position:fixed; inset:0;
    background:rgba(0,0,0,0.9);
    z-index:9999;
    display:flex;
    align-items:center;
    justify-content:center;
    backdrop-filter:blur(10px);
    animation:fadeIn 0.5s ease;
  `;

  overlay.innerHTML = `
    <div style="
      background: linear-gradient(160deg,#4A0010,#9B1B30,#7B0D1E);
      border:3px solid #FFD700;
      border-radius:24px;
      padding:48px 36px;
      text-align:center;
      max-width:480px;
      width:92%;
      box-shadow:0 0 100px rgba(255,215,0,0.35),0 20px 60px rgba(0,0,0,0.7);
      animation:modalIn 0.5s ease;
      position:relative;
      overflow:hidden;
    ">
      <div style="position:absolute;top:-20px;right:-20px;font-size:8rem;opacity:0.05;animation:spinChakra 20s linear infinite;">🕉️</div>
      <div style="font-size:4.5rem;margin-bottom:16px;animation:omPulse 2s infinite;filter:drop-shadow(0 0 20px gold);">🕉️</div>
      <h2 style="font-family:'Rozha One',serif;color:#FFD700;font-size:1.9rem;margin-bottom:10px;text-shadow:0 0 20px rgba(255,215,0,0.5);">
        जय श्री राम 🙏
      </h2>
      <div style="font-size:1.1rem;color:#FFF8E7;margin-bottom:12px;line-height:1.8;font-family:'Baloo 2',sans-serif;">
        <strong style="color:#FFD700;">अखिल विश्व कल्याणार्थ</strong><br/>
        श्री सियाराम नाम महायज्ञ में<br/>
        <em>आपका हार्दिक स्वागत है!</em>
      </div>
      <div style="background:rgba(255,215,0,0.1);border:1px solid rgba(255,215,0,0.3);border-radius:10px;padding:12px 16px;margin:12px auto;color:rgba(255,248,231,0.85);font-size:0.9rem;line-height:1.9;">
        📅 20 मई से 30 मई 2026<br/>
        📍 लोमा कचहरी, गायघाट, मुजफ्फरपुर, बिहार
      </div>
      <div style="font-style:italic;color:rgba(255,240,160,0.8);font-size:0.9rem;margin-bottom:20px;line-height:1.8;">
        "राम नाम जपते रहो, मिलेगा फल जरूर"
      </div>
      <button onclick="document.getElementById('welcomeOverlay').remove()" style="
        background:linear-gradient(135deg,#FFD700,#C8A600);
        color:#7B0D1E;
        border:none;
        border-radius:50px;
        padding:14px 40px;
        font-family:'Baloo 2',sans-serif;
        font-size:1.15rem;
        font-weight:800;
        cursor:pointer;
        box-shadow:0 4px 24px rgba(255,215,0,0.5);
        transition:all 0.2s;
        letter-spacing:0.5px;
      " onmouseover="this.style.transform='translateY(-3px) scale(1.04)'"
         onmouseout="this.style.transform='translateY(0) scale(1)'">
        🙏 प्रवेश करें — जय श्री राम
      </button>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
}

/* ============================================
   🔔 TOAST NOTIFICATION
   ============================================ */
function showNotification(msg, type = 'info') {
  const existing = document.querySelector('.toast-notif');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast-notif';
  toast.textContent = msg;

  const colors = { warning: '#FF6B00', success: '#25D366', info: '#9B1B30' };

  toast.style.cssText = `
    position:fixed;
    top:120px;
    left:50%;
    transform:translateX(-50%) translateY(-20px);
    background:${colors[type] || colors.info};
    color:white;
    padding:14px 28px;
    border-radius:50px;
    font-family:'Baloo 2',sans-serif;
    font-size:1rem;
    font-weight:700;
    z-index:3000;
    box-shadow:0 8px 30px rgba(0,0,0,0.4);
    transition:all 0.3s ease;
    white-space:nowrap;
    max-width:92vw;
    text-align:center;
    border:2px solid rgba(255,215,0,0.3);
    opacity:0;
  `;
  document.body.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.transform = 'translateX(-50%) translateY(0)';
    toast.style.opacity   = '1';
  });

  setTimeout(() => {
    toast.style.opacity   = '0';
    toast.style.transform = 'translateX(-50%) translateY(-20px)';
    setTimeout(() => toast.remove(), 400);
  }, 4000);
}

/* ============================================
   🪟 MODAL HELPERS
   ============================================ */
function showModal(title, msg) {
  const overlay = document.getElementById('modalOverlay');
  const titleEl = document.getElementById('modalTitle');
  const msgEl   = document.getElementById('modalMsg');
  if (!overlay) return;
  if (titleEl) titleEl.textContent = title;
  if (msgEl)   msgEl.textContent   = msg;
  overlay.classList.add('active');
}

window.closeModal = function () {
  const overlay = document.getElementById('modalOverlay');
  if (overlay) overlay.classList.remove('active');
};

/* ============================================
   💛 RECENT DONORS TICKER
   ============================================ */

// Seed names shown on first load (no amounts shown — privacy)
const SEED_DONORS = [
  'राम प्रसाद यादव', 'सुनीता देवी', 'मनोज कुमार सिंह', 'प्रिया शर्मा',
  'विजय कुमार', 'अनिता झा', 'रवि नारायण', 'ममता देवी',
  'संजय पटेल', 'पूनम कुमारी', 'दिनेश राय', 'कविता सिंह',
  'अमर नाथ', 'गीता देवी', 'भरत लाल', 'रेखा देवी',
  'नरेश कुमार', 'सरिता झा', 'मोहन लाल', 'उषा देवी'
];

function initDonorsTicker() {
  const ticker  = document.getElementById('donorsTicker');
  if (!ticker) return;

  // Merge seed + any stored real donors
  const stored = JSON.parse(localStorage.getItem('maha_donors') || '[]');
  // stored = [{name, time}, ...]
  const allNames = [...SEED_DONORS.map(n => ({ name: n, time: '' })), ...stored].slice(-40);

  if (allNames.length === 0) {
    ticker.innerHTML = '<span class="donors-empty">दान करने वाले पहले भक्त बनें 🙏</span>';
    return;
  }

  // Build double set for seamless loop
  const html = [...allNames, ...allNames].map(d => `
    <span class="donor-chip">
      ${d.name}${d.time ? `<span class="donor-time">${d.time}</span>` : ''}
    </span>
  `).join('');
  ticker.innerHTML = html;

  // Adjust animation speed based on count (more names = slower)
  const dur = Math.max(20, allNames.length * 1.8);
  ticker.style.animationDuration = dur + 's';
}

// Add a real donor to the ticker + localStorage
window.addDonorToTicker = function(name) {
  if (!name) return;
  const stored = JSON.parse(localStorage.getItem('maha_donors') || '[]');
  const time   = new Date().toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' });
  stored.unshift({ name, time });
  // Keep max 20 real donors
  const trimmed = stored.slice(0, 20);
  localStorage.setItem('maha_donors', JSON.stringify(trimmed));
  // Re-render ticker
  initDonorsTicker();
};

// initDonorsTicker is called inside the main DOMContentLoaded handler above

/* ============================================
   🚩 BHAGWA THEME TOGGLE
   ============================================ */
window.toggleBhagwaMode = function () {
  const isOn = document.getElementById('themeToggle').checked;
  document.body.classList.toggle('bhagwa', isOn);
  localStorage.setItem('bhagwa_mode', isOn ? '1' : '0');
};

// Restore saved theme preference on page load
(function () {
  if (localStorage.getItem('bhagwa_mode') === '1') {
    document.body.classList.add('bhagwa');
    document.addEventListener('DOMContentLoaded', () => {
      const t = document.getElementById('themeToggle');
      if (t) t.checked = true;
    });
  }
}());
