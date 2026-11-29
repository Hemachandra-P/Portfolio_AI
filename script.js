/* ==========================================================================
   HEMACHANDRA — NEXT-GENERATION FUTURISTIC PORTFOLIO ENGINE
   6 Interactive Experiences:
     A. Liquid Cursor Reveal + Touch Ripples
     B. 3D Page Flythrough (Three.js + GSAP ScrollTrigger)
     C. Particle Disintegration & Reconstruction
     D. Selective Hyperspace Tunnel
     E. 3D Cylinder Carousel (Certifications)
     F. Agentic Build Simulation
   ========================================================================== */

'use strict';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouchDevice = window.matchMedia('(pointer: coarse)').matches;

const yearEl = document.getElementById('currentYear');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ==========================================================================
   PRELOADER & HERO ENTRANCE
   ========================================================================== */
function animateHeroIn() {
    if (reduceMotion || typeof gsap === 'undefined') return;
    gsap.from('.hero-anim', {
        y: 26,
        opacity: 0,
        duration: 0.8,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const preloader = document.getElementById('preloader');
    const bar = document.getElementById('preloaderBar');
    const percentEl = document.getElementById('preloaderPercent');
    const statusEl = document.getElementById('preloaderStatus');

    if (!preloader) {
        animateHeroIn();
        return;
    }

    if (reduceMotion) {
        preloader.classList.add('is-done');
        setTimeout(() => preloader.remove(), 80);
        return;
    }

    const stages = [
        'Mounting WebGL & HUD modules...',
        'Calibrating particle & neural fields...',
        'Loading 7 systems & 3D credentials...',
        'System Online.'
    ];

    let pct = 0;
    const iv = setInterval(() => {
        pct = Math.min(100, pct + 5);
        if (bar) bar.style.width = `${pct}%`;
        if (percentEl) percentEl.textContent = `${String(pct).padStart(2, '0')}%`;
        if (statusEl) statusEl.textContent = stages[Math.min(stages.length - 1, Math.floor(pct / 30))];

        if (pct >= 100) {
            clearInterval(iv);
            preloader.classList.add('is-done');
            animateHeroIn();
            setTimeout(() => preloader.remove(), 550);
        }
    }, 26);
});

/* ==========================================================================
   FX A: LIQUID CURSOR REVEAL (DESKTOP) & TOUCH RIPPLES (MOBILE/DESKTOP)
   ========================================================================== */
(() => {
    if (reduceMotion) return;

    const rippleLayer = document.getElementById('rippleLayer');
    function spawnRipple(x, y) {
        if (!rippleLayer) return;
        const r = document.createElement('span');
        r.className = 'liquid-ripple';
        r.style.left = `${x}px`;
        r.style.top = `${y}px`;
        rippleLayer.appendChild(r);
        setTimeout(() => r.remove(), 750);
    }

    window.addEventListener('pointerdown', (e) => {
        spawnRipple(e.clientX, e.clientY);
    }, { passive: true });

    if (isTouchDevice) return;

    const cursorWrap = document.getElementById('liquidCursor');
    const blob = cursorWrap?.querySelector('.liquid-blob');
    const ring = cursorWrap?.querySelector('.liquid-ring');
    const core = cursorWrap?.querySelector('.liquid-core');
    const disp = document.getElementById('liquidDisplacement');

    if (!blob || !ring || !core) return;

    let mx = 0, my = 0, bx = 0, by = 0, rx = 0, ry = 0, lastSpeed = 0;

    window.addEventListener('pointermove', (e) => {
        const dx = e.clientX - mx;
        const dy = e.clientY - my;
        lastSpeed = Math.min(28, Math.hypot(dx, dy) * 0.9);
        mx = e.clientX;
        my = e.clientY;
        document.body.classList.add('cursor-ready');
        core.style.left = `${mx}px`;
        core.style.top = `${my}px`;
    }, { passive: true });

    document.addEventListener('pointerleave', () => document.body.classList.remove('cursor-ready'));

    function loop() {
        rx += (mx - rx) * 0.22;
        ry += (my - ry) * 0.22;
        bx += (mx - bx) * 0.1;
        by += (my - by) * 0.1;

        ring.style.left = `${rx}px`;
        ring.style.top = `${ry}px`;
        blob.style.left = `${bx}px`;
        blob.style.top = `${by}px`;

        if (disp) {
            lastSpeed *= 0.88;
            disp.setAttribute('scale', lastSpeed.toFixed(1));
        }
        requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    document.querySelectorAll('a, button, .liquid-target').forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });
})();

/* ==========================================================================
   FX B: 3D PAGE FLYTHROUGH (THREE.JS WEBGL + GSAP SCROLLTRIGGER)
   ========================================================================== */
(() => {
    const canvas = document.getElementById('webglStage');
    if (!canvas || typeof THREE === 'undefined' || reduceMotion) return;

    let renderer, scene, camera, coreMesh, ringMesh, stars;
    let rafId = null;

    try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: !isTouchDevice });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.25 : 1.75));
        renderer.setSize(window.innerWidth, window.innerHeight);

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
        camera.position.set(0, 0, 14);

        // Wireframe Geometric Core
        const icoGeo = new THREE.IcosahedronGeometry(3.2, 1);
        const icoMat = new THREE.MeshBasicMaterial({
            color: 0x22d3ee,
            wireframe: true,
            transparent: true,
            opacity: 0.22
        });
        coreMesh = new THREE.Mesh(icoGeo, icoMat);
        coreMesh.position.set(4.5, 0.5, -2);
        scene.add(coreMesh);

        // Outer Violet Ring
        const torusGeo = new THREE.TorusGeometry(5.2, 0.03, 8, 64);
        const torusMat = new THREE.MeshBasicMaterial({
            color: 0x8b5cf6,
            transparent: true,
            opacity: 0.28
        });
        ringMesh = new THREE.Mesh(torusGeo, torusMat);
        ringMesh.position.copy(coreMesh.position);
        ringMesh.rotation.x = Math.PI / 3;
        scene.add(ringMesh);

        // 3D Star/Node Field
        const starCount = isTouchDevice ? 180 : 520;
        const positions = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 44;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 44;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 40 - 6;
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const starMat = new THREE.PointsMaterial({
            color: 0x22d3ee,
            size: isTouchDevice ? 0.09 : 0.075,
            transparent: true,
            opacity: 0.55
        });
        stars = new THREE.Points(starGeo, starMat);
        scene.add(stars);

        let scrollRatio = 0;
        window.addEventListener('scroll', () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            scrollRatio = max > 0 ? window.scrollY / max : 0;
        }, { passive: true });

        function render() {
            const targetZ = 14 - scrollRatio * 12;
            camera.position.z += (targetZ - camera.position.z) * 0.06;
            camera.rotation.z = scrollRatio * 0.14;

            coreMesh.rotation.y += 0.0028;
            coreMesh.rotation.x += 0.0014;
            ringMesh.rotation.z -= 0.0022;
            stars.rotation.y += 0.0005;

            renderer.render(scene, camera);
            rafId = requestAnimationFrame(render);
        }
        render();

        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        window.addEventListener('beforeunload', () => {
            if (rafId) cancelAnimationFrame(rafId);
            icoGeo.dispose(); icoMat.dispose();
            torusGeo.dispose(); torusMat.dispose();
            starGeo.dispose(); starMat.dispose();
            renderer.dispose();
        });
    } catch {
        // Fallback silently to CSS HUD grid if WebGL unavailable
    }
})();

