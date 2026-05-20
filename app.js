/* ============================================
   KALPVRUKSH AI — JavaScript
   Interactions, Animations, Razorpay Payments
   ============================================

   ⚠️  SECURITY NOTICE:
   Only the KEY ID is used here (safe for frontend).
   The SECRET KEY must ONLY be used server-side
   (Node.js / PHP / Python backend) to:
     1. Create Razorpay Orders via API
     2. Verify payment signatures (HMAC SHA256)
   NEVER paste the secret key in frontend JS.
   ============================================ */

// ---- Razorpay Config ----
const RZP_KEY_ID = 'rzp_live_RjuMJDkFRxuYbE';

// ---- Product Catalog ----
const PRODUCTS = {
  nabaratri: {
    name: 'Nabaratri Edition Prompt Book',
    description: 'AI Prompt Pack for Sales Teams | Kalpvruksh AI',
    amount: 2000,        // in paise (₹20 × 100)
    currency: 'INR',
    image: 'logo.png',
  },
  ai_india: {
    name: 'AI for Indian Businesses',
    description: 'Strategic AI guide for Indian businesses | Kalpvruksh AI',
    amount: 29900,       // ₹299
    currency: 'INR',
    image: 'logo.png',
  },
  sales_auto: {
    name: 'Sales Automation Playbook',
    description: 'Complete sales automation guide | Kalpvruksh AI',
    amount: 24900,       // ₹249
    currency: 'INR',
    image: 'logo.png',
  },
  prompt_master: {
    name: 'AI Prompt Masterclass',
    description: 'Master AI prompts for sales | Kalpvruksh AI',
    amount: 19900,       // ₹199
    currency: 'INR',
    image: 'logo.png',
  },
  starter: {
    name: 'Starter Plan — Kalpvruksh AI',
    description: 'Starter plan — Free access',
    amount: 0,
    currency: 'INR',
    image: 'logo.png',
    isFree: true,
  },
  pro: {
    name: 'Pro Plan — Kalpvruksh AI',
    description: 'Pro monthly subscription | 25+ templates, AI prompts & more',
    amount: 49900,       // ₹499
    currency: 'INR',
    image: 'logo.png',
  },
  team: {
    name: 'Team Plan — Kalpvruksh AI',
    description: 'Team plan for up to 10 users | Kalpvruksh AI',
    amount: 199900,      // ₹1999
    currency: 'INR',
    image: 'logo.png',
  },
  template_pack: {
    name: 'Template Pack — Kalpvruksh AI',
    description: '25+ high-converting email templates for Indian sales teams',
    amount: 49900,       // ₹499
    currency: 'INR',
    image: 'logo.png',
  },
};

// ---- Open Payment (Razorpay Checkout) ----
function openPayment(productKey) {
  const product = PRODUCTS[productKey];
  if (!product) return;

  // Handle free plans
  if (product.isFree || product.amount === 0) {
    showPayModal('free', null, product.name);
    return;
  }

  // Prefill data (can be collected via a form first)
  const options = {
    key: RZP_KEY_ID,
    amount: product.amount,
    currency: product.currency,
    name: 'Kalpvruksh AI',
    description: product.description,
    image: window.location.origin + '/' + product.image,

    // ⚠️  For production: generate order_id from your backend
    // using Razorpay Orders API with the SECRET KEY.
    // order_id: 'order_XXXXXXXXXXXXXXXX',

    handler: function (response) {
      // Payment successful
      onPaymentSuccess(response, product);
    },

    prefill: {
      name: '',
      email: '',
      contact: '',
    },

    notes: {
      product: product.name,
      source: 'kalpvruksh_website',
    },

    theme: {
      color: '#06b6d4',
      backdrop_color: '#030c12',
    },

    modal: {
      ondismiss: function () {
        // User closed the payment modal
        console.log('Payment dismissed by user');
      },
    },
  };

  const rzp = new Razorpay(options);

  rzp.on('payment.failed', function (response) {
    onPaymentFailed(response);
  });

  rzp.open();
}

