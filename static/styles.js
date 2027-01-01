
tailwind.config = {
    theme: {
    extend: {
        fontFamily: {
        display: ['"Inter"', '"Space Grotesk"', 'sans-serif'],
        sans: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
        },
        colors: {
        obsidian: '#0c0c0b',
        obsidianSoft: '#141412',
        gold: '#c8a96e',
        goldMid: '#a6894b',
        goldMuted: '#8c7344',
        },
    },
    },
};


/* =====================================================================
    1. LIGHTWEIGHT GPU-COMPOSITED 3D PARALLAX TILT (GLASS + FOREGROUND)
    ===================================================================== */
(function initParallax() {
    const glassLayer = document.getElementById('fractalTiltLayer');
    const contentLayer = document.getElementById('contentParallax');

    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let rafId = null;

    function update() {
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;

    // Background fractal glass tilts gently in 3D space
    const gRx = (-currentY * 4.5).toFixed(2);
    const gRy = (currentX * 5.5).toFixed(2);
    const gTx = (currentX * -14).toFixed(2);
    const gTy = (currentY * -10).toFixed(2);
    glassLayer.style.transform = `translate3d(${gTx}px, ${gTy}px, 0) rotateX(${gRx}deg) rotateY(${gRy}deg) scale(1.06)`;

    // Foreground panel gets a subtle counter-depth shift for crisp legibility
    const cTx = (currentX * 5).toFixed(2);
    const cTy = (currentY * 3.5).toFixed(2);
    contentLayer.style.transform = `translate3d(${cTx}px, ${cTy}px, 0)`;

    // Stop rAF loop once settled to keep idle CPU usage near zero
    if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = requestAnimationFrame(update);
    } else {
        rafId = null;
    }
    }

    function onMove(e) {
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    targetX = (cx / window.innerWidth) * 2 - 1;
    targetY = (cy / window.innerHeight) * 2 - 1;
    if (!rafId) rafId = requestAnimationFrame(update);
    }

    function onLeave() {
    targetX = 0;
    targetY = 0;
    if (!rafId) rafId = requestAnimationFrame(update);
    }

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
})();


/* =====================================================================
    2. INDIVIDUAL PRODUCT MATTE GOLD / CHARCOAL PARTICLE EXPLODE EFFECT
    ===================================================================== */
(function initProductExplode() {
    const items = document.querySelectorAll('.product-item');

    items.forEach((item) => {
    const canvas = item.querySelector('.product-explode-canvas');
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let particles = [];
    let animating = false;

    function resize() {
        const rect = canvas.getBoundingClientRect();
        width = rect.width;
        height = rect.height;
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawnBurst() {
        resize();
        const cx = width * 0.5;
        const cy = height * 0.5;
        const count = 26;
        for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 3.4;
        const onEdgeX = (Math.random() - 0.5) * (width * 0.68);
        const onEdgeY = (Math.random() - 0.5) * (height * 0.42);
        particles.push({
            x: cx + onEdgeX,
            y: cy + onEdgeY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: 1.5 + Math.random() * 3.2,
            alpha: 0.72 + Math.random() * 0.28,
            decay: 0.02 + Math.random() * 0.022,
            gold: Math.random() > 0.35,
        });
        }
        if (!animating) {
        animating = true;
        requestAnimationFrame(tick);
        }
    }

    function tick() {
        ctx.clearRect(0, 0, width, height);
        for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
            particles.splice(i, 1);
            continue;
        }
        ctx.fillStyle = p.gold
            ? `rgba(200, 169, 110, ${p.alpha})`
            : `rgba(140, 115, 68, ${p.alpha * 0.72})`;
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        }
        if (particles.length > 0) {
        requestAnimationFrame(tick);
        } else {
        animating = false;
        }
    }

    item.addEventListener('mouseenter', spawnBurst);
    window.addEventListener('resize', resize);
    });
})();


/* =====================================================================
    3. NEURAL SPIDER-WEB & FROSTED GOLD SHATTER FOR BUY ME A COFFEE BUTTON
    ===================================================================== */
