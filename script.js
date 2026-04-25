/* =================================================
   Fresh Locker — Landing Page Scripts
   ================================================= */
(() => {
  'use strict';

  /* =====================================================
     0. Word-by-word reveal: split .reveal-words
     ===================================================== */
  const revealEls = document.querySelectorAll('.reveal-words');
  revealEls.forEach((el) => {
    // Process text nodes + <br> to preserve line breaks
    const fragments = [];
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const words = node.textContent.split(/\s+/).filter(Boolean);
        words.forEach((w) => fragments.push({ type: 'word', value: w }));
      } else if (node.nodeName === 'BR') {
        fragments.push({ type: 'br' });
      }
    });

    el.innerHTML = '';
    let wordIdx = 0;
    fragments.forEach((f) => {
      if (f.type === 'br') {
        el.appendChild(document.createElement('br'));
      } else {
        const mask = document.createElement('span');
        mask.className = 'word-mask';
        const inner = document.createElement('span');
        inner.className = 'word-inner';
        inner.textContent = f.value;
        inner.style.transitionDelay = (wordIdx * 60) + 'ms';
        mask.appendChild(inner);
        el.appendChild(mask);
        el.appendChild(document.createTextNode(' '));
        wordIdx++;
      }
    });
  });

  /* =====================================================
     1. GNB visibility
     ===================================================== */
  const gnb = document.getElementById('gnb');
  const HOVER_ZONE = 90;
  const HIDE_DELAY = 3000;
  let hideTimer = null;
  let currentSection = 1;

  const showGnb = () => {
    gnb.setAttribute('data-visible', 'true');
    clearTimeout(hideTimer);
  };
  const hideGnbNow = () => {
    if (currentSection === 1) return;
    gnb.setAttribute('data-visible', 'false');
  };
  const scheduleHide = () => {
    clearTimeout(hideTimer);
    if (currentSection === 1) return;
    hideTimer = setTimeout(hideGnbNow, HIDE_DELAY);
  };

  /* =====================================================
     2. Section tracking + dots + dark/light dot inversion
     ===================================================== */
  const sections = document.querySelectorAll('.section');
  const sectionDots = document.getElementById('sectionDots');
  const dots = document.querySelectorAll('.section-dots .dot');

  // Sections with dark background — dots should invert
  const darkSections = new Set(['section-1', 'section-11']);

  const setActiveDot = (n) => {
    dots.forEach((dot) => {
      const matches = parseInt(dot.dataset.section, 10) === n;
      dot.classList.toggle('active', matches);
    });
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
        const id = entry.target.id;
        if (!id) return;
        const n = parseInt(id.replace('section-', ''), 10);
        if (Number.isNaN(n)) return;
        currentSection = n;
        setActiveDot(n);

        // Invert dot colour on dark hero/CTA sections
        if (sectionDots) {
          sectionDots.classList.toggle('on-dark', darkSections.has(id));
        }

        if (n === 1) {
          showGnb();
          clearTimeout(hideTimer);
        } else {
          hideGnbNow();
        }
      }
    });
  }, { threshold: [0.5] });

  sections.forEach((s) => sectionObserver.observe(s));

  dots.forEach((dot) => {
    dot.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(dot.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* GNB hover triggers */
  document.addEventListener('mousemove', (e) => {
    if (currentSection === 1) return;
    if (e.clientY <= HOVER_ZONE) showGnb();
    else if (e.clientY > HOVER_ZONE + 40) scheduleHide();
  });

  gnb.addEventListener('mouseenter', showGnb);
  gnb.addEventListener('mouseleave', () => {
    if (currentSection !== 1) scheduleHide();
  });

  let lastWheelAt = 0;
  document.addEventListener('wheel', (e) => {
    if (currentSection === 1) return;
    if (e.deltaY < 0) {
      const now = Date.now();
      if (now - lastWheelAt > 120) {
        showGnb();
        scheduleHide();
        lastWheelAt = now;
      }
    }
  }, { passive: true });

  let touchStartY = 0;
  document.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
  }, { passive: true });

  document.addEventListener('touchmove', (e) => {
    if (currentSection === 1) return;
    const deltaY = e.touches[0].clientY - touchStartY;
    if (deltaY > 20) { showGnb(); scheduleHide(); }
  }, { passive: true });

  /* =====================================================
     3. Top scroll progress bar
     ===================================================== */
  const progressBar = document.getElementById('scrollProgress');
  const updateProgress = () => {
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight =
      (document.documentElement.scrollHeight || document.body.scrollHeight) -
      document.documentElement.clientHeight;
    const pct = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    if (progressBar) progressBar.style.setProperty('--progress', pct + '%');
  };
  document.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  /* =====================================================
     4. Hamburger / mobile menu
     ===================================================== */
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');

  hamburger.addEventListener('click', () => {
    const open = !hamburger.classList.contains('active');
    hamburger.classList.toggle('active', open);
    mobileMenu.classList.toggle('active', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mobileMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      hamburger.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  /* =====================================================
     5. Reveal on scroll
     ===================================================== */
  const revealTargets = document.querySelectorAll(
    '.fade-in, .zoom-in, .stagger-children, .reveal-words'
  );

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseInt(el.dataset.delay || '0', 10);
        setTimeout(() => el.classList.add('visible'), delay);
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.15 });

  revealTargets.forEach((el) => revealObserver.observe(el));

  /* =====================================================
     6. Number count-up — [data-count]
     ===================================================== */
  const countEls = document.querySelectorAll('[data-count]');
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseFloat(el.dataset.count);
      const decimals = parseInt(el.dataset.decimal || '0', 10);
      const duration = 1400;
      const start = performance.now();

      const tick = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const v = target * eased;
        el.textContent = decimals > 0
          ? (v / Math.pow(10, decimals)).toFixed(decimals)
          : Math.round(v).toLocaleString('en-US');
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObserver.unobserve(el);
    });
  }, { threshold: 0.4 });

  countEls.forEach((el) => countObserver.observe(el));

  /* =====================================================
     7. Section 4 — How it Works carousel
     ===================================================== */
  const track = document.getElementById('carouselTrack');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');

  if (track && prevBtn && nextBtn) {
    const cards = Array.from(track.children);
    let activeIndex = 0;

    const updateCarousel = () => {
      const viewport = track.parentElement;
      const viewportWidth = viewport.clientWidth;
      const cardWidth = cards[0].offsetWidth;
      const gap = parseInt(getComputedStyle(track).gap, 10) || 24;
      const offset = (viewportWidth - cardWidth) / 2 - activeIndex * (cardWidth + gap);
      track.style.transform = `translateX(${offset}px)`;
      cards.forEach((c, i) => c.classList.toggle('active', i === activeIndex));
      prevBtn.disabled = activeIndex === 0;
      nextBtn.disabled = activeIndex === cards.length - 1;
    };

    prevBtn.addEventListener('click', () => {
      if (activeIndex > 0) { activeIndex--; updateCarousel(); }
    });
    nextBtn.addEventListener('click', () => {
      if (activeIndex < cards.length - 1) { activeIndex++; updateCarousel(); }
    });

    cards.forEach((card, i) => {
      card.addEventListener('click', () => {
        if (i !== activeIndex) { activeIndex = i; updateCarousel(); }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (currentSection !== 4) return;
      if (e.key === 'ArrowLeft' && activeIndex > 0) { activeIndex--; updateCarousel(); }
      if (e.key === 'ArrowRight' && activeIndex < cards.length - 1) { activeIndex++; updateCarousel(); }
    });

    window.addEventListener('resize', updateCarousel);
    requestAnimationFrame(updateCarousel);
  }

  /* =====================================================
     8. Section 7 — Before/After comparison sliders (kept)
     ===================================================== */
  document.querySelectorAll('[data-slider]').forEach((box) => {
    const handle = box.querySelector('.comp-handle');
    let dragging = false;

    const setPos = (clientX) => {
      const rect = box.getBoundingClientRect();
      const pct = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      box.style.setProperty('--pos', pct + '%');
    };

    const startDrag = (e) => { dragging = true; e.preventDefault(); };
    const onDrag = (e) => {
      if (!dragging) return;
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      setPos(x);
    };
    const endDrag = () => { dragging = false; };

    handle.addEventListener('mousedown', startDrag);
    handle.addEventListener('touchstart', startDrag, { passive: false });
    window.addEventListener('mousemove', onDrag);
    window.addEventListener('touchmove', onDrag, { passive: false });
    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchend', endDrag);

    box.addEventListener('click', (e) => {
      if (e.target === handle) return;
      setPos(e.clientX);
    });
  });

  /* =====================================================
     9. Section 9 — Gallery hover expand
     ===================================================== */
  const gallery = document.getElementById('gallery');
  if (gallery) {
    const items = Array.from(gallery.querySelectorAll('.gallery-item'));
    const othersCount = items.length - 1;
    const otherGrow = (70 / othersCount).toFixed(3);
    const HOVER_GROW = 30;

    items.forEach((item) => {
      item.addEventListener('mouseenter', () => {
        items.forEach((el) => {
          if (el === item) {
            el.style.flexGrow = String(HOVER_GROW);
            el.style.transform = 'scale(1.06)';
            el.style.zIndex = '3';
            el.style.boxShadow = '0 16px 42px rgba(0, 0, 0, 0.14)';
          } else {
            el.style.flexGrow = otherGrow;
            el.style.transform = 'scale(0.95)';
            el.style.zIndex = '1';
            el.style.boxShadow = '';
          }
        });
      });
    });

    gallery.addEventListener('mouseleave', () => {
      items.forEach((el) => {
        el.style.flexGrow = '';
        el.style.transform = '';
        el.style.zIndex = '';
        el.style.boxShadow = '';
      });
    });
  }

  /* =====================================================
     10. CO₂ counter — real-time increment
     ===================================================== */
  const counterEl = document.getElementById('counterValue');
  let counterValue = 249041;

  const renderCounter = () => {
    if (!counterEl) return;
    counterEl.textContent = counterValue.toLocaleString('en-US');
    counterEl.classList.remove('tick');
    void counterEl.offsetWidth;
    counterEl.classList.add('tick');
  };

  const tickCounter = () => {
    counterValue += 1;
    renderCounter();
    const next = 600 + Math.random() * 1700;
    setTimeout(tickCounter, next);
  };

  if (counterEl) {
    renderCounter();
    setTimeout(tickCounter, 1500);
  }

  /* =====================================================
     11. Magnetic buttons
     ===================================================== */
  const MAG_STRENGTH = 0.22;
  const MAG_RADIUS = 110;

  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < MAG_RADIUS) {
        btn.style.transform = `translate(${dx * MAG_STRENGTH}px, ${dy * MAG_STRENGTH}px)`;
      }
    });
    btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
  });

  /* =====================================================
     12. Back to top
     ===================================================== */
  const btnTop = document.getElementById('btnTop');
  if (btnTop) {
    btnTop.addEventListener('click', () => {
      document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