// ---- Payment Success Handler ----
function onPaymentSuccess(response, product) {
  const paymentId = response.razorpay_payment_id;
  const orderId   = response.razorpay_order_id || 'N/A';
  const signature = response.razorpay_signature  || 'N/A';

  // Log for debugging (remove in production)
  console.log('✅ Payment Success:', paymentId);

  // ⚠️  IMPORTANT: In production, send paymentId + orderId + signature
  // to your backend to verify using HMAC SHA256 with the secret key.
  // Example:
  //   fetch('/api/verify-payment', {
  //     method: 'POST',
  //     body: JSON.stringify({ payment_id: paymentId, order_id: orderId, signature }),
  //   });

  showPayModal('success', paymentId, product.name);
}

// ---- Payment Failed Handler ----
function onPaymentFailed(response) {
  const code = response.error.code;
  const desc = response.error.description;
  console.error('❌ Payment Failed:', code, desc);
  showPayModal('failed', null, null, desc);
}

// ---- Payment Result Modal ----
function showPayModal(type, paymentId, productName, errorMsg) {
  const overlay  = document.getElementById('payOverlay');
  const modal    = document.getElementById('payModal');
  const icon     = document.getElementById('payModalIcon');
  const title    = document.getElementById('payModalTitle');
  const desc     = document.getElementById('payModalDesc');
  const idEl     = document.getElementById('payModalId');
  const btn      = document.getElementById('payModalBtn');

  overlay.style.display = 'block';
  modal.style.display   = 'flex';

  // Animate in
  requestAnimationFrame(() => {
    overlay.classList.add('pay-overlay-active');
    modal.classList.add('pay-modal-active');
  });

  if (type === 'success') {
    icon.textContent  = '🎉';
    title.textContent = 'Payment Successful!';
    desc.textContent  = `Thank you for purchasing "${productName}". You'll receive access details on your email shortly.`;
    idEl.innerHTML    = `<span class="pay-id-label">Payment ID</span><span class="pay-id-val">${paymentId}</span>`;
    btn.style.display = 'block';
    btn.textContent   = 'Continue →';
    modal.classList.remove('pay-modal-fail');
    modal.classList.add('pay-modal-ok');
  } else if (type === 'failed') {
    icon.textContent  = '❌';
    title.textContent = 'Payment Failed';
    desc.textContent  = errorMsg || 'Something went wrong. Please try again or use a different payment method.';
    idEl.innerHTML    = '';
    btn.style.display = 'block';
    btn.textContent   = 'Try Again';
    btn.onclick       = () => closePayModal();
    modal.classList.remove('pay-modal-ok');
    modal.classList.add('pay-modal-fail');
  } else if (type === 'free') {
    icon.textContent  = '🌱';
    title.textContent = 'Welcome to Kalpvruksh AI!';
    desc.textContent  = `Your free Starter account for "${productName}" is ready. Sign up with your email to get started.`;
    idEl.innerHTML    = `<input type="email" id="freeEmailInput" class="pay-email-input" placeholder="Enter your email..."/>`;
    btn.style.display = 'block';
    btn.textContent   = 'Activate Free Account →';
    btn.onclick       = activateFreeAccount;
    modal.classList.remove('pay-modal-fail');
    modal.classList.add('pay-modal-ok');
  }
}

function activateFreeAccount() {
  const emailInput = document.getElementById('freeEmailInput');
  if (!emailInput) return;
  const email = emailInput.value.trim();
  if (!email || !email.includes('@')) {
    emailInput.style.borderColor = '#ef4444';
    emailInput.placeholder = 'Please enter a valid email!';
    return;
  }
  document.getElementById('payModalIcon').textContent  = '✅';
  document.getElementById('payModalTitle').textContent = 'You\'re all set!';
  document.getElementById('payModalDesc').textContent  = `We'll send your free access to ${email} shortly.`;
  document.getElementById('payModalId').innerHTML       = '';
  const btn = document.getElementById('payModalBtn');
  btn.textContent = 'Close';
  btn.onclick     = closePayModal;
}

function closePayModal() {
  const overlay = document.getElementById('payOverlay');
  const modal   = document.getElementById('payModal');
  overlay.classList.remove('pay-overlay-active');
  modal.classList.remove('pay-modal-active', 'pay-modal-ok', 'pay-modal-fail');
  setTimeout(() => {
    overlay.style.display = 'none';
    modal.style.display   = 'none';
    // Reset modal button for next use
    const btn = document.getElementById('payModalBtn');
    btn.onclick = closePayModal;
  }, 300);
}