/* ==========================================================================
   FX C: PARTICLE DISINTEGRATION & RECONSTRUCTION (HERO PORTRAIT)
   ========================================================================== */
(() => {
    const viewport = document.getElementById('holoViewport');
    const img = document.getElementById('heroPortraitImg');
    const canvas = document.getElementById('particlePortraitCanvas');
    const btn = document.getElementById('disintegrateBtn');
    if (!viewport || !img || !canvas || !btn || reduceMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particles = [];
    let isDisintegrated = false;
    let rafId = null;
    const pointer = { x: -9999, y: -9999 };

    function sampleImage() {
        const w = canvas.width = viewport.clientWidth;
        const h = canvas.height = viewport.clientHeight;
        if (!w || !h) return;

        const off = document.createElement('canvas');
        off.width = w;
        off.height = h;
        const octx = off.getContext('2d');
        octx.drawImage(img, 0, 0, w, h);

        let data;
        try {
            data = octx.getImageData(0, 0, w, h).data;
        } catch {
            return;
        }

        const step = isTouchDevice ? 10 : 6;
        particles = [];
        for (let y = 0; y < h; y += step) {
            for (let x = 0; x < w; x += step) {
                const idx = (y * w + x) * 4;
                const a = data[idx + 3];
                if (a > 60) {
                    particles.push({
                        ox: x,
                        oy: y,
                        x: x,
                        y: y,
                        vx: (Math.random() - 0.5) * 6,
                        vy: (Math.random() - 0.5) * 6,
                        color: `rgba(${data[idx]}, ${data[idx + 1]}, ${data[idx + 2]}, ${a / 255})`
                    });
                }
            }
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];
            if (isDisintegrated) {
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.97;
                p.vy *= 0.97;
                // Gentle orbital drift
                p.vx += Math.sin(p.oy * 0.05) * 0.06;
                p.vy += Math.cos(p.ox * 0.05) * 0.06;
            } else {
                p.x += (p.ox - p.x) * 0.14;
                p.y += (p.oy - p.y) * 0.14;
            }

            const dx = p.x - pointer.x;
            const dy = p.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 48 && dist > 0) {
                p.x += (dx / dist) * 4;
                p.y += (dy / dist) * 4;
            }

            ctx.fillStyle = p.color;
            ctx.fillRect(p.x, p.y, isTouchDevice ? 3 : 2, isTouchDevice ? 3 : 2);
        }

        rafId = requestAnimationFrame(animateParticles);
    }

    function triggerToggle() {
        if (!particles.length) sampleImage();
        isDisintegrated = !isDisintegrated;
        viewport.classList.toggle('is-disintegrated', isDisintegrated);

        if (isDisintegrated) {
            particles.forEach(p => {
                p.vx = (Math.random() - 0.5) * 9;
                p.vy = (Math.random() - 0.5) * 9;
            });
            btn.innerHTML = '<i class="fas fa-magnet"></i> <span>Reconstruct</span>';
        } else {
            btn.innerHTML = '<i class="fas fa-atom"></i> <span>Disintegrate</span>';
        }

        if (!rafId) animateParticles();
    }

    btn.addEventListener('click', triggerToggle);
    canvas.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        pointer.x = e.clientX - r.left;
        pointer.y = e.clientY - r.top;
    }, { passive: true });
    canvas.addEventListener('pointerleave', () => {
        pointer.x = -9999;
        pointer.y = -9999;
    });

    if (img.complete) sampleImage();
    else img.addEventListener('load', sampleImage);
})();

/* ==========================================================================
   FX D: SELECTIVE HYPERSPACE TUNNEL TRANSITION
   ========================================================================== */
const hyperspaceOverlay = document.getElementById('hyperspaceOverlay');
const hyperspaceCanvas = document.getElementById('hyperspaceCanvas');
const hyperspaceLabel = document.getElementById('hyperspaceTargetLabel');

function triggerHyperspaceJump(targetSelector, labelText) {
    const targetEl = document.querySelector(targetSelector);
    if (!targetEl) return;

    const navEl = document.getElementById('mainNav');
    const offset = navEl ? navEl.offsetHeight : 0;
    const destY = targetEl.getBoundingClientRect().top + window.scrollY - offset + 6;

    if (reduceMotion || !hyperspaceOverlay || !hyperspaceCanvas) {
        window.scrollTo({ top: destY, behavior: 'auto' });
        return;
    }

    const ctx = hyperspaceCanvas.getContext('2d');
    const w = hyperspaceCanvas.width = window.innerWidth;
    const h = hyperspaceCanvas.height = window.innerHeight;
    const cx = w / 2;
    const cy = h / 2;
    const streakCount = isTouchDevice ? 65 : 160;

    const streaks = Array.from({ length: streakCount }, () => ({
        angle: Math.random() * Math.PI * 2,
        dist: Math.random() * 80 + 10,
        speed: Math.random() * 14 + 10,
        color: Math.random() > 0.5 ? '#22D3EE' : '#8B5CF6'
    }));

    if (hyperspaceLabel) hyperspaceLabel.textContent = labelText || 'JUMPING SECTOR...';
    hyperspaceOverlay.classList.add('active');

    let frame = 0;
    const maxFrames = isTouchDevice ? 22 : 30;
    let jumped = false;

    function step() {
        frame++;
        ctx.fillStyle = 'rgba(8, 11, 18, 0.32)';
        ctx.fillRect(0, 0, w, h);

        streaks.forEach(s => {
            const x1 = cx + Math.cos(s.angle) * s.dist;
            const y1 = cy + Math.sin(s.angle) * s.dist;
            s.dist += s.speed * (frame < maxFrames / 2 ? 1.4 : 0.7);
            const x2 = cx + Math.cos(s.angle) * (s.dist + 26);
            const y2 = cy + Math.sin(s.angle) * (s.dist + 26);

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = s.color;
            ctx.lineWidth = 1.6;
            ctx.stroke();
        });

        if (!jumped && frame >= Math.floor(maxFrames * 0.5)) {
            jumped = true;
            window.scrollTo({ top: destY, behavior: 'auto' });
        }

        if (frame < maxFrames) {
            requestAnimationFrame(step);
        } else {
            hyperspaceOverlay.classList.remove('active');
            ctx.clearRect(0, 0, w, h);
        }
    }
    requestAnimationFrame(step);
}

