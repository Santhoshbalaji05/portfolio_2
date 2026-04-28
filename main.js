/* ============================================================
   SANTHOSH B — PORTFOLIO JAVASCRIPT
   Features: Loader, Cursor, Navbar, Typing, Scroll Animations,
             Skill Bars, Stats Counter, Theme Toggle, Contact Form
   Author: Claude for Santhosh B
============================================================ */

'use strict';

/* ─────────────────────────────────────────────
   1. LOADER
───────────────────────────────────────────── */
(function initLoader() {
  const loader   = document.getElementById('loader');
  const progress = document.getElementById('loaderProgress');

  let pct = 0;
  const interval = setInterval(() => {
    pct += Math.random() * 18 + 5;
    if (pct >= 100) {
      pct = 100;
      clearInterval(interval);
      progress.style.width = '100%';
      setTimeout(() => {
        loader.classList.add('hidden');
        // Trigger hero animations after loader
        document.querySelectorAll('.hero .reveal-up').forEach(el => {
          el.classList.add('visible');
        });
        startStats();
      }, 400);
    }
    progress.style.width = pct + '%';
  }, 60);

  // Safety: remove loader after 3s regardless
  setTimeout(() => loader.classList.add('hidden'), 3000);
})();


/* ─────────────────────────────────────────────
   2. CUSTOM CURSOR
───────────────────────────────────────────── */
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');

  if (!dot || !ring) return;

  let mouseX = -100, mouseY = -100;
  let ringX  = -100, ringY  = -100;
  let rafId;

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  // Smooth ring follow via rAF
  function animateRing() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    rafId = requestAnimationFrame(animateRing);
  }
  animateRing();

  // Expand ring on interactive elements
  document.querySelectorAll('a, button, .project-card, .cert-card, .ach-card, .highlight-item').forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('expand'));
    el.addEventListener('mouseleave', () => ring.classList.remove('expand'));
  });
})();


/* ─────────────────────────────────────────────
   3. NAVBAR — Scroll & Mobile
───────────────────────────────────────────── */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  const navItems  = document.querySelectorAll('.nav-link');
  const sections  = document.querySelectorAll('section[id]');

  // Scrolled style
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    updateActiveNav();
  }, { passive: true });

  // Mobile menu
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
  });

  // Close on link click
  navItems.forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
    });
  });

  // Active section highlighting
  function updateActiveNav() {
    const scrollPos = window.scrollY + 120;
    sections.forEach(section => {
      if (scrollPos >= section.offsetTop && scrollPos < section.offsetTop + section.offsetHeight) {
        navItems.forEach(link => {
          link.classList.toggle('active', link.dataset.section === section.id);
        });
      }
    });
  }
  updateActiveNav();
})();


/* ─────────────────────────────────────────────
   4. THEME TOGGLE
───────────────────────────────────────────── */
(function initTheme() {
  const btn   = document.getElementById('themeToggle');
  const icon  = document.getElementById('themeIcon');
  const root  = document.documentElement;

  const saved = localStorage.getItem('sb-theme') || 'dark';
  root.setAttribute('data-theme', saved);
  updateIcon(saved);

  btn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next    = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('sb-theme', next);
    updateIcon(next);
  });

  function updateIcon(theme) {
    icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
  }
})();


/* ─────────────────────────────────────────────
   5. TYPING ANIMATION (Hero)
───────────────────────────────────────────── */
(function initTyping() {
  const el    = document.getElementById('typingText');
  if (!el) return;

  const words = [
    'Full Stack Apps',
    'AI-Powered Systems',
    'Scalable APIs',
    'Intelligent Chatbots',
    'React Interfaces',
    'Data-Driven Solutions',
  ];

  let wordIdx = 0, charIdx = 0, deleting = false;
  const TYPING_SPEED  = 80;
  const DELETE_SPEED  = 45;
  const PAUSE_END     = 1800;
  const PAUSE_START   = 300;

  function tick() {
    const word    = words[wordIdx];
    const current = word.substring(0, charIdx);
    el.textContent = current;

    if (!deleting && charIdx === word.length) {
      setTimeout(() => { deleting = true; tick(); }, PAUSE_END);
      return;
    }

    if (deleting && charIdx === 0) {
      deleting = false;
      wordIdx  = (wordIdx + 1) % words.length;
      setTimeout(tick, PAUSE_START);
      return;
    }

    charIdx += deleting ? -1 : 1;
    setTimeout(tick, deleting ? DELETE_SPEED : TYPING_SPEED);
  }
  tick();
})();