// ===================================================
//   EXISTING SITE INTERACTIONS (UNCHANGED BELOW)
// ===================================================

// ---- Navbar Scroll Effect ----
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// ---- Hamburger Menu ----
const hamburger = document.getElementById('navHamburger');
const navLinks  = document.getElementById('navLinks');

function openMobileMenu() {
  navLinks.classList.add('open');
  hamburger.classList.add('active');
  hamburger.setAttribute('aria-expanded', 'true');
}

function closeMobileMenu() {
  navLinks.classList.remove('open');
  hamburger.classList.remove('active');
  hamburger.setAttribute('aria-expanded', 'false');
}

hamburger.addEventListener('click', () => {
  navLinks.classList.contains('open') ? closeMobileMenu() : openMobileMenu();
});

// Close when a nav link is clicked
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', closeMobileMenu);
});

// Close when clicking outside the navbar
document.addEventListener('click', e => {
  if (navLinks.classList.contains('open') &&
      !navLinks.contains(e.target) &&
      !hamburger.contains(e.target)) {
    closeMobileMenu();
  }
});

// ---- Background Particles ----
function createParticles() {
  const container   = document.getElementById('bgParticles');
  const colors      = ['#06b6d4', '#0ea5e9', '#22d3ee', '#0891b2', '#38bdf8', '#0e7490'];
  const particleCount = 35;
  for (let i = 0; i < particleCount; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    const size     = Math.random() * 4 + 1;
    const color    = colors[Math.floor(Math.random() * colors.length)];
    const left     = Math.random() * 100;
    const duration = Math.random() * 20 + 15;
    const delay    = Math.random() * 20;
    particle.style.cssText = `
      width:${size}px; height:${size}px; background:${color};
      left:${left}%; bottom:-10px;
      animation-duration:${duration}s; animation-delay:${delay}s;
      box-shadow:0 0 ${size * 3}px ${color};
    `;
    container.appendChild(particle);
  }
}
createParticles();