document.getElementById('warpToProjectsBtn')?.addEventListener('click', () => {
    triggerHyperspaceJump('#projects', 'SECTOR 04 // DEPLOYED PROJECTS');
});

/* ==========================================================================
   FX E: 3D CYLINDER CAROUSEL (CERTIFICATIONS)
   ========================================================================== */
(() => {
    const ring = document.getElementById('cylinderRing');
    const viewport = document.querySelector('.cylinder-viewport');
    const indicator = document.getElementById('cylIndicator');
    const prevBtn = document.getElementById('cylPrev');
    const nextBtn = document.getElementById('cylNext');
    if (!ring || !viewport) return;

    const cards = [...ring.querySelectorAll('.cylinder-card')];
    const total = cards.length;
    const stepDeg = 360 / total;
    let activeIdx = 0;
    let currentAngle = 0;

    function getRadius() {
        return window.innerWidth < 640 ? 200 : 285;
    }

    function layoutCards() {
        const radius = getRadius();
        cards.forEach((card, i) => {
            const angle = i * stepDeg;
            card.style.transform = `rotateY(${angle}deg) translateZ(${radius}px)`;
        });
        updateRing();
    }

    function updateRing() {
        ring.style.transform = `rotateY(${currentAngle}deg)`;
        const norm = (((-Math.round(currentAngle / stepDeg)) % total) + total) % total;
        activeIdx = norm;
        cards.forEach((c, i) => c.classList.toggle('is-front', i === activeIdx));
        if (indicator) indicator.textContent = `DRAG OR CLICK TO ROTATE // ${activeIdx + 1} OF ${total}`;
    }

    function rotateBy(dir) {
        currentAngle -= dir * stepDeg;
        updateRing();
    }

    prevBtn?.addEventListener('click', () => rotateBy(-1));
    nextBtn?.addEventListener('click', () => rotateBy(1));

    // Drag / Touch inertia
    let dragging = false;
    let startX = 0;
    let startAngle = 0;

    viewport.addEventListener('pointerdown', (e) => {
        if (e.target.closest('button')) return;
        dragging = true;
        startX = e.clientX;
        startAngle = currentAngle;
        ring.style.transition = 'none';
    });

    window.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const delta = e.clientX - startX;
        currentAngle = startAngle + delta * 0.35;
        ring.style.transform = `rotateY(${currentAngle}deg)`;
    }, { passive: true });

    window.addEventListener('pointerup', () => {
        if (!dragging) return;
        dragging = false;
        ring.style.transition = '';
        currentAngle = Math.round(currentAngle / stepDeg) * stepDeg;
        updateRing();
    });

    window.addEventListener('resize', layoutCards);
    layoutCards();
})();

/* ==========================================================================
   FX F: UNIFIED AGENTIC BUILD SYSTEM (IDENTITY, PROJECTS, CONTACT)
   ========================================================================== */
