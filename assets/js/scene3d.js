/* ==========================================================================
   Full-Page Cinematic 3D Scroll-Choreographed Sapphire Sculpture — Three.js
   Scroll-driven camera flight across an iridescent sapphire glass manifold,
   rippling wave field, concentric orbital gyroscopes, and floating crystals.
   ========================================================================== */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

(() => {
  const canvas = document.getElementById('world-3d-canvas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
  camera.position.set(0, 0.3, 9.2);

  // Luminous Sapphire Gallery Lighting
  scene.add(new THREE.AmbientLight(0xf0f7ff, 1.55));

  const sunKey = new THREE.DirectionalLight(0xffffff, 2.4);
  sunKey.position.set(6, 8, 7);
  scene.add(sunKey);

  const royalLight = new THREE.PointLight(0x1d4ed8, 6.2, 28);
  royalLight.position.set(-5.5, 3.2, 5);
  scene.add(royalLight);

  const skyLight = new THREE.PointLight(0x0ea5e9, 5.2, 26);
  skyLight.position.set(5.8, -2.2, 4.5);
  scene.add(skyLight);

  const iceRim = new THREE.PointLight(0x38bdf8, 4.0, 24);
  iceRim.position.set(0, 5.5, -3);
  scene.add(iceRim);

  const stage = new THREE.Group();
  scene.add(stage);

  // 1. Wide Rippling Sapphire Wave-Interference Horizon Field
  const waveGeo = new THREE.PlaneGeometry(18, 10, 48, 28);
  const waveMat = new THREE.MeshBasicMaterial({
    color: 0x2563eb,
    wireframe: true,
    transparent: true,
    opacity: 0.085
  });
  const waveMesh = new THREE.Mesh(waveGeo, waveMat);
  waveMesh.rotation.x = -Math.PI * 0.38;
  waveMesh.position.set(0, -2.5, -3.2);
  stage.add(waveMesh);

  // 2. Central Sculptural Group (morphs & glides with scroll!)
  const heroRig = new THREE.Group();
  heroRig.position.set(2.1, 0.2, -0.8);
  stage.add(heroRig);

  // Iridescent Sapphire-Crystal TorusKnot
  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.75, 0.42, 200, 36, 2, 3),
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.12,
      metalness: 0.16,
      roughness: 0.1,
      transmission: 0.76,
      thickness: 1.6,
      ior: 1.48,
      iridescence: 1.0,
      iridescenceIOR: 1.38,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transparent: true,
      opacity: 0.66
    })
  );
  heroRig.add(knot);

  // Inner faceted glass core
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.75, 1),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.22,
      metalness: 0.35,
      roughness: 0.12,
      wireframe: true,
      transparent: true,
      opacity: 0.36
    })
  );
  heroRig.add(core);

  // Triple Precision Gyroscope Rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.9, 0.018, 16, 140),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.6, roughness: 0.2, transparent: true, opacity: 0.35 })
  );
  ring1.rotation.set(Math.PI * 0.34, -Math.PI * 0.18, 0);
  heroRig.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.45, 0.013, 16, 140),
    new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.55, roughness: 0.22, transparent: true, opacity: 0.3 })
  );
  ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.26, 0);
  heroRig.add(ring2);

  const ring3 = new THREE.Mesh(
    new THREE.TorusGeometry(4.05, 0.01, 16, 140),
    new THREE.MeshStandardMaterial({ color: 0x60a5fa, metalness: 0.5, roughness: 0.25, transparent: true, opacity: 0.22 })
  );
  ring3.rotation.set(Math.PI * 0.14, Math.PI * 0.42, 0);
  heroRig.add(ring3);

  // Orbiting Sapphire & Ice-Blue Crystal Satellites
  const satellites = [];
  const colors = [0x1d4ed8, 0x2563eb, 0x0ea5e9, 0x38bdf8, 0x4f46e5, 0x0284c7];
  for (let i = 0; i < 12; i++) {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.1 + (i % 3) * 0.045, 0),
      new THREE.MeshPhysicalMaterial({
        color: colors[i % colors.length],
        metalness: 0.25,
        roughness: 0.12,
        clearcoat: 1,
        transparent: true,
        opacity: 0.58
      })
    );
    mesh.userData = {
      angle: (i / 12) * Math.PI * 2,
      radius: 2.6 + (i % 4) * 0.58,
      speed: 0.16 + (i % 5) * 0.042,
      yOff: ((i % 5) - 2) * 0.48
    };
    heroRig.add(mesh);
    satellites.push(mesh);
  }

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let smoothScroll = 0;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    heroRig.scale.setScalar(w < 760 ? 0.65 : w < 1020 ? 0.84 : 1);
  }

  window.addEventListener('resize', resize);
  resize();

  window.addEventListener(
    'pointermove',
    (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.9;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.65;
    },
    { passive: true }
  );

  const clock = new THREE.Clock();
  const posAttr = waveGeo.attributes.position;

  function animate() {
    requestAnimationFrame(animate);
    if (document.hidden) return;

    const t = clock.getElapsedTime();
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const rawScroll = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    smoothScroll += (rawScroll - smoothScroll) * 0.06;

    curX += (targetX - curX) * 0.05;
    curY += (targetY - curY) * 0.05;

    // Cinematic scroll-driven 3D camera & rig choreography (Act I -> Act II -> Act III)
    const isNarrow = window.innerWidth < 980;
    const baseRightX = isNarrow ? 0.15 : 2.15;
    // Glides gracefully across the viewport like a movie dolly shot
    heroRig.position.x = baseRightX * Math.cos(smoothScroll * Math.PI * 1.45) + curX * 0.45;
    heroRig.position.y = 0.25 + Math.sin(t * 0.75) * 0.18 - Math.sin(smoothScroll * Math.PI) * 0.7;
    heroRig.position.z = -0.8 - Math.sin(smoothScroll * Math.PI * 0.8) * 1.6;

    camera.position.x = curX * 0.55;
    camera.position.y = 0.3 - curY * 0.45;
    camera.position.z = 9.2 - Math.sin(smoothScroll * Math.PI) * 1.1;
    camera.lookAt(0, 0, -1.2);

    // Rippling blue wave horizon
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const z =
        Math.sin(vx * 0.52 + t * 1.15 + smoothScroll * 6) * 0.28 +
        Math.cos(vy * 0.72 - t * 0.85 + curY * 2) * 0.22;
      posAttr.setZ(i, z);
    }
    posAttr.needsUpdate = true;

    // Synchronized rotation driven by both time and scroll
    knot.rotation.x = t * 0.18 + smoothScroll * Math.PI * 2.2 + curY * 0.85;
    knot.rotation.y = t * 0.24 + smoothScroll * Math.PI * 1.6 + curX * 1.05;
    core.rotation.x = -t * 0.32 - smoothScroll * 3.0;
    core.rotation.y = t * 0.28;

    ring1.rotation.z = t * 0.14 + smoothScroll * 2.4;
    ring2.rotation.z = -t * 0.11 - smoothScroll * 1.8;
    ring3.rotation.y = Math.PI * 0.42 + t * 0.08 + smoothScroll * 1.4;

    const expansion = 1 + Math.sin(smoothScroll * Math.PI) * 0.24;
    for (const s of satellites) {
      const u = s.userData;
      const a = u.angle + t * u.speed + smoothScroll * 2.8;
      s.position.set(
        Math.cos(a) * u.radius * expansion,
        u.yOff + Math.sin(t * 0.9 + u.angle) * 0.3,
        Math.sin(a) * u.radius * 0.65 * expansion
      );
      s.rotation.x = t * 0.75;
      s.rotation.y = t * 0.55;
    }

    renderer.render(scene, camera);
  }

  animate();
})();
