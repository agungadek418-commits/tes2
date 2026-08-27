/* ============================================================
   LANGUAGE (i18n) ENGINE
   Reads data-i18n-en / data-i18n-id attributes on any element and
   swaps innerHTML (or content/value for meta/inputs) when the
   language changes. Persists the choice in localStorage and keeps
   every lang-switch instance on the page (desktop + mobile) in sync.
   ============================================================ */
const I18N_STORAGE_KEY = 'mha-lang';

function getStoredLang(){
  try {
    const saved = localStorage.getItem(I18N_STORAGE_KEY);
    if (saved === 'en' || saved === 'id') return saved;
  } catch(e) {}
  const htmlLang = document.documentElement.getAttribute('lang');
  return htmlLang === 'en' ? 'en' : 'id';
}

function applyLanguage(lang){
  if (lang !== 'en' && lang !== 'id') lang = 'id';

  document.querySelectorAll('[data-i18n-en]').forEach(el => {
    const value = el.getAttribute(lang === 'en' ? 'data-i18n-en' : 'data-i18n-id');
    if (value === null) return;
    if (el.tagName === 'META') {
      el.setAttribute('content', value);
    } else if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
      el.setAttribute('placeholder', value);
    } else if (el.tagName === 'TITLE') {
      document.title = value;
    } else {
      el.innerHTML = value;
    }
  });

  document.documentElement.setAttribute('lang', lang);

  // Sync every lang-switch widget on the page (desktop + mobile)
  document.querySelectorAll('.lang-switch').forEach(wrap => {
    const trigger = wrap.querySelector('.lang-trigger');
    const options = wrap.querySelectorAll('.lang-option');
    options.forEach(opt => {
      const isActive = opt.dataset.lang === lang;
      opt.classList.toggle('is-active', isActive);
      if (isActive && trigger) {
        const flagSVG = opt.querySelector('.flag svg');
        const triggerFlag = trigger.querySelector('.flag svg');
        if (flagSVG && triggerFlag) triggerFlag.outerHTML = flagSVG.outerHTML;
        const code = opt.dataset.code || lang.toUpperCase();
        const codeEl = trigger.querySelector('.lang-code');
        if (codeEl) codeEl.textContent = code;
      }
    });
  });

  try { localStorage.setItem(I18N_STORAGE_KEY, lang); } catch(e) {}
}

document.querySelectorAll('.lang-option').forEach(opt => {
  opt.addEventListener('click', () => {
    const lang = opt.dataset.lang === 'en' ? 'en' : 'id';
    applyLanguage(lang);
  });
});

applyLanguage(getStoredLang());

/* ============================================================
   NAVBAR SCROLL STATE
   ============================================================ */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
}, { passive:true });

/* MOBILE MENU */
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
burger.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  mobileMenu.classList.remove('open');
  burger.classList.remove('open');
}));

/* ACTIVE NAV LINK ON SCROLL */
const sections = ['home','about','services','journey','faq'].map(id => document.getElementById(id));
const navAnchors = document.querySelectorAll('.nav-links a');
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    }
  });
}, { rootMargin: '-45% 0px -45% 0px' });
sections.forEach(s => s && navObserver.observe(s));

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold:0.15 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* ============================================================
   COUNTER UP
   ============================================================ */
function animateCounter(el){
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const duration = 1400;
  const start = performance.now();
  function step(now){
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    const val = Math.round(target * eased);
    el.textContent = val + suffix;
    if(p < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.querySelectorAll('[data-counter]').forEach(animateCounter);
      statObserver.unobserve(entry.target);
    }
  });
}, { threshold:0.4 });
document.querySelectorAll('.stats-grid, .hero-stats, .service-grid').forEach(el => statObserver.observe(el));

/* ============================================================
   TIMELINE PROGRESS + ITEM REVEAL
   ============================================================ */
const tlProgress = document.getElementById('tlProgress');
const timelineEl = document.querySelector('.timeline');
const tlItems = document.querySelectorAll('.tl-item');