(function initCoffeeWeb() {
    const btn = document.getElementById('coffeeBtn');
    const canvas = document.getElementById('coffeeWebCanvas');
    const ctx = canvas.getContext('2d');

    let width = 0, height = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let btnRectLocal = { x: 0, y: 0, w: 0, h: 0 };

    const pointer = { x: -999, y: -999, inside: false };
    let wasInside = false;
    let tendrils = [];
    let shards = [];
    let frostFlash = 0;

    function resize() {
    const cRect = canvas.getBoundingClientRect();
    width = cRect.width;
    height = cRect.height;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bRect = btn.getBoundingClientRect();
    btnRectLocal = {
        x: bRect.left - cRect.left,
        y: bRect.top - cRect.top,
        w: bRect.width,
        h: bRect.height,
    };
    }

    function createTendrils() {
    tendrils = [];
    const count = 16;
    const { x, y, w, h } = btnRectLocal;
    for (let i = 0; i < count; i++) {
        const t = i / count;
        let ax, ay;
        if (t < 0.25) {
        ax = x + (t / 0.25) * w;
        ay = y;
        } else if (t < 0.5) {
        ax = x + w;
        ay = y + ((t - 0.25) / 0.25) * h;
        } else if (t < 0.75) {
        ax = x + w - ((t - 0.5) / 0.25) * w;
        ay = y + h;
        } else {
        ax = x;
        ay = y + h - ((t - 0.75) / 0.25) * h;
        }
        tendrils.push({
        ax, ay,
        phase: Math.random() * Math.PI * 2,
        amp: 5 + Math.random() * 12,
        reach: 0,
        });
    }
    }

    function triggerShatter(lastX, lastY) {
    frostFlash = 1.0;
    shards = [];
    tendrils.forEach((td) => {
        const ex = td.ax + (lastX - td.ax) * td.reach;
        const ey = td.ay + (lastY - td.ay) * td.reach;
        for (let s = 1; s <= 4; s++) {
        const frac = s / 4;
        const px = td.ax + (ex - td.ax) * frac;
        const py = td.ay + (ey - td.ay) * frac;
        const angle = Math.random() * Math.PI * 2;
        const spd = 0.6 + Math.random() * 2.0;
        shards.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * spd,
            vy: Math.sin(angle) * spd + 0.25,
            size: 2 + Math.random() * 4.5,
            rot: Math.random() * Math.PI,
            vrot: (Math.random() - 0.5) * 0.14,
            alpha: 0.95,
            brightGold: Math.random() > 0.4,
        });
        }
    });
    tendrils = [];
    }

    function onMove(e) {
    const cRect = canvas.getBoundingClientRect();
    const cx = e.touches ? e.touches[0].clientX : e.clientX;
    const cy = e.touches ? e.touches[0].clientY : e.clientY;
    const px = cx - cRect.left;
    const py = cy - cRect.top;

    const isIn = px >= 0 && px <= width && py >= 0 && py <= height;
    if (isIn) {
        pointer.x = px;
        pointer.y = py;
        if (!wasInside) createTendrils();
        pointer.inside = true;
        wasInside = true;
    } else if (wasInside) {
        triggerShatter(pointer.x, pointer.y);
        pointer.inside = false;
        wasInside = false;
    }
    }

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('resize', resize);
    resize();

    function renderWeb() {
    ctx.clearRect(0, 0, width, height);

    if (pointer.inside && tendrils.length) {
        const tNow = performance.now() * 0.003;
        tendrils.forEach((td) => {
        td.reach += (1 - td.reach) * 0.14;
        const dist = Math.hypot(pointer.x - td.ax, pointer.y - td.ay);
        if (dist > 175) return;

        const alpha = Math.max(0.14, 1 - dist / 185);
        const ex = td.ax + (pointer.x - td.ax) * td.reach;
        const ey = td.ay + (pointer.y - td.ay) * td.reach;

        const midX = (td.ax + ex) * 0.5 + Math.sin(tNow * 1.8 + td.phase) * td.amp * 0.42;
        const midY = (td.ay + ey) * 0.5 + Math.cos(tNow * 1.5 + td.phase) * td.amp * 0.42;

        ctx.beginPath();
        ctx.moveTo(td.ax, td.ay);
        ctx.quadraticCurveTo(midX, midY, ex, ey);
        ctx.strokeStyle = `rgba(200, 169, 110, ${alpha * 0.72})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();

        ctx.fillStyle = `rgba(200, 169, 110, ${alpha})`;
        ctx.beginPath();
        ctx.arc(td.ax, td.ay, 1.5, 0, Math.PI * 2);
        ctx.fill();
        });

        // Subtle antique gold capture reticle
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 3.8, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(200, 169, 110, 0.78)';
        ctx.lineWidth = 1;
        ctx.stroke();
    }

    // Frosted matte gold crack outline flash
    if (frostFlash > 0.01) {
        ctx.strokeStyle = `rgba(200, 169, 110, ${frostFlash * 0.85})`;
        ctx.lineWidth = 2.6 * frostFlash;
        ctx.strokeRect(btnRectLocal.x - 4, btnRectLocal.y - 4, btnRectLocal.w + 8, btnRectLocal.h + 8);
        frostFlash *= 0.88;
    }

    // Shattered matte gold/ash shards
    for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy *= 0.96;
        s.rot += s.vrot;
        s.alpha -= 0.024;
        if (s.alpha <= 0) {
        shards.splice(i, 1);
        continue;
        }
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rot);
        ctx.fillStyle = s.brightGold
        ? `rgba(200, 169, 110, ${s.alpha * 0.88})`
        : `rgba(140, 115, 68, ${s.alpha * 0.75})`;
        ctx.strokeStyle = `rgba(200, 169, 110, ${s.alpha * 0.45})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(0, -s.size);
        ctx.lineTo(s.size * 0.65, 0);
        ctx.lineTo(0, s.size);
        ctx.lineTo(-s.size * 0.65, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }

    requestAnimationFrame(renderWeb);
    }

    renderWeb();
})();
