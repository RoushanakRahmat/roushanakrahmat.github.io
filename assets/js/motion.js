/* ==========================================================================
   Luxury Motion Choreography — Lenis + GSAP 3 + ScrollTrigger
   Smooth inertial scrolling, scroll progress ribbon, staggered reveals,
   magnetic buttons, and subtle 3D perspective card tilt.
   ========================================================================== */

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scroll-progress');

  // 1. Scroll progress bar (always works even without GSAP)
  function updateProgress() {
    if (!progressBar) return;
    const h = document.documentElement;
    const max = Math.max(h.scrollHeight - h.clientHeight, 1);
    const pct = Math.min((window.scrollY / max) * 100, 100);
    progressBar.style.transform = `scaleX(${pct / 100})`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();

  if (reducedMotion) return;

  // 2. Lenis smooth inertial scrolling (safe optional enhancement)
  let lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Make anchor links work smoothly with Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -78 });
        }
      });
    });
  }

  // 3. Magnetic hover effect on primary luxury buttons
  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
      btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  // 4. Subtle 3D tilt on focus/collab cards (desktop pointer devices)
  if (window.matchMedia('(pointer: fine)').matches) {
    const bindTilt = () => {
      document.querySelectorAll('.tilt-card').forEach((card) => {
        if (card.dataset.tiltBound) return;
        card.dataset.tiltBound = '1';
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(900px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener('pointerleave', () => {
          card.style.transform = '';
        });
      });
    };
    bindTilt();
    window.addEventListener('portfolio:rendered', bindTilt);
  }

  // 5. GSAP 3 + ScrollTrigger staggered editorial reveals
  if (typeof window.gsap !== 'undefined') {
    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Immediate silky Hero entrance
    gsap.from('.hero-anim', {
      y: 26,
      opacity: 0,
      duration: 0.85,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    gsap.from('.hero-stage-anim', {
      y: 30,
      scale: 0.97,
      opacity: 0,
      duration: 0.95,
      delay: 0.16,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    // Scroll-triggered section reveals (safe & reliable)
    if (typeof window.ScrollTrigger !== 'undefined') {
      document.querySelectorAll('.gsap-section').forEach((sec) => {
        const targets = sec.querySelectorAll('.gsap-stagger');
        if (!targets.length) return;
        gsap.from(targets, {
          y: 28,
          opacity: 0,
          duration: 0.72,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sec,
            start: 'top 86%',
            once: true
          }
        });
      });
    }
  }
})();