function updateTimeline(){
  if(!timelineEl) return;
  const rect = timelineEl.getBoundingClientRect();
  const vh = window.innerHeight;
  const total = rect.height;
  const visible = Math.min(Math.max(vh * 0.75 - rect.top, 0), total);
  const pct = total > 0 ? (visible / total) * 100 : 0;
  tlProgress.style.height = pct + '%';
}
window.addEventListener('scroll', updateTimeline, { passive:true });
window.addEventListener('resize', updateTimeline);
updateTimeline();

const tlObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if(entry.isIntersecting) entry.target.classList.add('in-view');
  });
}, { threshold:0.5 });
tlItems.forEach(el => tlObserver.observe(el));

/* ============================================================
   EXPERIENCE PARALLAX
   ============================================================ */
const expVisual = document.getElementById('expVisual');
const expSection = document.querySelector('.experience');
function updateParallax(){
  if(!expSection) return;
  const rect = expSection.getBoundingClientRect();
  const offset = rect.top * 0.12;
  expVisual.style.transform = `translateY(${offset}px)`;
}
window.addEventListener('scroll', updateParallax, { passive:true });
updateParallax();
/* ============================================================
   LANGUAGE SWITCH
   ============================================================ */
function setupLangSwitch(switchId, triggerId, menuId){
  const wrap = document.getElementById(switchId);
  const trigger = document.getElementById(triggerId);
  const menu = document.getElementById(menuId);
  if(!wrap || !trigger || !menu) return;

  function close(){
    wrap.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  }
  function toggle(){
    const open = wrap.classList.toggle('open');
    trigger.setAttribute('aria-expanded', open);
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle();
  });

  menu.querySelectorAll('.lang-option').forEach(opt => {
    // Language + content swap is handled globally by applyLanguage();
    // this listener just closes the dropdown after a choice is made.
    opt.addEventListener('click', close);
  });

  document.addEventListener('click', (e) => {
    if(!wrap.contains(e.target)) close();
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') close();
  });
}
setupLangSwitch('langSwitch', 'langTrigger', 'langMenu');
setupLangSwitch('langSwitchMobile', 'langTriggerMobile', 'langMenuMobile');

/* ============================================================
   SERVICES DROPDOWN (desktop nav)
   ============================================================ */
(function(){
  const item = document.getElementById('servicesDropdown');
  const trigger = document.getElementById('servicesDropdownTrigger');
  if(!item || !trigger) return;

  function close(){
    item.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  }
  function toggle(){
    const open = item.classList.toggle('open');
    trigger.setAttribute('aria-expanded', open);
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle();
  });
  document.addEventListener('click', (e) => {
    if(!item.contains(e.target)) close();
  });
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape') close();
  });
  item.querySelectorAll('.nav-dropdown-item').forEach(a => a.addEventListener('click', close));
})();

/* ============================================================
   SERVICES DROPDOWN (mobile accordion)
   ============================================================ */
(function(){
  const wrap = document.getElementById('mmServicesDropdown');
  const trigger = document.getElementById('mmServicesTrigger');
  if(!wrap || !trigger) return;

  trigger.addEventListener('click', () => {
    const open = wrap.classList.toggle('open');
    trigger.setAttribute('aria-expanded', open);
  });
})();

/* ============================================================
   PRIVACY POLICY MODAL
   ============================================================ */
const privacyModal = document.getElementById('privacyModal');
if (privacyModal) {
  const privacyOverlay = document.getElementById('privacyModalOverlay');
  const privacyClose = document.getElementById('privacyModalClose');
  const privacyTriggers = document.querySelectorAll('.btn-privasi');

  function openPrivacyModal(){
    privacyModal.classList.add('open');
    privacyModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closePrivacyModal(){
    privacyModal.classList.remove('open');
    privacyModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  privacyTriggers.forEach(btn => btn.addEventListener('click', openPrivacyModal));
  privacyOverlay.addEventListener('click', closePrivacyModal);
  privacyClose.addEventListener('click', closePrivacyModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && privacyModal.classList.contains('open')) closePrivacyModal();
  });
}

