/* ==========================================================================
   Interactive Logic — Dr Roushanak Rahmat Portfolio (v3)
   Real Web3Forms Contact Submission + Lightbox + Media Tabs + Search/Filters
   ========================================================================== */

(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* ---------- 1. Mobile Drawer ---------- */
  const mobileBtn = $('#mobile-menu-btn');
  const mobileDrawer = $('#mobile-drawer');
  const closeDrawer = () => {
    mobileDrawer?.classList.remove('open');
    mobileBtn?.setAttribute('aria-expanded', 'false');
  };
  mobileBtn?.addEventListener('click', () => {
    const open = mobileDrawer.classList.toggle('open');
    mobileBtn.setAttribute('aria-expanded', String(open));
  });
  $$('a', mobileDrawer).forEach((a) => a.addEventListener('click', closeDrawer));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 760) closeDrawer();
  });

  /* ---------- 2. Lightbox Modal ---------- */
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightbox-img');
  const lightboxCap = $('#lightbox-cap');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg || !lightboxCap) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    lightboxCap.textContent = caption;
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    lightbox?.classList.remove('open');
    lightbox?.setAttribute('aria-hidden', 'true');
  }

  $('#lightbox-close')?.addEventListener('click', closeLightbox);
  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  $$('[data-lightbox-src]').forEach((el) => {
    const open = () => openLightbox(el.dataset.lightboxSrc, el.dataset.lightboxCap || '');
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  /* ---------- 2.5 Luxury Hero Multi-Photo Carousel ---------- */
  const slidesWrap = $('#carousel-slides');
  const dotsWrap = $('#carousel-dots');
  const capTitle = $('#carousel-title');
  const capDesc = $('#carousel-desc');
  const counterEl = $('#carousel-counter');
  const progressFill = $('#carousel-progress-fill');
  const carouselEl = $('#hero-carousel');
  const heroSlides = data.heroSlides || [];

  if (slidesWrap && heroSlides.length) {
    let activeSlide = 0;
    let isPaused = false;
    let elapsed = 0;
    const SLIDE_MS = 5200;

    slidesWrap.innerHTML = heroSlides
      .map(
        (s, idx) => `
      <div
        class="carousel-slide ${idx === 0 ? 'is-active' : ''} ${s.contain ? 'carousel-slide--contain' : ''}"
        style="${s.bg ? `background:${s.bg};` : ''}"
        data-slide-idx="${idx}"
      >
        <img
          src="${s.img}"
          alt="${s.title} — ${s.caption}"
          style="object-position:${s.position || 'center center'};"
        />
      </div>`
      )
      .join('');

    if (dotsWrap) {
      dotsWrap.innerHTML = heroSlides
        .map(
          (s, idx) =>
            `<button type="button" class="carousel-dot ${idx === 0 ? 'is-active' : ''}" data-dot-idx="${idx}" aria-label="Show photo ${idx + 1}: ${s.title}"></button>`
        )
        .join('');
    }

    const slideEls = $$('.carousel-slide', slidesWrap);
    const dotEls = $$('.carousel-dot', dotsWrap || document);

    function goToSlide(index) {
      activeSlide = (index + heroSlides.length) % heroSlides.length;
      elapsed = 0;
      slideEls.forEach((el, i) => el.classList.toggle('is-active', i === activeSlide));
      dotEls.forEach((el, i) => el.classList.toggle('is-active', i === activeSlide));
      const cur = heroSlides[activeSlide];
      if (capTitle) capTitle.textContent = cur.title;
      if (capDesc) capDesc.textContent = cur.caption;
      if (counterEl) {
        counterEl.textContent = `${String(activeSlide + 1).padStart(2, '0')} / ${String(heroSlides.length).padStart(2, '0')}`;
      }
      if (progressFill) progressFill.style.width = '0%';
    }

    $('#carousel-prev')?.addEventListener('click', (e) => {
      e.stopPropagation();
      goToSlide(activeSlide - 1);
    });
    $('#carousel-next')?.addEventListener('click', (e) => {
      e.stopPropagation();
      goToSlide(activeSlide + 1);
    });
    dotEls.forEach((dot) => {
      dot.addEventListener('click', () => goToSlide(Number(dot.dataset.dotIdx)));
    });

    slidesWrap.addEventListener('click', () => {
      const cur = heroSlides[activeSlide];
      if (cur) openLightbox(cur.img, `${cur.title} — ${cur.caption}`);
    });

    carouselEl?.addEventListener('mouseenter', () => { isPaused = true; });
    carouselEl?.addEventListener('mouseleave', () => { isPaused = false; });

    goToSlide(0);

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let lastTs = performance.now();
      function tick(ts) {
        const dt = ts - lastTs;
        lastTs = ts;
        if (!isPaused && !document.hidden) {
          elapsed += dt;
          if (progressFill) {
            progressFill.style.width = `${Math.min((elapsed / SLIDE_MS) * 100, 100)}%`;
          }
          if (elapsed >= SLIDE_MS) {
            goToSlide(activeSlide + 1);
          }
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
  }

  /* ---------- 3. Honours & Ambassadorships Strip ---------- */
  const honoursGrid = $('#honours-grid');
  if (honoursGrid) {
    honoursGrid.innerHTML = data.honours
      .map(
        (h) => `
      <div class="honour-card">
        <div class="honour-tag">${h.tag}</div>
        <strong>${h.title}</strong>
        <span>${h.sub}</span>
      </div>`
      )
      .join('');
  }

  /* ---------- 4. Watch · Read · On Stage (Auto-Synced with assets/data/feeds.json) ---------- */
  const ytGrid = $('#yt-grid');
  const mediumGrid = $('#medium-grid');
  const ytTabBtn = $('[data-media-tab="youtube"]');
  const medTabBtn = $('[data-media-tab="medium"]');

  function renderYouTube(videos) {
    if (!ytGrid || !videos || !videos.length) return;
    if (ytTabBtn) ytTabBtn.textContent = `▶ YouTube (${videos.length})`;
    ytGrid.innerHTML = videos
      .map(
        (v) => `
      <a class="yt-card" href="${v.url}" target="_blank" rel="noopener noreferrer">
        <div class="yt-thumb">
          <img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="${v.title}" loading="lazy" />
          <span class="yt-play" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20"><polygon points="8 5 19 12 8 19 8 5"/></svg>
          </span>
          ${v.duration || v.date ? `<span class="yt-duration">${v.duration || v.date}</span>` : ''}
        </div>
        <div class="yt-body">
          <div class="yt-tag">${v.tag || 'YouTube'}</div>
          <h3>${v.title}</h3>
          <span class="inline-link" style="margin-top:auto;">Watch on YouTube ↗</span>
        </div>
      </a>`
      )
      .join('');
  }

  function renderMedium(articles) {
    if (!mediumGrid || !articles || !articles.length) return;
    if (medTabBtn) medTabBtn.textContent = `✍ Medium Blogs (${articles.length})`;
    mediumGrid.innerHTML = articles
      .map(
        (a) => `
      <a class="medium-card" href="${a.url}" target="_blank" rel="noopener noreferrer">
        <div class="medium-meta">
          <span class="medium-pub">${a.pub || 'Medium'}</span>
          <span class="medium-date">${a.date || ''}</span>
        </div>
        <h3>${a.title}</h3>
        <div class="tag-row">
          ${(a.tags || []).map((t) => `<span class="tag">${t}</span>`).join('')}
        </div>
      </a>`
      )
      .join('');
  }

  // Render instant fallback first, then seamlessly hydrate from daily auto-synced feeds.json
  renderYouTube(data.youtube);
  renderMedium(data.medium);

  fetch('assets/data/feeds.json', { cache: 'no-cache' })
    .then((res) => (res.ok ? res.json() : null))
    .then((feed) => {
      if (!feed) return;
      if (Array.isArray(feed.youtube) && feed.youtube.length) {
        // Preserve durations from data.js if matching video ID exists
        const durMap = new Map((data.youtube || []).map((v) => [v.id, v]));
        const mergedYt = feed.youtube.map((v, idx) => {
          const fallback = durMap.get(v.id);
          return {
            ...v,
            duration: fallback?.duration || v.date || '',
            tag: idx === 0 ? 'Latest · YouTube' : (fallback?.tag || v.tag || 'YouTube')
          };
        });
        renderYouTube(mergedYt);
      }
      if (Array.isArray(feed.medium) && feed.medium.length) {
        renderMedium(feed.medium);
      }
    })
    .catch(() => {
      // Keep fallback data.js entries
    });

  const talksList = $('#talks-list');
  if (talksList) {
    talksList.innerHTML = data.talks
      .map(
        (t) => `
      <article class="talk-item">
        <div class="talk-item-head">
          <span class="talk-badge">${t.event}</span>
          <a class="inline-link" href="${t.url}" target="_blank" rel="noopener noreferrer">View ↗</a>
        </div>
        <h4>${t.title}</h4>
        <p>${t.summary}</p>
      </article>`
      )
      .join('');
  }

  const mediaTabs = $$('[data-media-tab]');
  const mediaPanels = $$('[data-media-panel]');
  mediaTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.mediaTab;
      mediaTabs.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', String(active));
      });
      mediaPanels.forEach((p) => {
        if (p.dataset.mediaPanel === target) p.removeAttribute('hidden');
        else p.setAttribute('hidden', '');
      });
    });
  });

  /* ---------- 5. Collaboration & REAL Web3Forms Contact Submission ---------- */
  const topicSelect = $('#inq-topic');
  $$('[data-select-topic]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (topicSelect) topicSelect.value = btn.dataset.selectTopic;
      $('#contact-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('#inq-name')?.focus();
    });
  });

  const contactForm = $('#contact-form');
  const formStatus = $('#form-status');
  const submitBtn = $('#form-submit-btn');

  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = $('#inq-name')?.value.trim() || '';
    const email = $('#inq-email')?.value.trim() || '';
    const org = $('#inq-org')?.value.trim() || '';
    const topic = topicSelect?.value || 'Collaboration Inquiry';
    const message = $('#inq-msg')?.value.trim() || '';

    if (!name || !email || !message) {
      formStatus.className = 'form-status form-status--err';
      formStatus.textContent = 'Please complete your name, email, and message.';
      return;
    }

    const accessKey = (data.web3formsAccessKey || '').trim();
    if (!accessKey) {
      formStatus.className = 'form-status form-status--warn';
      formStatus.innerHTML =
        'Direct email delivery activates as soon as the site owner adds their free Web3Forms key in <code>assets/js/data.js</code>. Meanwhile, please reach out directly via <a class="inline-link" href="https://www.linkedin.com/in/roushanakrahmat/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a> or <a class="inline-link" href="https://sessionize.com/roushanak-rahmat" target="_blank" rel="noopener noreferrer">Sessionize ↗</a>.';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';
    formStatus.className = 'form-status';
    formStatus.textContent = '';

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: accessKey,
          subject: `[roushanakrahmat.github.io] ${topic} — ${name}`,
          from_name: name,
          replyto: email,
          organisation: org || 'Not specified',
          collaboration_model: topic,
          message
        })
      });
      const json = await res.json();
      if (res.ok && json.success) {
        formStatus.className = 'form-status form-status--ok';
        formStatus.textContent = '✓ Thank you — your message has been sent to Dr Roushanak Rahmat.';
        contactForm.reset();
      } else {
        throw new Error(json.message || 'Submission failed');
      }
    } catch {
      formStatus.className = 'form-status form-status--err';
      formStatus.innerHTML =
        'Could not send right now. Please message directly on <a class="inline-link" href="https://www.linkedin.com/in/roushanakrahmat/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send Inquiry';
    }
  });

  /* ---------- 6. Career Journey Timeline ---------- */
  const timelineList = $('#timeline-list');
  const expBtns = $$('[data-exp-filter]');

  function renderExperience(filter = 'all') {
    if (!timelineList) return;
    const list = data.experience.filter((e) => filter === 'all' || e.category === filter);
    timelineList.innerHTML = list
      .map(
        (e) => `
      <article class="role-card ${e.cambridgeHighlight ? 'role-card--cambridge' : ''}">
        <div>
          <div class="role-period">${e.period}</div>
          <div class="role-loc">${e.location}</div>
          ${e.badge ? `<span class="role-badge">${e.badge}</span>` : ''}
        </div>
        <div class="role-main">
          <h3>${e.role}</h3>
          <div class="role-org">${e.org}</div>
          <ul class="role-bullets">
            ${e.highlights.map((h) => `<li>${h}</li>`).join('')}
          </ul>
          <div class="tag-row">
            ${e.tags.map((t) => `<span class="tag">${t}</span>`).join('')}
          </div>
        </div>
      </article>`
      )
      .join('');
  }

  expBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      expBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderExperience(btn.dataset.expFilter);
    });
  });
  renderExperience('all');

  const earlierGrid = $('#earlier-grid');
  const earlierBtn = $('#earlier-toggle');
  if (earlierGrid) {
    earlierGrid.innerHTML = data.earlierExperience
      .map(
        (item) => `
      <div class="earlier-card">
        <h4>${item.role}</h4>
        <div class="org">${item.org}</div>
        <p>${item.detail}</p>
      </div>`
      )
      .join('');
  }
  earlierBtn?.addEventListener('click', () => {
    const hidden = earlierGrid.hasAttribute('hidden');
    if (hidden) {
      earlierGrid.removeAttribute('hidden');
      earlierBtn.textContent = 'Hide Earlier Academic Appointments ▴';
    } else {
      earlierGrid.setAttribute('hidden', '');
      earlierBtn.textContent = 'Show Earlier Academic & Visiting Appointments (4) ▾';
    }
  });

  /* ---------- 7. Visual Project Archive (All 9 Real Images) ---------- */
  const projectsGrid = $('#projects-grid');
  const projBtns = $$('[data-proj-filter]');

  function renderProjects(filter = 'all') {
    if (!projectsGrid) return;
    const list = data.projects.filter((p) => filter === 'all' || p.category === filter);
    projectsGrid.innerHTML = list
      .map(
        (p) => `
      <article class="project-card">
        <div
          class="project-media ${p.imageBg === 'light' ? 'project-media--light' : ''} ${p.contain ? 'project-media--contain' : ''}"
          data-proj-img="${p.image}"
          data-proj-cap="${p.title}"
          role="button"
          tabindex="0"
          aria-label="Inspect image for ${p.title}"
        >
          <img src="${p.image}" alt="${p.title}" loading="lazy" />
          <span class="zoom-chip">Zoom ⤢</span>
        </div>
        <div class="project-body">
          <div class="project-domain">${p.domain}</div>
          <h3>${p.title}</h3>
          <p>${p.summary}</p>
          <div class="project-foot">
            <div class="tag-row">
              ${p.tags.slice(0, 3).map((t) => `<span class="tag">${t}</span>`).join('')}
            </div>
            ${
              p.links && p.links.length
                ? p.links
                    .map(
                      (l) =>
                        `<a class="inline-link" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`
                    )
                    .join('')
                : ''
            }
          </div>
        </div>
      </article>`
      )
      .join('');

    $$('.project-media', projectsGrid).forEach((el) => {
      const open = () => openLightbox(el.dataset.projImg, el.dataset.projCap);
      el.addEventListener('click', open);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  projBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      projBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderProjects(btn.dataset.projFilter);
    });
  });
  renderProjects('all');

  /* ---------- 8. Patents, Publications & Skills ---------- */
  const patentsGrid = $('#patents-grid');
  if (patentsGrid) {
    patentsGrid.innerHTML = data.patents
      .map(
        (p) => `
      <article class="patent-card">
        <div class="patent-id">${p.id}</div>
        <h3>${p.title}</h3>
        <p>${p.meta}</p>
      </article>`
      )
      .join('');
  }

  const pubList = $('#pub-list');
  const pubSearch = $('#pub-search');
  const pubBtns = $$('[data-pub-filter]');
  const pubExpand = $('#pub-expand-btn');
  const pubCount = $('#pub-count');

  let pubType = 'all';
  let pubQuery = '';
  let showAllPubs = false;

  function renderPublications() {
    if (!pubList) return;
    const q = pubQuery.trim().toLowerCase();
    const filtered = data.publications.filter((p) => {
      const okType = pubType === 'all' || p.type === pubType;
      const okQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.venue.toLowerCase().includes(q) ||
        p.authors.toLowerCase().includes(q) ||
        String(p.year).includes(q);
      return okType && okQ;
    });

    const isFiltered = pubType !== 'all' || q.length > 0;
    const visible = showAllPubs || isFiltered ? filtered : filtered.slice(0, 6);

    pubList.innerHTML = visible.length
      ? visible
          .map(
            (p) => `
        <article class="pub-item">
          <div class="pub-year">${p.year}</div>
          <div>
            <div class="pub-title">${p.title}</div>
            <div class="pub-authors">${p.authors.replace(/Rahmat R/g, '<strong>Rahmat R</strong>')}</div>
            <div class="pub-venue">${p.venue}</div>
          </div>
          <div class="pub-links">
            ${p.url ? `<a class="pub-chip" href="${p.url}" target="_blank" rel="noopener noreferrer">Paper ↗</a>` : ''}
            ${p.bibtex ? `<a class="pub-chip" href="${p.bibtex}" target="_blank" rel="noopener noreferrer">BibTeX</a>` : ''}
          </div>
        </article>`
          )
          .join('')
      : `<div class="skill-card" style="text-align:center;color:var(--ink-muted);">No matching publications found.</div>`;

    if (pubCount) pubCount.textContent = `Showing ${visible.length} of ${filtered.length} peer-reviewed publications`;
    if (pubExpand) {
      if (isFiltered || filtered.length <= 6) {
        pubExpand.style.display = 'none';
      } else {
        pubExpand.style.display = 'inline-flex';
        pubExpand.textContent = showAllPubs ? 'Show Fewer' : `Show All ${filtered.length} Publications`;
      }
    }
  }

  pubBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      pubBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      pubType = btn.dataset.pubFilter;
      renderPublications();
    });
  });
  pubSearch?.addEventListener('input', (e) => {
    pubQuery = e.target.value;
    renderPublications();
  });
  pubExpand?.addEventListener('click', () => {
    showAllPubs = !showAllPubs;
    renderPublications();
  });
  renderPublications();

  const skillsGrid = $('#skills-grid');
  if (skillsGrid) {
    skillsGrid.innerHTML = data.skills
      .map(
        (g) => `
      <div class="skill-card">
        <h3>${g.title}</h3>
        <div class="skill-pills">
          ${g.items.map((s) => `<span class="skill-pill">${s}</span>`).join('')}
        </div>
      </div>`
      )
      .join('');
  }

  /* ---------- 9. Real Moments Photo Journal ---------- */
  const momentsGrid = $('#moments-grid');
  if (momentsGrid) {
    momentsGrid.innerHTML = data.moments
      .map(
        (m, idx) => `
      <figure class="moment-card ${m.contain ? 'moment-card--contain' : ''}" data-moment-idx="${idx}" role="button" tabindex="0" aria-label="View photo: ${m.title}">
        <img src="${m.img}" alt="${m.alt}" loading="lazy" style="${m.position ? `object-position:${m.position};` : ''}" />
        <figcaption class="moment-cap">
          <strong>${m.title}</strong>
          <span>${m.tag}</span>
        </figcaption>
      </figure>`
      )
      .join('');

    $$('.moment-card', momentsGrid).forEach((el) => {
      const open = () => {
        const m = data.moments[Number(el.dataset.momentIdx)];
        if (m) openLightbox(m.img, `${m.title} — ${m.tag}`);
      };
      el.addEventListener('click', open);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  /* ---------- 10. Active Nav Spy & Year ---------- */
  const navLinks = $$('.nav-links a');
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);

  function updateNavActive() {
    if (window.scrollY < 260) {
      navLinks.forEach((a) => a.classList.remove('active'));
      return;
    }
    let currentId = '';
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 160) currentId = sec.id;
    }
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`));
  }

  window.addEventListener('scroll', updateNavActive, { passive: true });
  window.addEventListener('hashchange', () => setTimeout(updateNavActive, 120));
  $$('a[href="#top"]').forEach((el) =>
    el.addEventListener('click', () => navLinks.forEach((a) => a.classList.remove('active')))
  );

  const yearEl = $('#current-year');
  if (yearEl) yearEl.textContent = String(Math.max(new Date().getFullYear(), 2026));

  window.dispatchEvent(new CustomEvent('portfolio:rendered'));
})();