/* ─────────────────────────────────────────────
   6. SCROLL REVEAL (IntersectionObserver)
───────────────────────────────────────────── */
(function initReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Animate skill bars when they enter viewport
        entry.target.querySelectorAll('.skill-fill[data-width]').forEach(bar => {
          animateSkillBar(bar);
        });
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
    // Skip hero reveals — they're handled by loader
    if (!el.closest('#home')) {
      observer.observe(el);
    }
  });

  // Also observe skill categories for bar animation
  document.querySelectorAll('.skill-category').forEach(cat => {
    const catObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.querySelectorAll('.skill-fill[data-width]').forEach(bar => {
            animateSkillBar(bar);
          });
          catObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    catObserver.observe(cat);
  });
})();

function animateSkillBar(bar) {
  const target = parseInt(bar.dataset.width, 10);
  bar.style.width = '0%';
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      bar.style.width = target + '%';
    });
  });
}


/* ─────────────────────────────────────────────
   7. STATS COUNTER (Hero)
───────────────────────────────────────────── */
function startStats() {
  document.querySelectorAll('.stat-num[data-target]').forEach(el => {
    const target  = parseInt(el.dataset.target, 10);
    const dur     = 1400;
    const step    = 16;
    const increments = Math.ceil(target / (dur / step));
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + increments, target);
      el.textContent = current;
      if (current >= target) clearInterval(timer);
    }, step);
  });
}


/* ─────────────────────────────────────────────
   8. SCROLL TO TOP BUTTON
───────────────────────────────────────────── */
(function initScrollTop() {
  const btn = document.getElementById('scrollTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();


/* ─────────────────────────────────────────────
   9. CONTACT FORM (simulated submit)
───────────────────────────────────────────── */
(function initContactForm() {
  const form    = document.getElementById('contactForm');
  const success = document.getElementById('formSuccess');
  const submitBtn = document.getElementById('submitBtn');

  if (!form) return;

  form.addEventListener('submit', async e => {
    e.preventDefault();

    // Update button state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>Sending…</span> <i class="fas fa-spinner fa-spin"></i>';

    // Simulate async send (replace with real API if needed)
    await new Promise(r => setTimeout(r, 1800));

    submitBtn.innerHTML = '<span>Send Message</span> <i class="fas fa-paper-plane"></i>';
    submitBtn.disabled  = false;
    success.classList.add('show');
    form.reset();

    setTimeout(() => success.classList.remove('show'), 5000);
  });
})();


/* ─────────────────────────────────────────────
   10. SMOOTH SECTION TRANSITIONS
       (adds stagger to child cards when section enters)
───────────────────────────────────────────── */
(function initCardStagger() {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const cards = entry.target.querySelectorAll('.project-card, .ach-card, .cert-card, .skill-category');
        cards.forEach((card, i) => {
          card.style.transitionDelay = (i * 0.08) + 's';
        });
        sectionObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });

  document.querySelectorAll('.projects, .achievements, .skills').forEach(sec => {
    sectionObserver.observe(sec);
  });
})();


/* ─────────────────────────────────────────────
   11. PARALLAX ORBs (subtle mouse parallax)
───────────────────────────────────────────── */
(function initParallax() {
  const orbs = document.querySelectorAll('.orb');
  document.addEventListener('mousemove', e => {
    const cx = window.innerWidth  / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    orbs.forEach((orb, i) => {
      const strength = (i + 1) * 10;
      orb.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
    });
  }, { passive: true });
})();


/* ─────────────────────────────────────────────
   12. ACTIVE LINK SMOOTH SCROLL
───────────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH = document.getElementById('navbar').offsetHeight;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});


/* ─────────────────────────────────────────────
   13. TILT EFFECT on Project Cards
───────────────────────────────────────────── */
(function initTilt() {
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x    = e.clientX - rect.left;
      const y    = e.clientY - rect.top;
      const cx   = rect.width  / 2;
      const cy   = rect.height / 2;
      const rotX = -((y - cy) / cy) * 5;
      const rotY =  ((x - cx) / cx) * 5;

      card.style.transform = `translateY(-6px) perspective(600px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();


/* ─────────────────────────────────────────────
   14. COPY EMAIL on click
───────────────────────────────────────────── */
(function initCopyEmail() {
  const emailLinks = document.querySelectorAll('a[href^="mailto"]');
  emailLinks.forEach(link => {
    link.addEventListener('click', e => {
      const email = link.href.replace('mailto:', '');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(email).catch(() => {});
      }
    });
  });
})();