// ---- Scroll Reveal ----
function initScrollReveal() {
  const elements = document.querySelectorAll(
    '.strip-item, .step-card, .testimonial-card, .ebook-card, .pricing-card, .section-header'
  );
  elements.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 0.1}s`;
  });
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );
  elements.forEach(el => observer.observe(el));
}
initScrollReveal();

// ---- Typing Animation ----
function initTypingEffect() {
  const el = document.querySelector('.typing-text');
  if (!el) return;
  const texts = [
    'Rajesh Sharma, CTO @ Tata Power',
    'Priya Mehta, Founder @ FinStart',
    'Arjun Nair, VP Sales @ Infosys',
    'Kavya Reddy, CEO @ MedTech India',
  ];
  let tIdx = 0, cIdx = 0, isDeleting = false, isPaused = false;
  function type() {
    const cur = texts[tIdx];
    if (!isDeleting) {
      el.textContent = cur.substring(0, cIdx + 1);
      cIdx++;
      if (cIdx === cur.length) { isPaused = true; setTimeout(() => { isPaused = false; isDeleting = true; }, 2500); }
    } else {
      el.textContent = cur.substring(0, cIdx - 1);
      cIdx--;
      if (cIdx === 0) { isDeleting = false; tIdx = (tIdx + 1) % texts.length; }
    }
    if (!isPaused) setTimeout(type, isDeleting ? 40 : 70);
    else setTimeout(type, 100);
  }
  type();
}
initTypingEffect();

// ---- Waitlist Form ----
function joinWaitlist() {
  const emailInput = document.getElementById('waitlistEmail');
  const form       = document.getElementById('chatbotForm');
  const success    = document.getElementById('waitlistSuccess');
  const email      = emailInput.value.trim();
  if (!email || !email.includes('@')) {
    emailInput.style.borderColor = '#ef4444';
    emailInput.style.boxShadow   = '0 0 0 4px rgba(239,68,68,0.1)';
    setTimeout(() => { emailInput.style.borderColor = ''; emailInput.style.boxShadow = ''; }, 2000);
    return;
  }
  form.style.opacity  = '0';
  form.style.transform = 'translateY(-8px)';
  setTimeout(() => {
    form.style.display = 'none';
    success.style.display = 'flex';
    success.style.opacity = '0';
    success.style.transform = 'translateY(8px)';
    setTimeout(() => {
      success.style.transition = 'all 0.4s ease';
      success.style.opacity    = '1';
      success.style.transform  = 'translateY(0)';
    }, 50);
  }, 300);
}

// ---- E-Book Search ----
document.getElementById('ebookSearch').addEventListener('input', function () {
  const q = this.value.toLowerCase();
  document.querySelectorAll('.ebook-card').forEach(card => {
    const title  = card.querySelector('.ebook-title')?.textContent?.toLowerCase() || '';
    const author = card.querySelector('.ebook-author')?.textContent?.toLowerCase() || '';
    card.style.display = (title.includes(q) || author.includes(q) || !q) ? '' : 'none';
  });
});

// ---- Counter Animation ----
function animateCounter(el, target, suffix = '') {
  const duration = 2000;
  const increment = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) { current = target; clearInterval(timer); }
    el.textContent = Math.floor(current) + suffix;
  }, 16);
}
const statsSection = document.getElementById('heroStats');
if (statsSection) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.stat-number').forEach((el, i) => {
          animateCounter(el, [25, 3, 10][i], ['+', 'x', '+'][i]);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  observer.observe(statsSection);
}

// ---- 3D Tilt on Cards ----
document.querySelectorAll('.ebook-card, .step-card, .testimonial-card, .pricing-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const rx   = ((e.clientY - rect.top)  / rect.height - 0.5) * -6;
    const ry   = ((e.clientX - rect.left) / rect.width  - 0.5) *  6;
    card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform  = '';
    card.style.transition = 'all 0.5s cubic-bezier(0.4,0,0.2,1)';
    setTimeout(() => { card.style.transition = ''; }, 500);
  });
});

// ---- Active Nav Highlight ----
const sections = document.querySelectorAll('section[id]');
const navItems  = document.querySelectorAll('.nav-link');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  navItems.forEach(item => {
    item.style.color = item.getAttribute('href') === `#${current}` ? 'var(--cyan)' : '';
  });
});

// ---- Announcement Banner ----
function createBanner() {
  const banner = document.createElement('div');
  banner.id    = 'siteBanner';
  banner.style.cssText = `
    position:fixed; top:0; left:0; right:0; z-index:1100;
    background:linear-gradient(135deg,#0e7490,#06b6d4,#0ea5e9);
    color:#fff; text-align:center; font-size:13px; font-weight:500;
    padding:10px 48px 10px 24px; display:flex; align-items:center;
    justify-content:center; gap:8px;
    box-shadow:0 2px 16px rgba(6,182,212,0.4);
  `;
  banner.innerHTML = `
    🔥 <strong>Special Offer:</strong> Nabaratri Edition Prompt Book now only <strong>₹20!</strong>
    &nbsp;<a href="#" onclick="openPayment('nabaratri');return false;" style="color:#fff;text-decoration:underline;font-weight:700;">Grab it now →</a>
    <button onclick="document.getElementById('siteBanner').remove();document.getElementById('navbar').style.top='0';" style="
      position:absolute;right:12px;top:50%;transform:translateY(-50%);
      background:rgba(255,255,255,0.2);border:none;color:#fff;cursor:pointer;
      width:26px;height:26px;border-radius:50%;font-size:15px;line-height:1;
    ">×</button>
  `;
  document.body.prepend(banner);
  navbar.style.top = '40px';
  let dismissed = false;
  window.addEventListener('scroll', () => {
    if (!dismissed && window.scrollY > 200) {
      banner.style.transform  = 'translateY(-100%)';
      banner.style.transition = 'transform 0.3s ease';
      navbar.style.top        = '0';
      dismissed               = true;
      setTimeout(() => banner.remove(), 400);
    }
  });
}
setTimeout(createBanner, 1500);

console.log('%c🌳 Kalpvruksh AI', 'color:#06b6d4;font-size:20px;font-weight:900;font-family:Outfit,sans-serif;');
console.log('%cPowered by BePrompter', 'color:#0ea5e9;font-size:14px;');