/* ============================================================
   FAQ ACCORDION
   ============================================================ */
(function(){
  const faqItems = document.querySelectorAll('.faq-item');
  if(!faqItems.length) return;

  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-question');
    if(!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Accordion behaviour: close the others when one opens
      faqItems.forEach(other => {
        if(other !== item){
          other.classList.remove('open');
          const otherBtn = other.querySelector('.faq-question');
          if(otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', !isOpen);
      btn.setAttribute('aria-expanded', String(!isOpen));
    });
  });
})();

/* ============================================================
   FAQ: VIEW ALL TOGGLE
   ============================================================ */
(function(){
  const faqList = document.getElementById('faqList');
  const toggleBtn = document.getElementById('faqToggleBtn');
  if(!faqList || !toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const expanded = faqList.classList.toggle('expanded');
    toggleBtn.classList.toggle('is-open', expanded);
    toggleBtn.setAttribute('aria-expanded', String(expanded));
    if(!expanded){
      document.getElementById('faq')?.scrollIntoView({ behavior:'smooth', block:'start' });
    }
  });
})();

/* ============================================================
   GALLERY: FILTER + LIGHTBOX (only runs on gallery.html)
   ============================================================ */
const galleryGrid = document.getElementById('galleryGrid');
if (galleryGrid) {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(galleryGrid.querySelectorAll('.gallery-item'));
  const galleryEmpty = document.getElementById('galleryEmpty');

  const galleryRevealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('gi-visible');
        galleryRevealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  galleryItems.forEach(item => galleryRevealObserver.observe(item));

  function applyFilter(filter) {
    let visibleCount = 0;
    galleryItems.forEach(item => {
      const match = filter === 'all' || item.dataset.category === filter;
      item.classList.toggle('gi-hidden', !match);
      if (match) {
        visibleCount++;
        if (!item.classList.contains('gi-visible')) {
          galleryRevealObserver.observe(item);
        }
      }
    });
    if (galleryEmpty) galleryEmpty.hidden = visibleCount !== 0;
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      applyFilter(btn.dataset.filter);
    });
  });

  /* Pre-select filter from ?category= link (e.g. coming from a service card) */
  const requestedCategory = new URLSearchParams(window.location.search).get('category');
  if (requestedCategory) {
    const matchBtn = Array.from(filterBtns).find(b => b.dataset.filter === requestedCategory);
    if (matchBtn) matchBtn.click();
  }

  /* LIGHTBOX */
  const lightbox = document.getElementById('lightbox');
  const lbImage = document.getElementById('lbImage');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  let currentIndex = 0;

  function visibleItems() {
    return galleryItems.filter(item => !item.classList.contains('gi-hidden'));
  }

  function openLightbox(item) {
    const items = visibleItems();
    currentIndex = items.indexOf(item);
    renderLightbox(items);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function renderLightbox(items) {
    const item = items[currentIndex];
    const img = item.querySelector('img');
    const title = item.querySelector('.gi-title');
    const tag = item.querySelector('.gi-tag');
    lbImage.src = img.src.replace(/\/\d+\/\d+$/, '/1400/1000');
    lbImage.alt = img.alt;
    lbCaption.textContent = (tag ? tag.textContent + ' — ' : '') + (title ? title.textContent : '');
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function step(dir) {
    const items = visibleItems();
    currentIndex = (currentIndex + dir + items.length) % items.length;
    renderLightbox(items);
  }

  galleryItems.forEach(item => {
    item.addEventListener('click', () => openLightbox(item));
    item.setAttribute('tabindex', '0');
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(item); }
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => step(-1));
  lbNext.addEventListener('click', () => step(1));
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });
}