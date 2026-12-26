/* ==========================================================================
   Cinematic Motion Choreography — Lenis + GSAP 3 + ScrollTrigger
   Smooth inertial scrolling, scroll-scrubbed parallax, spotlight sheen,
   magnetic buttons, 3D card tilt, and animated headline metrics.
   ========================================================================== */

(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progressBar = document.getElementById('scroll-progress');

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

  // 1. Lenis smooth inertial scrolling
  let lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    lenis = new window.Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });

    if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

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

  // 2. Magnetic hover effect on primary CTA buttons
  document.querySelectorAll('.magnetic').forEach((btn) => {
    btn.addEventListener('pointermove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) * 0.24;
      const y = (e.clientY - rect.top - rect.height / 2) * 0.24;
      btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.transform = '';
    });
  });

  // 3. 3D Perspective Tilt + Blue Specular Spotlight Sheen on Cards
  if (window.matchMedia('(pointer: fine)').matches) {
    const bindTilt = () => {
      document.querySelectorAll('.tilt-card').forEach((card) => {
        if (card.dataset.tiltBound) return;
        card.dataset.tiltBound = '1';
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          card.style.transform = `perspective(950px) rotateX(${(-(py - 0.5) * 5.5).toFixed(2)}deg) rotateY(${((px - 0.5) * 6.5).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener('pointerleave', () => {
          card.style.transform = '';
        });
      });
    };
    bindTilt();
    window.addEventListener('portfolio:rendered', bindTilt);
  }

  // 4. GSAP 3 + ScrollTrigger Cinematic Choreography
  if (typeof window.gsap !== 'undefined') {
    const gsap = window.gsap;
    if (typeof window.ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Silky Hero entrance
    gsap.from('.hero-anim', {
      y: 28,
      opacity: 0,
      duration: 0.9,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    gsap.from('.hero-stage-anim', {
      y: 34,
      scale: 0.96,
      opacity: 0,
      duration: 1.0,
      delay: 0.14,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });

    if (typeof window.ScrollTrigger !== 'undefined') {
      // Subtle movie-like vertical parallax on Hero Carousel during scroll
      const heroCarousel = document.getElementById('hero-carousel');
      if (heroCarousel && window.innerWidth > 980) {
        gsap.to(heroCarousel, {
          y: -26,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8
          }
        });
      }

      // Staggered editorial section reveals
      document.querySelectorAll('.gsap-section').forEach((sec) => {
        const targets = sec.querySelectorAll('.gsap-stagger');
        if (!targets.length) return;
        gsap.from(targets, {
          y: 30,
          opacity: 0,
          duration: 0.78,
          stagger: 0.075,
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