(() => {
    function moveAgentCursor(cursor, container, target) {
        if (!cursor || !container || !target || isTouchDevice || reduceMotion) return;
        const cRect = container.getBoundingClientRect();
        const tRect = target.getBoundingClientRect();
        const x = Math.max(8, Math.min(cRect.width - 140, tRect.left - cRect.left + tRect.width * 0.25));
        const y = Math.max(8, tRect.top - cRect.top + 14);
        cursor.classList.add('is-active');
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    /* ----------------------------------------------------------------------
       STAGE 1: IDENTITY SECTION (AI AGENT IMAGE GRAB, SCAN & ROLE/EDU)
       ---------------------------------------------------------------------- */
    const identityStage = document.getElementById('identityStage');
    const identityCursor = document.getElementById('identityAgentCursor');
    const holoFrame = document.getElementById('identityHoloFrame');
    const scanline = document.getElementById('identityScanline');
    const roleCard = document.getElementById('identityRoleCard');
    const eduCard = document.getElementById('identityEduCard');
    const buildStatus = document.getElementById('identityBuildStatus');

    if (identityStage && holoFrame) {
        if (!reduceMotion) {
            roleCard?.classList.add('is-pending');
            eduCard?.classList.add('is-pending');

            setTimeout(() => {
                if (!isTouchDevice) moveAgentCursor(identityCursor, identityStage, holoFrame);
                if (buildStatus) buildStatus.textContent = 'BIOMETRIC // GRABBING FRAME...';
                holoFrame.classList.add('is-grabbed');
            }, 650);

            setTimeout(() => {
                holoFrame.classList.remove('is-grabbed');
                scanline?.classList.add('is-scanning');
                if (buildStatus) buildStatus.textContent = 'BIOMETRIC // SCANNING IDENTITY...';
            }, 1350);

            setTimeout(() => {
                if (!isTouchDevice) moveAgentCursor(identityCursor, identityStage, roleCard);
                roleCard?.classList.remove('is-pending');
                roleCard?.classList.add('is-built');
            }, 1850);

            setTimeout(() => {
                if (!isTouchDevice) moveAgentCursor(identityCursor, identityStage, eduCard);
                eduCard?.classList.remove('is-pending');
                eduCard?.classList.add('is-built');
                if (buildStatus) buildStatus.textContent = 'BIOMETRIC // VERIFIED';
            }, 2250);

            setTimeout(() => {
                identityCursor?.classList.remove('is-active');
            }, 2800);
        }

        // Subtle 3D pointer response on profile frame (desktop only)
        if (!isTouchDevice && !reduceMotion) {
            holoFrame.addEventListener('pointermove', (e) => {
                const r = holoFrame.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5;
                const y = (e.clientY - r.top) / r.height - 0.5;
                holoFrame.style.transform = `perspective(900px) rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`;
            });
            holoFrame.addEventListener('pointerleave', () => {
                holoFrame.style.transform = '';
            });
        }
    }

    /* ----------------------------------------------------------------------
       STAGE 2: PROJECTS SECTION (4-AGENT MULTI-CURSOR + 7 UNIQUE SCENES)
       ---------------------------------------------------------------------- */
    const projectsStage = document.getElementById('projectsStage');
    const cStructure = document.getElementById('agentStructureCursor');
    const cContent = document.getElementById('agentContentCursor');
    const cVisual = document.getElementById('agentVisualCursor');
    const cInteract = document.getElementById('agentInteractCursor');
    const projectsStatus = document.getElementById('projectsAgentStatus');
    const projectsCode = document.getElementById('projectsAgentCode');
    const projectsCount = document.getElementById('projectsAgentCount');
    const replayProjectsBtn = document.getElementById('replayProjectsBuildBtn');
    const projectCards = [...document.querySelectorAll('.hud-project-card')];

    const rosterPills = {
        structure: document.querySelector('.roster-pill[data-role="structure"]'),
        content: document.querySelector('.roster-pill[data-role="content"]'),
        visual: document.querySelector('.roster-pill[data-role="visual"]'),
        interact: document.querySelector('.roster-pill[data-role="interact"]')
    };
    const statusLabels = {
        structure: document.getElementById('statusStructure'),
        content: document.getElementById('statusContent'),
        visual: document.getElementById('statusVisual'),
        interact: document.getElementById('statusInteract')
    };

    function setAgentState(role, text, active) {
        if (statusLabels[role]) statusLabels[role].textContent = text;
        rosterPills[role]?.classList.toggle('active', Boolean(active));
    }

    function moveRoleCursor(cursor, target, offsetX = 0.2, offsetY = 0.25) {
        if (!cursor || !projectsStage || !target || isTouchDevice || reduceMotion) return;
        const cRect = projectsStage.getBoundingClientRect();
        const tRect = target.getBoundingClientRect();
        const x = Math.max(8, Math.min(cRect.width - 150, tRect.left - cRect.left + tRect.width * offsetX));
        const y = Math.max(8, tRect.top - cRect.top + tRect.height * offsetY);
        cursor.classList.add('is-active');
        cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }

    const projectCodeLines = [
        'buildCard("ORVEN-AI-Validation", { scene: "neural-pipeline", agents: 4 });',
        'buildCard("Android-Malware-Detection", { scene: "binary-radar", agents: 4 });',
        'buildCard("ORVEN-AI-Chatbot", { scene: "3d-gyro-tokens", agents: 4 });',
        'buildCard("Fake-News-Detection", { scene: "nlp-classifier", agents: 4 });',
        'buildCard("Water-Quality-Prediction", { scene: "fluid-sine-waves", agents: 4 });',
        'buildCard("Health-Diagnosis-System", { scene: "ecg-ontology", agents: 4 });',
        'buildCard("Photography-Portfolio", { scene: "aperture-grid", agents: 4 });'
    ];

    // Dedicated Canvas Scene 02: Binary Hex Security Matrix
    const fxLoops = [];
    let projectsVisible = false;

    (() => {
        const canvas = document.getElementById('canvasMalware');
        if (!canvas || reduceMotion) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const glyphs = ['0', '1', 'A', 'F', '4', '9', 'X'];
        let cols = [];
        function resize() {
            canvas.width = canvas.offsetWidth || 320;
            canvas.height = canvas.offsetHeight || 148;
            const count = Math.floor(canvas.width / 18);
            cols = Array.from({ length: count }, (_, i) => ({ x: i * 18 + 6, y: Math.random() * canvas.height, s: Math.random() * 1.1 + 0.6 }));
        }
        resize();
        window.addEventListener('resize', resize);

        fxLoops.push(() => {
            ctx.fillStyle = 'rgba(6, 9, 16, 0.24)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillStyle = 'rgba(16, 185, 129, 0.55)';
            cols.forEach(c => {
                const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
                ctx.fillText(ch, c.x, c.y);
                c.y += c.s;
                if (c.y > canvas.height + 12) c.y = -8;
            });
        });
    })();

    // Dedicated Canvas Scene 05: Fluid Environmental Sine Waves
    (() => {
        const canvas = document.getElementById('canvasWater');
        if (!canvas || reduceMotion) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let phase = 0;
        function resize() {
            canvas.width = canvas.offsetWidth || 320;
            canvas.height = canvas.offsetHeight || 148;
        }
        resize();
        window.addEventListener('resize', resize);

        fxLoops.push(() => {
            const w = canvas.width;
            const h = canvas.height;
            ctx.clearRect(0, 0, w, h);
            phase += 0.045;

            [
                { amp: 10, freq: 0.025, offset: 0, color: 'rgba(34, 211, 238, 0.45)', base: h * 0.62 },
                { amp: 14, freq: 0.018, offset: 1.6, color: 'rgba(37, 99, 235, 0.4)', base: h * 0.72 }
            ].forEach(wave => {
                ctx.beginPath();
                ctx.moveTo(0, h);
                for (let x = 0; x <= w; x += 8) {
                    const y = wave.base + Math.sin(x * wave.freq + phase + wave.offset) * wave.amp;
                    ctx.lineTo(x, y);
                }
                ctx.lineTo(w, h);
                ctx.closePath();
                ctx.fillStyle = wave.color;
                ctx.fill();
            });
        });
    })();

    // Desktop 3D tilt + pointer lighting (only active once Interaction Agent completes card)
    projectCards.forEach(card => {
        if (!isTouchDevice && !reduceMotion) {
            card.addEventListener('pointermove', (e) => {
                if (!card.classList.contains('is-built-actions')) return;
                const r = card.getBoundingClientRect();
                const px = e.clientX - r.left;
                const py = e.clientY - r.top;
                card.style.setProperty('--px', `${px}px`);
                card.style.setProperty('--py', `${py}px`);
                const rx = (0.5 - py / r.height) * 4;
                const ry = (px / r.width - 0.5) * 4;
                card.style.transform = `perspective(950px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-3px)`;
            });
            card.addEventListener('pointerleave', () => {
                card.style.transform = '';
            });
        }
    });

    function tickProjectFX() {
        if (projectsVisible && !reduceMotion) {
            fxLoops.forEach(fn => fn());
            requestAnimationFrame(tickProjectFX);
        }
    }

    let projectTimers = [];
    let projectsBuiltOnce = false;

    function runProjectsBuild() {
        projectTimers.forEach(t => clearTimeout(t));
        projectTimers = [];

        if (reduceMotion) {
            projectCards.forEach(c => c.classList.add('is-built-structure', 'is-built-content', 'is-built-visual', 'is-built-actions', 'is-built'));
            if (projectsStatus) projectsStatus.textContent = 'MULTI-AGENT // 07 SYSTEMS DEPLOYED';
            if (projectsCount) projectsCount.textContent = '7 / 7';
            Object.keys(rosterPills).forEach(r => setAgentState(r, 'DONE', false));
            return;
        }

        projectCards.forEach(c => {
            c.classList.remove('is-built-structure', 'is-built-content', 'is-built-visual', 'is-built-actions', 'is-built');
            c.classList.add('is-unbuilt');
        });
        if (projectsCount) projectsCount.textContent = '0 / 7';
        if (projectsStatus) projectsStatus.textContent = 'MULTI-AGENT WORKSPACE // CONSTRUCTING...';

        const cardStep = isTouchDevice ? 320 : 640;

        projectCards.forEach((card, idx) => {
            const base = idx * cardStep;
            const stage = card.querySelector('.project-fx-stage');
            const body = card.querySelector('.project-body');
            const actions = card.querySelector('.project-actions');

            // STEP A: Structure Agent constructs frame & corners
            projectTimers.push(setTimeout(() => {
                card.classList.remove('is-unbuilt');
                card.classList.add('is-built-structure');
                moveRoleCursor(cStructure, card, 0.08, 0.08);
                setAgentState('structure', `CARD 0${idx + 1}`, true);
                if (projectsCode) projectsCode.innerHTML = `<code>${projectCodeLines[idx] || ''}</code>`;
                if (projectsCount) projectsCount.textContent = `${idx + 1} / ${projectCards.length}`;
            }, base));

            // STEP B: Content Agent places title, description & tech tags
            projectTimers.push(setTimeout(() => {
                card.classList.add('is-built-content');
                moveRoleCursor(cContent, body, 0.15, 0.22);
                setAgentState('content', `TEXT + TAGS`, true);
            }, base + Math.floor(cardStep * 0.22)));

            // STEP C: Visual Agent constructs unique graphical environment
            projectTimers.push(setTimeout(() => {
                card.classList.add('is-built-visual');
                moveRoleCursor(cVisual, stage, 0.68, 0.45);
                setAgentState('visual', `FX SCENE 0${idx + 1}`, true);
            }, base + Math.floor(cardStep * 0.44)));

            // STEP D: Interaction Agent wires buttons & hover effects
            projectTimers.push(setTimeout(() => {
                card.classList.add('is-built-actions', 'is-built');
                moveRoleCursor(cInteract, actions, 0.35, 0.3);
                setAgentState('interact', `WIRED`, true);

                if (idx === projectCards.length - 1) {
                    setTimeout(() => {
                        [cStructure, cContent, cVisual, cInteract].forEach(c => c?.classList.remove('is-active'));
                        Object.keys(rosterPills).forEach(r => setAgentState(r, 'COMPLETE', false));
                        if (projectsStatus) projectsStatus.textContent = 'MULTI-AGENT // ALL 07 PROJECTS BUILT';
                    }, 380);
                }
            }, base + Math.floor(cardStep * 0.68)));
        });
    }

    replayProjectsBtn?.addEventListener('click', runProjectsBuild);

    if (projectsStage && 'IntersectionObserver' in window) {
        const projIO = new IntersectionObserver((entries) => {
            const entry = entries[0];
            projectsVisible = entry.isIntersecting;
            if (projectsVisible) {
                requestAnimationFrame(tickProjectFX);
                if (!projectsBuiltOnce) {
                    projectsBuiltOnce = true;
                    runProjectsBuild();
                }
            }
        }, { threshold: 0.08 });
        projIO.observe(projectsStage);
    } else {
        projectsVisible = true;
        runProjectsBuild();
    }

    /* ----------------------------------------------------------------------
       STAGE 3: LET'S CONNECT SECTION (AGENTIC CONNECTION WORKSPACE)
       ---------------------------------------------------------------------- */
    const contactStage = document.getElementById('contactStage');
    const contactCursor = document.getElementById('contactAgentCursor');
    const contactStatus = document.getElementById('contactBuildStatus');
    const infoPanel = document.getElementById('contactInfoPanel');
    const resumePanel = document.getElementById('contactResumePanel');
    const emailNode = document.getElementById('contactEmailNode');
    const linkedinNode = document.getElementById('contactLinkedInNode');
    const githubNode = document.getElementById('contactGitHubNode');
    const resumeBtn = document.getElementById('contactResumeBtn');
    const contactCanvas = document.getElementById('contactNodesCanvas');

    let contactBuiltOnce = false;
    let contactVisible = false;

    function drawContactLines() {
        if (!contactCanvas || !contactVisible || reduceMotion) return;
        const ctx = contactCanvas.getContext('2d');
        if (!ctx) return;

        const w = contactCanvas.width = contactCanvas.offsetWidth;
        const h = contactCanvas.height = contactCanvas.offsetHeight;
        ctx.clearRect(0, 0, w, h);

        if (infoPanel && resumePanel && window.innerWidth > 900) {
            const cRect = contactCanvas.getBoundingClientRect();
            const a = infoPanel.getBoundingClientRect();
            const b = resumePanel.getBoundingClientRect();
            const x1 = a.right - cRect.left;
            const y1 = a.top - cRect.top + a.height * 0.5;
            const x2 = b.left - cRect.left;
            const y2 = b.top - cRect.top + b.height * 0.5;

            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([6, 6]);
            ctx.stroke();
            ctx.setLineDash([]);
        }
    }

    function runContactBuild() {
        if (reduceMotion) {
            if (contactStatus) contactStatus.textContent = 'LINK_INTERFACE // ONLINE';
            return;
        }

        const seq = [
            { el: infoPanel, label: 'LINK_INTERFACE // BUILDING CHANNELS...', delay: 80 },
            { el: emailNode, label: 'LINK_INTERFACE // MOUNTING EMAIL...', delay: 320 },
            { el: linkedinNode, label: 'LINK_INTERFACE // LINKING LINKEDIN...', delay: 560 },
            { el: githubNode, label: 'LINK_INTERFACE // LINKING GITHUB...', delay: 800 },
            { el: resumePanel, label: 'LINK_INTERFACE // BUILDING RESUME MODULE...', delay: 1050 },
            { el: resumeBtn, label: 'LINK_INTERFACE // CONNECTION ONLINE', delay: 1300 }
        ];

        [infoPanel, resumePanel, emailNode, linkedinNode, githubNode, resumeBtn].forEach(el => {
            el?.classList.remove('is-built');
            el?.classList.add('is-pending');
        });

        seq.forEach((step, idx) => {
            setTimeout(() => {
                step.el?.classList.remove('is-pending');
                step.el?.classList.add('is-built');
                if (contactStatus) contactStatus.textContent = step.label;
                moveAgentCursor(contactCursor, contactStage, step.el);
                if (idx === seq.length - 1) {
                    setTimeout(() => contactCursor?.classList.remove('is-active'), 450);
                }
            }, step.delay);
        });
    }

    if (contactStage && 'IntersectionObserver' in window) {
        const contactIO = new IntersectionObserver((entries) => {
            contactVisible = entries[0].isIntersecting;
            if (contactVisible) {
                drawContactLines();
                if (!contactBuiltOnce) {
                    contactBuiltOnce = true;
                    runContactBuild();
                }
            }
        }, { threshold: 0.15 });
        contactIO.observe(contactStage);
        window.addEventListener('resize', drawContactLines);
    }
})();

/* ==========================================================================
   TYPING EFFECT, NAVIGATION, VIDEO TOGGLES & GSAP SCROLL REVEALS
   ========================================================================== */
(() => {
    const el = document.getElementById('typing');
    if (!el) return;
    const roles = [
        'Technology & Management Professional',
        'Operations & Technology',
        'AI Governance Enthusiast',
        'Business & Product Operations',
        'Technology Strategy & Innovation'
    ];
    if (reduceMotion) {
        el.textContent = roles[0];
        return;
    }
    let r = 0, c = roles[0].length, del = true;
    function tick() {
        const word = roles[r];
        el.textContent = del ? word.slice(0, c--) : word.slice(0, c++);
        let d = del ? 38 : 72;
        if (!del && c === word.length + 1) { d = 1600; del = true; }
        else if (del && c < 0) { del = false; c = 0; r = (r + 1) % roles.length; d = 300; }
        setTimeout(tick, d);
    }
    setTimeout(tick, 1800);
})();

// Mobile Nav & Scroll Progress
const mobileToggle = document.getElementById('mobileMenuToggle');
const mobileClose = document.getElementById('mobileCloseBtn');
const mobileNav = document.getElementById('mobileNav');
const mobileOverlay = document.getElementById('mobileOverlay');

function closeMobileMenu() {
    mobileToggle?.classList.remove('active');
    mobileToggle?.setAttribute('aria-expanded', 'false');
    mobileNav?.classList.remove('active');
    mobileOverlay?.classList.remove('active');
    document.body.style.overflow = '';
}

mobileToggle?.addEventListener('click', () => {
    const open = mobileNav?.classList.toggle('active');
    mobileToggle.classList.toggle('active', open);
    mobileToggle.setAttribute('aria-expanded', String(Boolean(open)));
    mobileOverlay?.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
});
mobileClose?.addEventListener('click', closeMobileMenu);
mobileOverlay?.addEventListener('click', closeMobileMenu);
document.querySelectorAll('.mobile-link').forEach(l => l.addEventListener('click', closeMobileMenu));

// Smooth Navigation + Selective Hyperspace on Desktop Nav
document.querySelectorAll('.hud-desktop-nav .hud-link, .mobile-link').forEach(link => {
    link.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (!href || !href.startsWith('#')) return;
        e.preventDefault();
        closeMobileMenu();
        const label = this.getAttribute('data-warp');
        if (label && !isTouchDevice) {
            triggerHyperspaceJump(href, label);
        } else {
            const target = document.querySelector(href);
            const nav = document.getElementById('mainNav');
            if (target) {
                window.scrollTo({
                    top: target.getBoundingClientRect().top + window.scrollY - (nav ? nav.offsetHeight : 0),
                    behavior: reduceMotion ? 'auto' : 'smooth'
                });
            }
        }
    });
});

