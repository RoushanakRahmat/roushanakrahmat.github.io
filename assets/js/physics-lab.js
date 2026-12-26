/* ==========================================================================
   Interactive Physics & AI Lab — Dr Roushanak Rahmat
   4 Real-Time Playable Mathematical Simulations Grounded in Her Actual Work:
   1. Scaled Dot-Product Attention & Multi-Agent Routing (2026 FDE / GenAI)
   2. Level Set PDE Boundary Evolution (PhD / Medical Imaging AI)
   3. Diffusion Tensor Fractional Anisotropy (Cambridge Brain Tumour Postdoc)
   4. Beer–Lambert Law & Radon Transform CBCT Physics (3 US Patents, 2024)
   ========================================================================== */

(() => {
  const labEl = document.getElementById('ai-math-lab');
  if (!labEl) return;

  const $ = (s, c = labEl) => c.querySelector(s);
  const $$ = (s, c = labEl) => Array.from(c.querySelectorAll(s));

  const tabs = $$('[data-lab-tab]');
  const canvas = $('#lab-canvas');
  const ctx = canvas?.getContext('2d');
  const eqTitle = $('#lab-eq-title');
  const eqTag = $('#lab-eq-tag');
  const eqFormula = $('#lab-eq-formula');
  const eqExplain = $('#lab-eq-explain');
  const controlsWrap = $('#lab-controls');
  const readoutEl = $('#lab-readout');

  if (!canvas || !ctx) return;

  let activeMode = 'attention';
  let animTime = 0;

  // Interactive parameters for each real formula
  const state = {
    attention: { temp: 0.9, queryIdx: 0 },
    levelset: { time: 0.72, curvature: 0.45 },
    dti: { l1: 1.8, l2: 0.35, l3: 0.25 },
    radon: { angle: 42, density: 0.75 }
  };

  const LAB_CONFIG = {
    attention: {
      tag: '2026 · FDE & Enterprise Agentic AI',
      title: 'Scaled Dot-Product Attention & Agent Routing',
      formula: 'Attention(Q, K, V) = softmax( (Q · Kᵀ) / (τ · √dₖ) ) · V',
      explain:
        'At the heart of every Transformer and multi-agent harness: a query vector aligns with candidate tools or memory keys. Lower temperature τ sharpens deterministic tool routing; higher τ broadens exploration across enterprise agents.'
    },
    levelset: {
      tag: 'PhD & Springer MIUA · Medical Vision',
      title: 'Level Set Partial Differential Equation',
      formula: '∂φ / ∂t + F(κ) · |∇φ| = 0',
      explain:
        'Instead of fragile pixel thresholds, an implicit surface φ(x, y, t) = 0 evolves smoothly under curvature-regularised speed F(κ) — capturing irregular tumour boundaries in noisy radiotherapy scans.'
    },
    dti: {
      tag: "Queens' College, Cambridge · Postdoc",
      title: 'Diffusion Tensor Imaging & Fractional Anisotropy',
      formula: 'FA = √(3/2) · √( Σ(λᵢ − λ̄)² ) / √( Σλᵢ² )',
      explain:
        'Water molecules diffuse freely in fluid (isotropic sphere, FA → 0) but are guided along neural white-matter tracts (anisotropic ellipsoid, FA → 1). Disrupted anisotropy helps map glioblastoma infiltration.'
    },
    radon: {
      tag: '3 US Patent Applications (2024) · CBCT Reconstruction',
      title: 'Radon Transform & Attenuation Modelling',
      formula: 'I(θ, t) = I₀ · exp( −∫ μ(x, y) ds )   ⇒   Rf(θ, t)',
      explain:
        'Cone-Beam CT measures projection attenuation along rays at angle θ. Deep learning scatter correction and Radon inversion enable sharper 3D reconstruction for adaptive radiotherapy.'
    }
  };

  function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(rect.width, 300);
    const h = 340;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function buildControls(mode) {
    if (!controlsWrap) return;
    if (mode === 'attention') {
      const queries = ['User Query', 'Risk Audit', 'RAG Search', 'Code Tool'];
      controlsWrap.innerHTML = `
        <div class="lab-control-row">
          <span class="lab-ctrl-label">Active Query Token (Q)</span>
          <div class="lab-chip-group">
            ${queries
              .map(
                (q, i) =>
                  `<button type="button" class="lab-mini-btn ${state.attention.queryIdx === i ? 'active' : ''}" data-q-idx="${i}">${q}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="lab-control-row">
          <label class="lab-ctrl-label" for="sl-temp">Temperature (τ): <strong id="val-temp">${state.attention.temp.toFixed(2)}</strong></label>
          <input id="sl-temp" type="range" min="0.25" max="2.5" step="0.05" value="${state.attention.temp}" />
        </div>`;
      $$('[data-q-idx]', controlsWrap).forEach((b) =>
        b.addEventListener('click', () => {
          state.attention.queryIdx = Number(b.dataset.qIdx);
          buildControls('attention');
        })
      );
      $('#sl-temp', controlsWrap)?.addEventListener('input', (e) => {
        state.attention.temp = parseFloat(e.target.value);
        const out = $('#val-temp', controlsWrap);
        if (out) out.textContent = state.attention.temp.toFixed(2);
      });
    } else if (mode === 'levelset') {
      controlsWrap.innerHTML = `
        <div class="lab-control-row">
          <label class="lab-ctrl-label" for="sl-ls-t">Evolution Time (t): <strong id="val-ls-t">${Math.round(state.levelset.time * 100)}%</strong></label>
          <input id="sl-ls-t" type="range" min="0.05" max="1" step="0.01" value="${state.levelset.time}" />
        </div>
        <div class="lab-control-row">
          <label class="lab-ctrl-label" for="sl-ls-k">Curvature Regularisation (κ): <strong id="val-ls-k">${state.levelset.curvature.toFixed(2)}</strong></label>
          <input id="sl-ls-k" type="range" min="0.1" max="1" step="0.05" value="${state.levelset.curvature}" />
        </div>`;
      $('#sl-ls-t', controlsWrap)?.addEventListener('input', (e) => {
        state.levelset.time = parseFloat(e.target.value);
        const out = $('#val-ls-t', controlsWrap);
        if (out) out.textContent = `${Math.round(state.levelset.time * 100)}%`;
      });
      $('#sl-ls-k', controlsWrap)?.addEventListener('input', (e) => {
        state.levelset.curvature = parseFloat(e.target.value);
        const out = $('#val-ls-k', controlsWrap);
        if (out) out.textContent = state.levelset.curvature.toFixed(2);
      });
    } else if (mode === 'dti') {
      controlsWrap.innerHTML = `
        <div class="lab-control-row">
          <label class="lab-ctrl-label" for="sl-l1">Principal Eigenvalue λ₁: <strong id="val-l1">${state.dti.l1.toFixed(2)}</strong></label>
          <input id="sl-l1" type="range" min="0.3" max="2.4" step="0.05" value="${state.dti.l1}" />
        </div>
        <div class="lab-control-row">
          <label class="lab-ctrl-label" for="sl-l2">Radial Eigenvalues λ₂, λ₃: <strong id="val-l2">${state.dti.l2.toFixed(2)}</strong></label>
          <input id="sl-l2" type="range" min="0.15" max="1.6" step="0.05" value="${state.dti.l2}" />
        </div>`;
      $('#sl-l1', controlsWrap)?.addEventListener('input', (e) => {
        state.dti.l1 = parseFloat(e.target.value);
        const out = $('#val-l1', controlsWrap);
        if (out) out.textContent = state.dti.l1.toFixed(2);
      });
      $('#sl-l2', controlsWrap)?.addEventListener('input', (e) => {
        const v = parseFloat(e.target.value);
        state.dti.l2 = v;
        state.dti.l3 = Math.max(0.12, v * 0.82);
        const out = $('#val-l2', controlsWrap);
        if (out) out.textContent = v.toFixed(2);
      });
    } else if (mode === 'radon') {
      controlsWrap.innerHTML = `
        <div class="lab-control-row">
          <label class="lab-ctrl-label" for="sl-angle">Gantry Projection Angle (θ): <strong id="val-angle">${Math.round(state.radon.angle)}°</strong></label>
          <input id="sl-angle" type="range" min="0" max="180" step="1" value="${state.radon.angle}" />
        </div>
        <div class="lab-control-row">
          <label class="lab-ctrl-label" for="sl-dens">Tissue Attenuation (μ): <strong id="val-dens">${state.radon.density.toFixed(2)}</strong></label>
          <input id="sl-dens" type="range" min="0.25" max="1.35" step="0.05" value="${state.radon.density}" />
        </div>`;
      $('#sl-angle', controlsWrap)?.addEventListener('input', (e) => {
        state.radon.angle = parseFloat(e.target.value);
        const out = $('#val-angle', controlsWrap);
        if (out) out.textContent = `${Math.round(state.radon.angle)}°`;
      });
      $('#sl-dens', controlsWrap)?.addEventListener('input', (e) => {
        state.radon.density = parseFloat(e.target.value);
        const out = $('#val-dens', controlsWrap);
        if (out) out.textContent = state.radon.density.toFixed(2);
      });
    }
  }

  function setMode(mode) {
    activeMode = mode;
    const cfg = LAB_CONFIG[mode];
    if (eqTag) eqTag.textContent = cfg.tag;
    if (eqTitle) eqTitle.textContent = cfg.title;
    if (eqFormula) eqFormula.textContent = cfg.formula;
    if (eqExplain) eqExplain.textContent = cfg.explain;
    tabs.forEach((t) => {
      const on = t.dataset.labTab === mode;
      t.classList.toggle('active', on);
      t.setAttribute('aria-selected', String(on));
    });
    buildControls(mode);
  }

  tabs.forEach((t) => t.addEventListener('click', () => setMode(t.dataset.labTab)));

  /* ---------- Drawing Helpers ---------- */
  function drawGrid(w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fbf9f5';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(27, 77, 255, 0.06)';
    ctx.lineWidth = 1;
    const step = 28;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  /* 1. Attention & Multi-Agent Routing */
  function drawAttention(w, h) {
    const queries = ['User Query', 'Risk Audit', 'RAG Search', 'Code Tool'];
    const agents = ['Vertex AI LLM', 'AlloyDB RAG', 'Policy Guard', 'ADK Planner', 'Telemetry'];
    const baseLogits = [
      [2.1, 1.9, 0.8, 1.6, 0.7],
      [0.9, 1.1, 2.8, 0.7, 2.3],
      [1.2, 2.9, 0.9, 1.4, 0.8],
      [2.4, 0.9, 1.1, 2.5, 1.3]
    ];
    const logits = baseLogits[state.attention.queryIdx];
    const scaled = logits.map((v) => Math.exp(v / state.attention.temp));
    const sum = scaled.reduce((a, b) => a + b, 0);
    const weights = scaled.map((v) => v / sum);

    const qx = Math.max(84, w * 0.19);
    const kx = w - Math.max(115, w * 0.24);
    const qy = h * 0.5;

    // Draw weighted curved beams
    agents.forEach((name, i) => {
      const ky = 52 + (i * (h - 104)) / (agents.length - 1);
      const wt = weights[i];

      ctx.beginPath();
      ctx.moveTo(qx + 58, qy);
      ctx.bezierCurveTo(qx + (kx - qx) * 0.45, qy, kx - (kx - qx) * 0.45, ky, kx - 62, ky);
      ctx.strokeStyle = wt > 0.28 ? `rgba(27, 77, 255, ${0.28 + wt * 0.9})` : `rgba(217, 78, 52, ${0.14 + wt * 0.8})`;
      ctx.lineWidth = 1.5 + wt * 11;
      ctx.stroke();

      // Animated pulse packet along curve
      const p = (animTime * (0.35 + wt * 0.65) + i * 0.19) % 1;
      const inv = 1 - p;
      const cx1 = qx + (kx - qx) * 0.45;
      const cx2 = kx - (kx - qx) * 0.45;
      const px = inv ** 3 * (qx + 58) + 3 * inv ** 2 * p * cx1 + 3 * inv * p ** 2 * cx2 + p ** 3 * (kx - 62);
      const py = inv ** 3 * qy + 3 * inv ** 2 * p * qy + 3 * inv * p ** 2 * ky + p ** 3 * ky;
      ctx.fillStyle = wt > 0.28 ? '#1b4dff' : '#d94e34';
      ctx.beginPath();
      ctx.arc(px, py, 2.5 + wt * 4, 0, Math.PI * 2);
      ctx.fill();

      // Key/Agent pill node
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = wt > 0.28 ? '#1b4dff' : '#cfc5b4';
      ctx.lineWidth = wt > 0.28 ? 2 : 1.2;
      roundRect(ctx, kx - 60, ky - 18, 128, 36, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#111318';
      ctx.font = '600 11.5px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(name, kx - 50, ky + 4);

      ctx.fillStyle = wt > 0.28 ? '#1b4dff' : '#6b7280';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(wt * 100)}%`, kx + 60, ky + 4);
    });

    // Query Node
    ctx.fillStyle = '#111318';
    roundRect(ctx, qx - 58, qy - 26, 116, 52, 14);
    ctx.fill();
    ctx.fillStyle = '#93c5fd';
    ctx.font = '600 9.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('QUERY (Q)', qx, qy - 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(queries[state.attention.queryIdx], qx, qy + 12);

    // Entropy calculation
    const entropy = -weights.reduce((acc, p) => acc + (p > 0 ? p * Math.log2(p) : 0), 0);
    const maxIdx = weights.indexOf(Math.max(...weights));
    if (readoutEl) {
      readoutEl.textContent = `Top Routed Agent: ${agents[maxIdx]} (${Math.round(weights[maxIdx] * 100)}%)  ·  Shannon Entropy H = ${entropy.toFixed(2)} bits`;
    }
  }

  /* 2. Level Set PDE Evolution */
  function drawLevelSet(w, h) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const t = state.levelset.time;
    const k = state.levelset.curvature;

    // Simulated medical scan background field
    const grad = ctx.createRadialGradient(cx, cy, 18, cx, cy, Math.min(w, h) * 0.44);
    grad.addColorStop(0, 'rgba(17, 19, 24, 0.14)');
    grad.addColorStop(0.55, 'rgba(14, 107, 98, 0.08)');
    grad.addColorStop(1, 'rgba(251, 249, 245, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w, h) * 0.44, 0, Math.PI * 2);
    ctx.fill();

    // Target organic tumour region
    const targetR = (theta) =>
      62 + 16 * Math.sin(2 * theta + 0.5) + 11 * Math.cos(3 * theta - 0.3) + 6 * Math.sin(5 * theta);

    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const th = (i / 140) * Math.PI * 2;
      const r = targetR(th);
      const x = cx + Math.cos(th) * r;
      const y = cy + Math.sin(th) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(217, 78, 52, 0.18)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(217, 78, 52, 0.65)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.setLineDash([]);

    // Evolving zero-level-set contour φ(x, y, t) = 0 + faint intermediate isolines
    const levels = [0.22, 0.55, 1];
    levels.forEach((frac, idx) => {
      const prog = t * frac;
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const th = (i / 140) * Math.PI * 2;
        const initR = 132;
        const tgt = targetR(th) + (1 - k) * 4 * Math.sin(7 * th + animTime * 1.2);
        const r = initR * (1 - prog) + tgt * prog;
        const x = cx + Math.cos(th) * r;
        const y = cy + Math.sin(th) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = idx === 2 ? '#1b4dff' : 'rgba(27, 77, 255, 0.22)';
      ctx.lineWidth = idx === 2 ? 3 : 1.2;
      ctx.stroke();
    });

    // Label
    ctx.fillStyle = '#1b4dff';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('φ(x,y,t) = 0  (Active Level Set)', 18, 26);
    ctx.fillStyle = '#d94e34';
    ctx.fillText('--- Target Clinical Boundary', 18, 44);

    const dice = (0.42 + t * 0.54 - (1 - k) * 0.04).toFixed(3);
    if (readoutEl) {
      readoutEl.textContent = `Contour Convergence: ${Math.round(t * 100)}%  ·  Simulated Dice Overlap = ${dice}  ·  Curvature κ = ${k.toFixed(2)}`;
    }
  }

  /* 3. Cambridge DTI Diffusion Tensor Ellipsoid */
  function drawDTI(w, h) {
    const { l1, l2, l3 } = state.dti;
    const mean = (l1 + l2 + l3) / 3;
    const num = Math.sqrt((l1 - mean) ** 2 + (l2 - mean) ** 2 + (l3 - mean) ** 2);
    const den = Math.sqrt(l1 ** 2 + l2 ** 2 + l3 ** 2);
    const fa = Math.min(Math.sqrt(1.5) * (num / Math.max(den, 0.001)), 0.99);

    const cx = w * 0.5;
    const cy = h * 0.52;
    const scale = 54;
    const rx = l1 * scale;
    const ry = l2 * scale;
    const tilt = -0.35 + Math.sin(animTime * 0.65) * 0.08;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);

    // Subtle neural fiber streamlines
    for (let j = -2; j <= 2; j++) {
      ctx.beginPath();
      ctx.moveTo(-w * 0.36, j * 22);
      ctx.quadraticCurveTo(0, j * 14, w * 0.36, j * 22);
      ctx.strokeStyle = `rgba(14, 107, 98, ${0.06 + fa * 0.16})`;
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // 3D Ellipsoid gradient body
    const g = ctx.createRadialGradient(-rx * 0.25, -ry * 0.25, 8, 0, 0, Math.max(rx, ry));
    g.addColorStop(0, '#eef3ff');
    g.addColorStop(0.55, fa > 0.5 ? 'rgba(27, 77, 255, 0.52)' : 'rgba(14, 107, 98, 0.45)');
    g.addColorStop(1, 'rgba(17, 19, 24, 0.28)');

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1b4dff';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Longitude/Latitude meridian arcs for 3D depth
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.45, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Principal Eigenvector arrow (e₁)
    ctx.strokeStyle = '#d94e34';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-rx - 22, 0);
    ctx.lineTo(rx + 22, 0);
    ctx.stroke();

    ctx.restore();

    ctx.fillStyle = '#111318';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`λ₁=${l1.toFixed(2)}  λ₂=${l2.toFixed(2)}  λ₃=${l3.toFixed(2)}`, 18, 26);

    const regime = fa < 0.25 ? 'Isotropic Fluid (CSF / Edema)' : fa < 0.6 ? 'Mixed Grey Matter / Margin' : 'Anisotropic White-Matter Tract';
    if (readoutEl) {
      readoutEl.textContent = `Fractional Anisotropy FA = ${fa.toFixed(3)}  ·  Mean Diffusivity λ̄ = ${mean.toFixed(2)}  ·  ${regime}`;
    }
  }

  /* 4. Beer–Lambert Law & CBCT Radon Projection */
  function drawRadon(w, h) {
    const theta = (state.radon.angle * Math.PI) / 180;
    const mu = state.radon.density;
    const cx = w * 0.34;
    const cy = h * 0.5;
    const R = 74;

    // Phantom cross-section (body + dense lesion + bone)
    ctx.fillStyle = 'rgba(27, 77, 255, 0.1)';
    ctx.strokeStyle = '#1b4dff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, R, R * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dense tumour phantom inside
    ctx.fillStyle = `rgba(217, 78, 52, ${Math.min(0.25 + mu * 0.45, 0.85)})`;
    ctx.beginPath();
    ctx.arc(cx + 22, cy - 12, 20, 0, Math.PI * 2);
    ctx.fill();

    // Secondary structure
    ctx.fillStyle = 'rgba(14, 107, 98, 0.35)';
    ctx.beginPath();
    ctx.arc(cx - 24, cy + 16, 14, 0, Math.PI * 2);
    ctx.fill();

    // Parallel X-ray rays rotating at angle theta
    const rays = 11;
    const dirX = Math.cos(theta);
    const dirY = Math.sin(theta);
    const perpX = -dirY;
    const perpY = dirX;

    for (let i = 0; i < rays; i++) {
      const offset = ((i / (rays - 1)) - 0.5) * 140;
      const sx = cx + perpX * offset - dirX * 110;
      const sy = cy + perpY * offset - dirY * 110;
      const ex = cx + perpX * offset + dirX * 110;
      const ey = cy + perpY * offset + dirY * 110;
      ctx.strokeStyle = 'rgba(180, 123, 9, 0.38)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }

    // Detector intensity profile on right half (Beer–Lambert curve)
    const gx = w * 0.62;
    const gw = w * 0.32;
    const gy = 68;
    const gh = h - 125;

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#e6dfd3';
    ctx.lineWidth = 1.2;
    roundRect(ctx, gx - 12, gy - 26, gw + 24, gh + 48, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#111318';
    ctx.font = '700 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`Projection Profile Rf(${Math.round(state.radon.angle)}°, t)`, gx, gy - 8);

    ctx.beginPath();
    let maxAtten = 0;
    for (let i = 0; i <= 60; i++) {
      const u = (i / 60) * 2 - 1;
      // Approximate analytical projection of ellipse + lesion offset rotated by theta
      const bodyChord = Math.max(0, 1 - u * u) * 0.55;
      const lesionProj = (22 * perpX - 12 * perpY) / R;
      const lesionChord = Math.exp(-((u - lesionProj) ** 2) / 0.055) * 0.65 * mu;
      const atten = bodyChord + lesionChord;
      if (atten > maxAtten) maxAtten = atten;
      const transmission = Math.exp(-atten);
      const px = gx + (i / 60) * gw;
      const py = gy + (1 - transmission) * gh;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = '#1b4dff';
    ctx.lineWidth = 2.6;
    ctx.stroke();

    if (readoutEl) {
      readoutEl.textContent = `Gantry θ = ${Math.round(state.radon.angle)}°  ·  Peak Line Integral ∫μ ds = ${maxAtten.toFixed(2)}  ·  Min Transmission I/I₀ = ${Math.exp(-maxAtten).toFixed(2)}`;
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function loop() {
    animTime += 0.016;
    const w = canvas.clientWidth || 500;
    const h = 340;
    drawGrid(w, h);
    if (activeMode === 'attention') drawAttention(w, h);
    else if (activeMode === 'levelset') drawLevelSet(w, h);
    else if (activeMode === 'dti') drawDTI(w, h);
    else if (activeMode === 'radon') drawRadon(w, h);
    requestAnimationFrame(loop);
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  setMode('attention');
  loop();
})();
