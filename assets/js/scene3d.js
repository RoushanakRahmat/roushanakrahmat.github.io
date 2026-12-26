/* ==========================================================================
   Luxury 3D Physics Wave-Manifold & Tensor Sculpture — Three.js (r169 ESM)
   Combines a luminous iridescent wave-interference manifold with orbital
   tensor geometry that responds smoothly to cursor gravity and scroll depth.
   ========================================================================== */

import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

(() => {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.25, 8.6);

  // Gallery lighting
  scene.add(new THREE.AmbientLight(0xffffff, 1.4));

  const keyLight = new THREE.DirectionalLight(0xfff7ea, 2.3);
  keyLight.position.set(5, 7, 6);
  scene.add(keyLight);

  const cobaltLight = new THREE.PointLight(0x1b4dff, 4.8, 24);
  cobaltLight.position.set(-5, 3, 4);
  scene.add(cobaltLight);

  const coralLight = new THREE.PointLight(0xd94e34, 3.6, 22);
  coralLight.position.set(5.5, -2.5, 4);
  scene.add(coralLight);

  const tealLight = new THREE.PointLight(0x0e6b62, 3.0, 20);
  tealLight.position.set(0, -4.5, 5);
  scene.add(tealLight);

  const rootGroup = new THREE.Group();
  rootGroup.position.set(1.65, 0.05, -1.2);
  scene.add(rootGroup);

  // 1. Living Physics Wave-Interference Surface (subtle wireframe manifold)
  const planeGeo = new THREE.PlaneGeometry(11.5, 6.2, 42, 24);
  const planeMat = new THREE.MeshBasicMaterial({
    color: 0x1b4dff,
    wireframe: true,
    transparent: true,
    opacity: 0.085
  });
  const wavePlane = new THREE.Mesh(planeGeo, planeMat);
  wavePlane.rotation.x = -Math.PI * 0.36;
  wavePlane.position.set(-1.3, -1.65, -2.2);
  rootGroup.add(wavePlane);

  // 2. Iridescent Glass Architectural TorusKnot (Tensor Manifold)
  const knotGeo = new THREE.TorusKnotGeometry(1.68, 0.4, 180, 32, 2, 3);
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef3ff,
    emissive: 0x1b4dff,
    emissiveIntensity: 0.08,
    metalness: 0.14,
    roughness: 0.12,
    transmission: 0.72,
    thickness: 1.5,
    ior: 1.45,
    iridescence: 0.9,
    iridescenceIOR: 1.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    transparent: true,
    opacity: 0.62
  });
  const knot = new THREE.Mesh(knotGeo, glassMat);
  rootGroup.add(knot);

  // 3. Dual Orbital Rings (Eigenvalue & Quantum Orbitals)
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(2.8, 0.016, 16, 128),
    new THREE.MeshStandardMaterial({ color: 0x1b4dff, metalness: 0.5, roughness: 0.22, transparent: true, opacity: 0.3 })
  );
  ring1.rotation.set(Math.PI * 0.34, -Math.PI * 0.16, 0);
  rootGroup.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(3.35, 0.012, 16, 128),
    new THREE.MeshStandardMaterial({ color: 0xd94e34, metalness: 0.45, roughness: 0.28, transparent: true, opacity: 0.24 })
  );
  ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.24, 0);
  rootGroup.add(ring2);

  // 4. Orbiting Tensor Satellites
  const satellites = [];
  const palette = [0x1b4dff, 0xd94e34, 0x0e6b62, 0xc69214, 0x4f46e5];
  for (let i = 0; i < 8; i++) {
    const mesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.1 + (i % 3) * 0.042, 0),
      new THREE.MeshPhysicalMaterial({
        color: palette[i % palette.length],
        metalness: 0.25,
        roughness: 0.14,
        clearcoat: 1,
        transparent: true,
        opacity: 0.58
      })
    );
    mesh.userData = {
      angle: (i / 8) * Math.PI * 2,
      radius: 2.55 + (i % 3) * 0.55,
      speed: 0.18 + (i % 4) * 0.045,
      yOff: (i - 3.5) * 0.36
    };
    rootGroup.add(mesh);
    satellites.push(mesh);
  }

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let visible = true;

  function resize() {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth;
    const h = parent.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(h, 1);
    camera.updateProjectionMatrix();
    rootGroup.position.x = w < 980 ? 0.1 : 1.85;
    rootGroup.scale.setScalar(w < 760 ? 0.72 : 1);
  }

  window.addEventListener('resize', resize);
  resize();

  window.addEventListener(
    'pointermove',
    (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.75;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.55;
    },
    { passive: true }
  );

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    ).observe(canvas.parentElement);
  }

  const clock = new THREE.Clock();
  const posAttr = planeGeo.attributes.position;

  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;

    const t = clock.getElapsedTime();
    const scrollP = Math.min(window.scrollY / 900, 1);

    curX += (targetX - curX) * 0.045;
    curY += (targetY - curY) * 0.045;

    // Live 2D wave-interference ripples ψ(x, y, t) = sin(kx - ωt) · cos(ky - ωt)
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const z =
        Math.sin(vx * 0.65 + t * 1.15 + curX * 2) * 0.24 +
        Math.cos(vy * 0.85 - t * 0.9 + curY * 2) * 0.2;
      posAttr.setZ(i, z);
    }
    posAttr.needsUpdate = true;

    knot.rotation.x = t * 0.16 + curY * 0.95 + scrollP * 0.9;
    knot.rotation.y = t * 0.22 + curX * 1.15;
    ring1.rotation.z = t * 0.12;
    ring2.rotation.z = -t * 0.09;
    rootGroup.position.y = 0.05 + Math.sin(t * 0.7) * 0.15 - scrollP * 0.85;

    for (const s of satellites) {
      const u = s.userData;
      const a = u.angle + t * u.speed;
      s.position.set(
        Math.cos(a) * u.radius,
        u.yOff + Math.sin(t * 0.85 + u.angle) * 0.26,
        Math.sin(a) * u.radius * 0.65
      );
      s.rotation.x = t * 0.7;
      s.rotation.y = t * 0.5;
    }

    renderer.render(scene, camera);
  }

  animate();
})();