// Scroll progress & timeline beam
const scrollProg = document.getElementById('scrollProgress');
const scrollTopBtn = document.getElementById('scrollToTop');
const expSection = document.getElementById('experience');
const timelineBeam = document.getElementById('timelineBeam');

window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollProg && max > 0) scrollProg.style.transform = `scaleX(${Math.min(1, y / max)})`;
    scrollTopBtn?.classList.toggle('visible', y > 400);
    if (expSection && timelineBeam) {
        const rect = expSection.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (window.innerHeight * 0.65 - rect.top) / (rect.height * 0.8)));
        timelineBeam.style.height = `${p * 100}%`;
    }
}, { passive: true });

scrollTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

// Active nav indicator
const navLinks = document.querySelectorAll('.hud-desktop-nav .hud-link, .mobile-link');
if ('IntersectionObserver' in window) {
    const secIO = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
        });
    }, { rootMargin: '-35% 0px -55% 0px' });
    document.querySelectorAll('main > section[id]').forEach(s => secIO.observe(s));
}

// GSAP ScrollTrigger Reveals
window.addEventListener('load', () => {
    if (reduceMotion || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.reveal-hud, .reveal-card, .reveal-timeline').forEach(el => {
        gsap.from(el, {
            y: 30,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
    });
});

/* ==========================================================================
   PROJECT CASE STUDIES & CERTIFICATE VIEWER MODALS
   ========================================================================== */
const projects = {
    malware: {
        title: 'Android Malware Detection Using Static & Dynamic Analysis',
        overview: 'A research-based Android malware detection system that combines Machine Learning and Deep Learning techniques to identify malicious Android applications using both static and dynamic analysis.',
        problem: 'Traditional signature-based malware detection struggles to identify newly emerging malware variants, making Android devices vulnerable to modern threats.',
        solution: 'Designed a hybrid malware detection pipeline that extracts application features, preprocesses the dataset, trains multiple machine learning models, and compares their performance for effective malware classification.',
        features: ['Static & Dynamic Analysis', 'Feature Extraction', 'Machine Learning Models', '1D-CNN Deep Learning Model', 'Research Publication (ICICST 2026, NIT Jalandhar)'],
        technologies: ['Python', 'Scikit-learn', 'TensorFlow', 'Pandas', 'NumPy', '1D-CNN'],
        workflow: ['Dataset Collection', 'Feature Extraction', 'Data Preprocessing', 'Model Training', 'Prediction & Classification'],
        outcome: 'Successfully developed an Android malware detection system demonstrating how Machine Learning and Deep Learning techniques can improve malware identification.',
        learnings: ['Cyber Security', 'Machine Learning', 'Deep Learning', 'Feature Engineering', 'Research Methodology'],
        github: 'https://github.com/Hemachandra-P/Android-malware-Detection-using-Static-and-Dynamic-Analysis',
        demo: 'https://android-malware-detection-using-static-ruxt.onrender.com/'
    },
    orvenChatbot: {
        title: 'ORVEN AI Chatbot',
        overview: 'A full-stack AI workspace built for intelligent conversations, research, coding, image generation, web exploration, memory, and everyday productivity.',
        problem: 'AI tools are often fragmented across separate interfaces for chat, research, coding, image generation, and productivity. ORVEN brings these workflows together in one interactive workspace.',
        solution: 'Developed a modern Next.js AI workspace powered by Cloudflare Workers AI, with tool-based workflows, web research, image generation, memory, usage tracking, voice input, and an interactive 3D robot experience.',
        features: ['General AI Conversations', 'Web Search & Page Browsing', 'AI Image Generation', 'Image Understanding', 'Code Generation & Review', 'AI Memory', 'Voice Input', 'Interactive 3D Robot'],
        technologies: ['Next.js', 'React', 'TypeScript', 'Cloudflare Workers AI', 'Cloudflare KV', 'Three.js', 'OpenNext'],
        workflow: ['User Prompt', 'Intent & Tool Selection', 'AI Model Processing', 'Tool Execution', 'Response Generation', 'Memory & Usage Tracking'],
        outcome: 'Successfully built and deployed ORVEN AI as a full-stack AI workspace on Cloudflare Workers, integrating AI inference, tools, memory, usage limits, and an interactive user experience.',
        learnings: ['Full-Stack AI Development', 'AI Agent Workflows', 'Cloudflare Workers AI', 'Next.js API Architecture', 'Three.js Interaction', 'Cloud Deployment'],
        github: 'https://github.com/Hemachandra-P/ORVEN-AI-CHATBOT',
        demo: 'https://orven-ai.hemachandrajoy176.workers.dev'
    },
    fakeNews: {
        title: 'Fake News Detection Using Machine Learning',
        overview: 'A machine learning-based fake news detection system designed to classify news articles as genuine or fake by analyzing textual content through Natural Language Processing (NLP) techniques.',
        problem: 'The rapid spread of misinformation across digital platforms makes it difficult for users to distinguish credible news from fake content, leading to misinformation and public confusion.',
        solution: 'Developed an end-to-end text classification pipeline involving data preprocessing, TF-IDF vectorization, model training, and comparative evaluation of multiple machine learning algorithms to identify fake news articles.',
        features: ['Text Preprocessing', 'TF-IDF Feature Extraction', 'Multiple ML Model Comparison', 'Real-time News Classification', 'NLP-based Text Analysis'],
        technologies: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'NLTK', 'TF-IDF Vectorizer', 'XGBoost'],
        workflow: ['Dataset Collection', 'Text Cleaning & Preprocessing', 'TF-IDF Vectorization', 'Model Training', 'Prediction & Classification'],
        outcome: 'Successfully developed a fake news detection system capable of analyzing textual information and distinguishing between genuine and fake news articles using multiple machine learning models.',
        learnings: ['Natural Language Processing', 'Text Feature Engineering', 'Machine Learning Model Comparison', 'Model Evaluation', 'Data Preprocessing'],
        github: 'https://github.com/Hemachandra-P/Fake-news-detection'
    },
    waterQuality: {
        title: 'AI-Powered Ganga Water Quality Assessment System',
        overview: 'An academic research project focused on developing an AI-powered system for assessing Ganga River water quality using historical environmental datasets.',
        problem: 'Traditional water quality assessment relies on laboratory testing and manual analysis, making continuous environmental monitoring time-consuming and resource-intensive.',
        solution: 'Designed and developed a machine learning pipeline that preprocesses environmental datasets, performs feature engineering, trains predictive models, and generates water quality assessments.',
        features: ['Academic Research Project', 'Ganga River Water Quality Assessment', 'Machine Learning Prediction', 'Environmental Data Analysis', 'Feature Engineering', 'Predictive Analytics'],
        technologies: ['Python', 'Scikit-learn', 'Pandas', 'NumPy', 'Matplotlib', 'Jupyter Notebook'],
        workflow: ['Historical Dataset Collection', 'Data Preprocessing', 'Exploratory Data Analysis', 'Feature Engineering', 'Model Training', 'Model Evaluation', 'Water Quality Prediction'],
        outcome: 'Successfully developed a machine learning-based environmental assessment system capable of analyzing historical Ganga River water quality data and generating predictive insights.',
        learnings: ['Environmental AI', 'Machine Learning', 'Predictive Analytics', 'Feature Engineering', 'Environmental Data Science', 'Research Methodology'],
        github: 'https://github.com/Hemachandra-P/Water_qualty_Prediction',
        demo: 'https://water-probability-prediction-system-mft5.onrender.com/'
    },
    healthDiagnosis: {
        title: 'Web-Based Health Diagnosis System',
        overview: 'An academic research project exploring Convolutional Neural Networks (CNN) and ontology-based knowledge for preliminary disease diagnosis.',
        problem: 'Early disease diagnosis is critical for effective treatment, but timely medical assessment is not always accessible.',
        solution: 'Designed and developed a CNN-based healthcare diagnosis system integrated into a web application providing preliminary diagnostic predictions.',
        features: ['Academic Research Project', 'CNN-Based Disease Prediction', 'Machine Learning Classification', 'Healthcare Decision Support', 'Interactive Web Application', 'Responsive User Interface'],
        technologies: ['Java', 'MySQL', 'CNN', 'Ontology', 'Python', 'TensorFlow', 'Keras'],
        workflow: ['Medical Dataset Collection', 'Data Preprocessing', 'Feature Engineering', 'CNN Model Training', 'Model Evaluation', 'Disease Prediction', 'Web Application Integration'],
        outcome: 'Successfully demonstrated how CNN and Machine Learning techniques can support preliminary healthcare diagnosis through an integrated web application.',
        learnings: ['Deep Learning', 'Convolutional Neural Networks', 'Healthcare AI', 'Machine Learning', 'Model Training & Evaluation', 'Research Methodology'],
        github: 'https://github.com/Hemachandra-P/Web-based-Health-Diagnosis-System',
        demo: 'https://web-based-health-diagnosis-system-rohan.onrender.com/'
    },
    photography: {
        title: 'Photography Portfolio Website',
        overview: 'Designed and deployed a photography portfolio featuring 170+ photographs, curated collections, cloud-based image storage, and an admin dashboard for gallery management.',
        problem: 'Traditional photo galleries often lack responsiveness, organization, and an engaging user experience for showcasing photography collections.',
        solution: 'Designed and developed a responsive portfolio website featuring categorized galleries, dynamic image management, cloud storage, and an optimized viewing experience.',
        features: ['Responsive Gallery (170+ Photographs)', 'Category Filtering', 'Lightbox Image Viewer', 'Admin Dashboard', 'Cloud-Based Image Storage'],
        technologies: ['Flask', 'Python', 'Supabase', 'PostgreSQL', 'HTML', 'CSS', 'JavaScript', 'Vercel'],
        workflow: ['Photo Upload', 'Category Management', 'Gallery Rendering', 'User Interaction', 'Responsive Display'],
        outcome: 'Successfully built a fully functional photography portfolio providing an engaging browsing experience while efficiently managing photographic collections.',
        learnings: ['Full-Stack Web Development', 'Responsive Design', 'Frontend Optimization', 'Media Management', 'UI/UX Design'],
        github: 'https://github.com/Hemachandra-P/photography-website_joy',
        demo: 'https://photography-website-joy.vercel.app/'
    },
    geniAIQA: {
        title: 'ORVEN – Enterprise AI Validation Platform',
        overview: 'An enterprise AI Quality Assurance platform designed to streamline AI governance, model evaluation, Retrieval-Augmented Generation (RAG), and intelligent document interactions.',
        problem: 'Organizations require a centralized platform to govern AI systems, evaluate model performance, manage AI assets, and securely interact with enterprise knowledge.',
        solution: 'Developed a full-stack AI QA platform integrating AI governance, document-based RAG, semantic search, AI model evaluation, analytics dashboards, and secure authentication.',
        features: ['AI Governance Dashboard', 'AI Asset Management', 'Document Upload & Knowledge Base', 'RAG-Powered AI Chat', 'AI Model Evaluation', 'Analytics Dashboard', 'JWT Authentication', 'Semantic Search with pgvector', 'RESTful API Integration'],
        technologies: ['React', 'Tailwind CSS', 'FastAPI', 'Python', 'PostgreSQL', 'pgvector', 'Vite', 'LLMs', 'RAG'],
        workflow: ['User Authentication', 'Document Upload', 'Embedding Generation', 'Vector Storage (pgvector)', 'Semantic Retrieval', 'AI Response Generation', 'Model Evaluation', 'Analytics & Governance'],
        outcome: 'Successfully built and deployed an enterprise AI Quality Assurance platform combining AI governance, RAG, model evaluation, and analytics.',
        learnings: ['Enterprise AI Architecture', 'RAG', 'Vector Databases (pgvector)', 'FastAPI Backend Development', 'React & Tailwind CSS', 'JWT Authentication', 'Cloud Deployment', 'AI Governance & Evaluation'],
        github: 'https://github.com/Hemachandra-P/ORVEN-platform',
        demo: 'https://orven-platform.vercel.app/'
    }
};

function openProject(key) {
    const p = projects[key];
    if (!p) return;
    const demoBtn = p.demo ? `<a class="project-link secondary" href="${p.demo}" target="_blank" rel="noopener noreferrer"><i class="fas fa-up-right-from-square"></i> Live Demo</a>` : '';
    document.getElementById('modalContent').innerHTML = `
        <h2 id="modalProjectTitle">${p.title}</h2>
        <div class="modal-section"><h3>Overview</h3><p>${p.overview}</p></div>
        <div class="modal-section"><h3>Problem Statement</h3><p>${p.problem}</p></div>
        <div class="modal-section"><h3>Solution</h3><p>${p.solution}</p></div>
        <div class="modal-section"><h3>Key Features</h3><ul>${p.features.map(f => `<li>${f}</li>`).join('')}</ul></div>
        <div class="modal-section"><h3>Technologies Used</h3><p>${p.technologies.join(' &bull; ')}</p></div>
        <div class="modal-section"><h3>Workflow</h3><ul>${p.workflow.map(w => `<li>${w}</li>`).join('')}</ul></div>
        <div class="modal-section"><h3>Project Outcome</h3><p>${p.outcome}</p></div>
        <div class="modal-section"><h3>Key Learnings</h3><ul>${p.learnings.map(l => `<li>${l}</li>`).join('')}</ul></div>
        <div class="modal-actions">
            <a class="project-link" href="${p.github}" target="_blank" rel="noopener noreferrer"><i class="fab fa-github"></i> GitHub Repository</a>
            ${demoBtn}
        </div>
    `;
    document.getElementById('projectModal')?.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeProject() {
    document.getElementById('projectModal')?.classList.remove('active');
    document.body.style.overflow = '';
}

function openCertificate(file, title) {
    const viewer = document.getElementById('certificateViewer');
    const titleEl = document.getElementById('certificateTitle');
    if (!viewer || !titleEl) return;

    titleEl.textContent = title;
    viewer.innerHTML = '';

    if (file.toLowerCase().endsWith('.pdf')) {
        const bar = document.createElement('div');
        bar.className = 'modal-actions';
        bar.style.marginBottom = '14px';
        bar.innerHTML = `
            <a class="project-link" href="${file}" target="_blank" rel="noopener noreferrer"><i class="fas fa-up-right-from-square"></i> Open PDF in New Tab</a>
            <a class="project-link secondary" href="${file}" download><i class="fas fa-download"></i> Download Certificate</a>
        `;
        viewer.appendChild(bar);

        const iframe = document.createElement('iframe');
        iframe.src = `${file}#view=FitH`;
        iframe.title = title;
        iframe.style.width = '100%';
        iframe.style.height = '65vh';
        iframe.style.border = 'none';
        iframe.style.background = '#ffffff';
        viewer.appendChild(iframe);
    } else {
        const img = document.createElement('img');
        img.src = file;
        img.alt = title;
        img.style.maxWidth = '100%';
        img.style.maxHeight = '72vh';
        img.style.margin = '0 auto';
        viewer.appendChild(img);
    }

    document.getElementById('certificateModal')?.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCertificate() {
    document.getElementById('certificateModal')?.classList.remove('active');
    const viewer = document.getElementById('certificateViewer');
    if (viewer) viewer.innerHTML = '';
    document.body.style.overflow = '';
}

document.getElementById('projectModal')?.addEventListener('click', (e) => { if (e.target.id === 'projectModal') closeProject(); });
document.getElementById('certificateModal')?.addEventListener('click', (e) => { if (e.target.id === 'certificateModal') closeCertificate(); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeProject();
        closeCertificate();
        closeMobileMenu();
    }
});
