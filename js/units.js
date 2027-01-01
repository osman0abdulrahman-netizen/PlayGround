/* Lair Defense — dragons, invaders, eggs, projectiles, flames & particles */
(function (global) {
  'use strict';

  const A = global.Art;
  const { rr, ellipsePath, circle, hexA } = A;
  const OUTLINE = '#130b1c';
  const L = global.LAIR;

  function starPath(ctx, x, y, r, points, inner, rot) {
    const n = points || 4, inn = inner == null ? 0.45 : inner, off = rot || 0;
    ctx.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const rr2 = i % 2 === 0 ? r : r * inn;
      const a = off + (i * Math.PI) / n - Math.PI / 2;
      const px = x + Math.cos(a) * rr2, py = y + Math.sin(a) * rr2;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  /* =========================================================
     DRAGON TOWERS
     ========================================================= */

  function dragonBody(ctx, typeKey, level, time, recoil, phase, ghost) {
    const T = L.TOWER_TYPES[typeKey];
    const dark = T.dark, base = T.color, glow = T.glow, accent = T.accent;
    const lv = level - 1;
    const flap = Math.sin(time * 3.0 + phase) * 0.045 + recoil * 0.1;
    const wag = Math.sin(time * 2.1 + phase * 1.7) * 0.07;
    const hornColor = typeKey === 'fire' ? '#ffe6b0' : typeKey === 'ice' ? '#e9fbff' : '#efffd6';
    const wingScale = 1 + lv * 0.07;

    /* ---- tail ---- */
    ctx.save();
    ctx.lineCap = 'round';
    const tailEnd = { x: -0.37, y: 0.015 + wag };
    const tailCurve = () => {
      ctx.beginPath();
      ctx.moveTo(-0.15, 0.02);
      ctx.bezierCurveTo(-0.24, 0.09 + wag * 0.6, -0.31, 0.12 + wag, tailEnd.x, tailEnd.y);
    };
    tailCurve();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.155;
    ctx.stroke();
    tailCurve();
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.095;
    ctx.stroke();
    tailCurve();
    ctx.strokeStyle = base;
    ctx.lineWidth = 0.05;
    ctx.stroke();
    // tail spade
    ctx.save();
    ctx.translate(tailEnd.x, tailEnd.y);
    ctx.rotate(Math.atan2(-wag * 1.7, 0.24));
    ctx.beginPath();
    ctx.moveTo(0.02, 0);
    ctx.lineTo(-0.075, -0.085);
    ctx.lineTo(-0.05, 0);
    ctx.lineTo(-0.08, 0.085);
    ctx.closePath();
    ctx.fillStyle = base;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.038;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
    ctx.restore();

    /* ---- wings ---- */
    const wingY = (v) => v * wingScale + flap * (v / 0.44);
    for (const sign of [-1, 1]) {
      ctx.save();
      ctx.scale(1, sign);
      ctx.beginPath();
      ctx.moveTo(0.0, 0.055);
      ctx.bezierCurveTo(0.075, wingY(0.17), -0.04, wingY(0.37), -0.265, wingY(0.45));
      ctx.quadraticCurveTo(-0.225, wingY(0.345), -0.395, wingY(0.315));
      ctx.quadraticCurveTo(-0.27, wingY(0.255), -0.33, wingY(0.165));
      ctx.quadraticCurveTo(-0.205, wingY(0.15), -0.155, wingY(0.06));
      ctx.closePath();
      const wg = ctx.createLinearGradient(0.02, 0.06, -0.36, 0.42);
      wg.addColorStop(0, dark);
      wg.addColorStop(0.58, base);
      wg.addColorStop(1, glow);
      ctx.fillStyle = wg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.042;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // wing ribs
      ctx.strokeStyle = hexA(accent, 0.34);
      ctx.lineWidth = 0.018;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-0.03, 0.11);
      ctx.quadraticCurveTo(-0.1, 0.27, -0.265, 0.45 + flap * 0.6);
      ctx.moveTo(-0.08, 0.17);
      ctx.lineTo(-0.385, 0.315 + flap * 0.4);
      ctx.moveTo(-0.075, 0.17);
      ctx.lineTo(-0.325, 0.165 + flap * 0.3);
      ctx.stroke();
      // wing claw
      ctx.fillStyle = hornColor;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.022;
      ctx.beginPath();
      ctx.moveTo(-0.2, 0.36 + flap * 0.5);
      ctx.lineTo(-0.255, 0.45 + flap * 0.85);
      ctx.lineTo(-0.275, 0.38 + flap * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    /* ---- feet / claws ---- */
    for (const fx of [0.085, -0.13]) {
      for (const fy of [-0.19, 0.19]) {
        circle(ctx, fx, fy, 0.058);
        ctx.fillStyle = dark;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.03;
        ctx.stroke();
        for (const dx of [0.035, 0.05]) {
          circle(ctx, fx + dx, fy + Math.sign(fy) * 0.025, 0.014);
          ctx.fillStyle = hornColor;
          ctx.fill();
        }
      }
    }

    /* ---- body ---- */
    const bodyGrad = ctx.createRadialGradient(-0.09, -0.09, 0.02, -0.01, 0.0, 0.3);
    bodyGrad.addColorStop(0, accent);
    bodyGrad.addColorStop(0.3, base);
    bodyGrad.addColorStop(0.82, dark);
    bodyGrad.addColorStop(1, '#2a111b');
    ellipsePath(ctx, -0.015, 0, 0.245, 0.19, 0);
    ctx.fillStyle = bodyGrad;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.04;
    ctx.stroke();

    // dark belly seam
    ctx.strokeStyle = 'rgba(12,6,18,0.3)';
    ctx.lineWidth = 0.018;
    ctx.beginPath();
    ctx.ellipse(-0.06, 0.04, 0.13, 0.1, -0.2, 0.2, 2.3);
    ctx.stroke();

    // back scales down the spine
    for (let i = 0; i < 4; i++) {
      const sx = -0.18 + i * 0.075;
      ctx.beginPath();
      ctx.moveTo(sx - 0.032, 0);
      ctx.lineTo(sx, -0.035);
      ctx.lineTo(sx + 0.04, 0);
      ctx.lineTo(sx, 0.035);
      ctx.closePath();
      ctx.fillStyle = hexA(accent, 0.42 + i * 0.1);
      ctx.fill();
      ctx.strokeStyle = hexA(OUTLINE, 0.55);
      ctx.lineWidth = 0.015;
      ctx.stroke();
    }

    // side spines
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const sx = -0.13 + i * 0.09;
        ctx.beginPath();
        ctx.moveTo(sx - 0.04, sign * 0.155);
        ctx.lineTo(sx - 0.015, sign * (0.225 + lv * 0.015));
        ctx.lineTo(sx + 0.035, sign * 0.15);
        ctx.closePath();
        ctx.fillStyle = typeKey === 'fire' ? (i === 1 ? glow : base) : accent;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.022;
        ctx.stroke();
      }
    }

    // type-specific back ornaments
    if (typeKey === 'ice') {
      for (let i = 0; i < 3; i++) {
        const cx = -0.15 + i * 0.095;
        ctx.save();
        ctx.translate(cx, 0.055 * (i === 1 ? -1 : 1));
        ctx.rotate(0.7);
        ctx.beginPath();
        ctx.moveTo(0, -0.07); ctx.lineTo(0.04, 0); ctx.lineTo(0, 0.07); ctx.lineTo(-0.04, 0); ctx.closePath();
        ctx.fillStyle = '#e9fbff';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.02;
        ctx.stroke();
        ctx.restore();
      }
    } else if (typeKey === 'poison') {
      for (const [bx, by, br] of [[-0.13, 0.08, 0.042], [-0.07, -0.08, 0.036], [-0.18, -0.035, 0.032]]) {
        circle(ctx, bx, by, br * 1.55);
        ctx.fillStyle = 'rgba(210,255,110,0.2)';
        ctx.fill();
        circle(ctx, bx, by, br);
        ctx.fillStyle = accent;
        ctx.fill();
        ctx.strokeStyle = 'rgba(38,88,30,0.6)';
        ctx.lineWidth = 0.018;
        ctx.stroke();
        circle(ctx, bx - br * 0.3, by - br * 0.3, br * 0.3);
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.fill();
      }
    } else {
      // fire embers glowing between scales
      for (const [bx, by, br] of [[-0.13, 0.09, 0.024], [-0.05, -0.09, 0.02], [-0.18, -0.06, 0.02]]) {
        circle(ctx, bx, by, br);
        ctx.fillStyle = hexA(glow, 0.75);
        ctx.fill();
      }
    }

    /* ---- horns behind head ---- */
    for (const sign of [-1, 1]) {
      ctx.lineCap = 'round';
      const horn = () => {
        ctx.beginPath();
        ctx.moveTo(0.18, sign * 0.105);
        ctx.quadraticCurveTo(0.05, sign * 0.15, -0.055 - lv * 0.02, sign * 0.265);
      };
      horn();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.075;
      ctx.stroke();
      horn();
      ctx.strokeStyle = hornColor;
      ctx.lineWidth = 0.04;
      ctx.stroke();
      if (level >= 3) {
        ctx.beginPath();
        ctx.moveTo(0.16, sign * 0.13);
        ctx.quadraticCurveTo(0.17, sign * 0.23, 0.1, sign * 0.32);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.058;
        ctx.stroke();
        ctx.strokeStyle = hornColor;
        ctx.lineWidth = 0.028;
        ctx.stroke();
      }
    }

    /* ---- head ---- */
    const hx = -0.022 * recoil;
    ctx.save();
    ctx.translate(hx, 0);
    // neck
    ellipsePath(ctx, 0.115, 0, 0.135, 0.125, 0);
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.038;
    ctx.stroke();

    // head + snout silhouette
    ctx.beginPath();
    ctx.moveTo(0.085, -0.115);
    ctx.bezierCurveTo(0.14, -0.185, 0.27, -0.175, 0.335, -0.105);
    ctx.bezierCurveTo(0.385, -0.105, 0.465, -0.075, 0.482, -0.028);
    ctx.bezierCurveTo(0.5, -0.006, 0.5, 0.02, 0.482, 0.04);
    ctx.bezierCurveTo(0.455, 0.085, 0.385, 0.105, 0.335, 0.105);
    ctx.bezierCurveTo(0.27, 0.18, 0.14, 0.185, 0.085, 0.115);
    ctx.closePath();
    const hg = ctx.createLinearGradient(0.1, -0.17, 0.42, 0.17);
    hg.addColorStop(0, base);
    hg.addColorStop(0.5, lightOr(base, 0.12));
    hg.addColorStop(1, dark);
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.042;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // brow plates
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0.185, sign * 0.085);
      ctx.quadraticCurveTo(0.25, sign * 0.14, 0.325, sign * 0.105);
      ctx.strokeStyle = hexA(accent, 0.42);
      ctx.lineWidth = 0.026;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // nostrils
    for (const sign of [-1, 1]) {
      circle(ctx, 0.447, sign * 0.032, 0.015);
      ctx.fillStyle = 'rgba(20,8,24,0.65)';
      ctx.fill();
    }
    // mouth line
    ctx.beginPath();
    ctx.moveTo(0.49, 0.004);
    ctx.quadraticCurveTo(0.42, 0.02, 0.37, 0.01);
    ctx.strokeStyle = 'rgba(20,8,24,0.42)';
    ctx.lineWidth = 0.018;
    ctx.lineCap = 'round';
    ctx.stroke();

    // eyes
    for (const sign of [-1, 1]) {
      circle(ctx, 0.305, sign * 0.086, 0.05);
      ctx.fillStyle = hexA(glow, 0.45);
      ctx.fill();
      ellipsePath(ctx, 0.305, sign * 0.086, 0.03, 0.024, sign * 0.4);
      ctx.fillStyle = '#fff8dc';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.016;
      ctx.stroke();
      ellipsePath(ctx, 0.309, sign * 0.086, 0.011, 0.02, sign * 0.2);
      ctx.fillStyle = typeKey === 'ice' ? '#164a7e' : '#3a1010';
      ctx.fill();
    }

    // head crest
    ctx.beginPath();
    if (typeKey === 'fire') {
      // little flame-crest licking back from the forehead
      ctx.moveTo(0.2, 0);
      ctx.quadraticCurveTo(0.11, -0.075, 0.03, -0.015);
      ctx.quadraticCurveTo(0.115, 0.01, 0.1, 0.095);
      ctx.quadraticCurveTo(0.175, 0.035, 0.2, 0);
      ctx.closePath();
      ctx.fillStyle = '#ffd257';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.026;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0.16, 0);
      ctx.quadraticCurveTo(0.11, -0.03, 0.075, 0.005);
      ctx.quadraticCurveTo(0.11, 0.02, 0.125, 0.05);
      ctx.closePath();
      ctx.fillStyle = '#fff3b8';
      ctx.fill();
    } else if (typeKey === 'ice') {
      // crown of frost crystals
      for (const [cx, cy, s, r] of [[0.16, -0.04, 0.095, 0.4], [0.155, 0.045, 0.085, -0.5], [0.245, 0, 0.075, 0]]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(r);
        ctx.beginPath();
        ctx.moveTo(0, -s); ctx.lineTo(s * 0.48, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.48, 0); ctx.closePath();
        ctx.fillStyle = '#e9fbff';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.024;
        ctx.stroke();
        ctx.restore();
      }
    } else {
      // leafy venom frill
      for (const [cx, cy, s, r] of [[0.17, -0.06, 0.09, 2.0], [0.17, 0.06, 0.09, -2.0], [0.225, 0, 0.08, 3.14]]) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(r);
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(s * 0.85, -s * 0.15, 0, s);
        ctx.quadraticCurveTo(-s * 0.85, -s * 0.15, 0, -s);
        ctx.closePath();
        ctx.fillStyle = '#b9ff73';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.024;
        ctx.stroke();
        ctx.restore();
      }
    }

    // mouth charge glow after firing
    if (recoil > 0.08) {
      const rad = (0.1 + 0.11 * recoil);
      const mg = ctx.createRadialGradient(0.5, 0, 0.005, 0.5, 0, rad * 1.8);
      mg.addColorStop(0, hexA(glow, Math.min(0.95, recoil * 0.95)));
      mg.addColorStop(0.45, hexA(base, Math.min(0.6, recoil * 0.55)));
      mg.addColorStop(1, hexA(base, 0));
      ctx.fillStyle = mg;
      circle(ctx, 0.5, 0, rad * 1.8);
      ctx.fill();
    }
    ctx.restore();
  }

  function lightOr(hex, amt) {
    // Lighten a hex colour slightly, returning rgb()
    const n = parseInt(hex.replace('#', ''), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.round(r + (255 - r) * amt);
    g = Math.round(g + (255 - g) * amt);
    b = Math.round(b + (255 - b) * amt);
    return `rgb(${r},${g},${b})`;
  }

  function drawTower(ctx, o) {
    const T = L.TOWER_TYPES[o.type];
    const time = o.time || 0;
    const phase = o.phase || 0;
    const level = o.level || 1;
    const ghost = !!o.ghost;
    const scale = o.scale || 1;
    const r = 0.385 * (0.94 + level * 0.03);

    ctx.save();
    ctx.translate(o.x, o.y);
    if (ghost) ctx.globalAlpha = (o.alpha == null ? 0.62 : o.alpha);

    // soft ground shadow + type glow
    const sh = ctx.createRadialGradient(0.02, 0.05, 0.05, 0.02, 0.05, r * 1.36);
    sh.addColorStop(0, 'rgba(0,0,0,0.55)');
    sh.addColorStop(0.7, 'rgba(0,0,0,0.22)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh;
    circle(ctx, 0.02, 0.05, r * 1.36);
    ctx.fill();

    const auraA = level >= 3 ? 0.24 : level === 2 ? 0.15 : 0.1;
    const aura = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 1.4);
    aura.addColorStop(0, hexA(T.color, auraA));
    aura.addColorStop(0.65, hexA(T.color, auraA * 0.35));
    aura.addColorStop(1, hexA(T.color, 0));
    ctx.fillStyle = aura;
    circle(ctx, 0, 0, r * 1.4);
    ctx.fill();

    // stone pedestal
    const pg = ctx.createRadialGradient(-0.1, -0.12, 0.02, 0, 0, r);
    pg.addColorStop(0, '#463b5c');
    pg.addColorStop(0.55, '#2a223c');
    pg.addColorStop(1, '#161120');
    circle(ctx, 0, 0, r);
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.strokeStyle = '#0a0712';
    ctx.lineWidth = 0.05;
    ctx.stroke();

    // rune-carved rim
    ctx.strokeStyle = hexA(T.color, 0.55 + (level >= 3 ? 0.25 : 0));
    ctx.lineWidth = 0.028;
    ctx.setLineDash([0.12, 0.075]);
    ctx.lineDashOffset = 0.08;
    circle(ctx, 0, 0, r * 0.82);
    ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, 0, 0, r * 0.66);
    ctx.fillStyle = '#1d172d';
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,5,14,0.75)';
    ctx.lineWidth = 0.028;
    ctx.stroke();
    // rim studs
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      circle(ctx, Math.cos(a) * r * 0.91, Math.sin(a) * r * 0.91, 0.028);
      ctx.fillStyle = level >= 3 ? '#ffd77a' : level === 2 ? '#c9b28a' : '#746987';
      ctx.fill();
    }
    if (level >= 2) {
      ctx.strokeStyle = hexA(T.glow, level >= 3 ? 0.62 : 0.34);
      ctx.lineWidth = 0.035;
      circle(ctx, 0, 0, r + 0.045);
      ctx.stroke();
    }
    if (level >= 3) {
      ctx.strokeStyle = hexA('#ffe08a', 0.45);
      ctx.lineWidth = 0.02;
      ctx.setLineDash([0.06, 0.11]);
      ctx.lineDashOffset = -time * 0.25;
      circle(ctx, 0, 0, r + 0.095);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // the dragon itself
    ctx.save();
    ctx.rotate(o.angle || 0);
    const grow = 0.94 + level * 0.055 + (ghost ? 0 : recoilPop(o.recoil, time));
    ctx.scale(grow * scale, grow * scale);
    dragonBody(ctx, o.type, level, time, ghost ? 0 : (o.recoil || 0), phase, ghost);
    ctx.restore();

    // level pips
    if (!ghost) {
      for (let i = 0; i < 3; i++) {
        const px = (i - 1) * 0.125;
        const py = r + 0.095;
        const lit = i < level;
        circle(ctx, px, py, 0.058);
        ctx.fillStyle = 'rgba(11,8,18,0.86)';
        ctx.fill();
        ctx.strokeStyle = lit ? 'rgba(255,215,120,0.65)' : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 0.018;
        ctx.stroke();
        starPath(ctx, px, py, 0.044, 4, 0.46, 0);
        ctx.fillStyle = lit ? '#ffd467' : '#4a405c';
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function recoilPop(recoil, time) {
    return recoil > 0 ? Math.sin(Math.min(1, recoil) * Math.PI) * 0.04 : 0;
  }

  function drawTowerPortrait(canvas, type, level) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.52);
    ctx.rotate(-0.34);
    const s = Math.min(w, h) * 1.02;
    ctx.scale(s, s);
    dragonBody(ctx, type, level || 2, 0.8, 0, 0.5, false);
    ctx.restore();
  }

  /* =========================================================
     HUMAN INVADERS
     ========================================================= */

  function drawEnemy(ctx, o) {
    const type = o.type;
    const S = (o.radius / 0.26) * (o.elite ? 1.13 : 1) * (o.age != null ? Math.min(1, 0.45 + o.age * 3.2) : 1);
    const walk = o.walk || 0;
    const time = o.time || 0;
    const bob = Math.sin(walk * 2.0) * 0.018 + (o.waiting ? Math.sin(time * 2.8 + walk) * 0.012 : 0);
    const x = o.x, y = o.y;

    // ground shadow
    ctx.save();
    ctx.translate(x + 0.025 * S, y + 0.055 * S);
    ctx.scale(1, 0.6);
    circle(ctx, 0, 0, 0.27 * S);
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fill();
    ctx.restore();

    // gold ring for elite
    if (o.elite) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,210,110,0.78)';
      ctx.lineWidth = 0.03;
      ctx.setLineDash([0.09, 0.06]);
      ctx.lineDashOffset = -time * 0.4;
      ellipsePath(ctx, x, y + 0.04, 0.33 * S, 0.21 * S, 0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // chilling frost ring
    if (o.slow) {
      ctx.save();
      const pulse = 0.72 + Math.sin(time * 5 + walk) * 0.12;
      ctx.strokeStyle = `rgba(125,226,255,${0.6 * pulse})`;
      ctx.lineWidth = 0.032;
      ctx.setLineDash([0.1, 0.08]);
      ctx.lineDashOffset = time * 0.5;
      ellipsePath(ctx, x, y + 0.04, 0.32 * S, 0.2 * S, 0);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 3; i++) {
        const a = time * 1.3 + i * 2.094;
        const sx = x + Math.cos(a) * 0.31 * S, sy = y + 0.04 + Math.sin(a) * 0.19 * S;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(a * 0.7);
        ctx.beginPath();
        ctx.moveTo(0, -0.065); ctx.lineTo(0.04, 0); ctx.lineTo(0, 0.065); ctx.lineTo(-0.04, 0); ctx.closePath();
        ctx.fillStyle = 'rgba(196,243,255,0.88)';
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(o.angle || 0);
    ctx.scale(S, S);
    const flick = Math.sin(walk * 2.0 + 0.7) * 0.035;

    if (type === 'warrior') {
      // red cape
      ctx.beginPath();
      ctx.moveTo(-0.02, -0.15);
      ctx.quadraticCurveTo(-0.19, -0.25 - flick, -0.34, -0.12 - flick);
      ctx.lineTo(-0.26, 0);
      ctx.lineTo(-0.34, 0.12 + flick);
      ctx.quadraticCurveTo(-0.19, 0.25 + flick, -0.02, 0.15);
      ctx.closePath();
      ctx.fillStyle = '#6f2027';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // boots
      for (const s of [-1, 1]) {
        ellipsePath(ctx, -0.015 + Math.sin(walk * 2) * 0.03 * s, s * 0.115, 0.056, 0.046, 0);
        ctx.fillStyle = '#2f2530';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.026;
        ctx.stroke();
      }
      // torso armour
      ellipsePath(ctx, -0.01, 0, 0.165, 0.168, 0);
      const bg = ctx.createRadialGradient(-0.05, -0.06, 0.02, 0, 0, 0.2);
      bg.addColorStop(0, '#a9483c');
      bg.addColorStop(0.65, '#7c2b2c');
      bg.addColorStop(1, '#42151d');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.stroke();
      // chest plate
      ellipsePath(ctx, 0.055, 0, 0.105, 0.115, 0);
      const cg = ctx.createLinearGradient(0.0, -0.1, 0.14, 0.1);
      cg.addColorStop(0, '#eef2fb');
      cg.addColorStop(0.45, '#a9b2c5');
      cg.addColorStop(1, '#596176');
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.032;
      ctx.stroke();
      // pauldrons
      for (const s of [-1, 1]) {
        circle(ctx, 0.0, s * 0.17, 0.078);
        const sg = ctx.createRadialGradient(-0.02, s * 0.15, 0.01, 0, s * 0.17, 0.085);
        sg.addColorStop(0, '#e4e9f4');
        sg.addColorStop(0.55, '#8c95aa');
        sg.addColorStop(1, '#454c61');
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.03;
        ctx.stroke();
      }
      // sword arm (right)
      ctx.save();
      ctx.translate(0.015, 0.2);
      ctx.rotate(-0.12 + Math.sin(walk * 2) * 0.12);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.072;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.29, 0.025); ctx.stroke();
      ctx.strokeStyle = '#e2e8f3';
      ctx.lineWidth = 0.036;
      ctx.beginPath(); ctx.moveTo(0.06, 0.005); ctx.lineTo(0.29, 0.025); ctx.stroke();
      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 0.045;
      ctx.beginPath(); ctx.moveTo(0.045, -0.03); ctx.lineTo(0.055, 0.06); ctx.stroke();
      ctx.restore();
      // round shield (left)
      circle(ctx, 0.025, -0.2, 0.112);
      ctx.fillStyle = '#5e1f27';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.stroke();
      circle(ctx, 0.025, -0.2, 0.086);
      ctx.strokeStyle = '#e2b153';
      ctx.lineWidth = 0.022;
      ctx.stroke();
      circle(ctx, 0.025, -0.2, 0.036);
      ctx.fillStyle = '#ffd36a';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.02;
      ctx.stroke();
      // helmet
      circle(ctx, 0.11, 0, 0.108);
      const hg = ctx.createRadialGradient(0.08, -0.035, 0.01, 0.11, 0, 0.115);
      hg.addColorStop(0, '#f4f7fd');
      hg.addColorStop(0.45, '#aab3c7');
      hg.addColorStop(1, '#4d5469');
      ctx.fillStyle = hg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.034;
      ctx.stroke();
      // crest & nose guard
      ctx.strokeStyle = '#b43a33';
      ctx.lineWidth = 0.042;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0.035, 0); ctx.quadraticCurveTo(-0.02, 0.01, -0.065, 0.03 + flick); ctx.stroke();
      ctx.strokeStyle = 'rgba(18,10,26,0.75)';
      ctx.lineWidth = 0.028;
      ctx.beginPath(); ctx.moveTo(0.15, 0); ctx.lineTo(0.215, 0); ctx.stroke();
      for (const s of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(0.17, s * 0.045); ctx.lineTo(0.2, s * 0.035); ctx.stroke();
      }
    } else if (type === 'archer') {
      // forest-green hooded cloak
      ctx.beginPath();
      ctx.moveTo(-0.02, -0.14);
      ctx.quadraticCurveTo(-0.17, -0.23 - flick, -0.3, -0.11 - flick);
      ctx.lineTo(-0.23, 0);
      ctx.lineTo(-0.3, 0.11 + flick);
      ctx.quadraticCurveTo(-0.17, 0.23 + flick, -0.02, 0.14);
      ctx.closePath();
      ctx.fillStyle = '#1b4537';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.034;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // boots
      for (const s of [-1, 1]) {
        ellipsePath(ctx, -0.01 + Math.sin(walk * 2) * 0.035 * s, s * 0.105, 0.052, 0.042, 0);
        ctx.fillStyle = '#3a2c26';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.024;
        ctx.stroke();
      }
      // quiver on the back
      ctx.save();
      ctx.translate(-0.12, -0.025);
      ctx.rotate(0.5);
      rr(ctx, -0.045, -0.15, 0.09, 0.25, 0.035);
      ctx.fillStyle = '#7c5338';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.03;
      ctx.stroke();
      for (const ox of [-0.03, 0, 0.03]) {
        ctx.strokeStyle = '#eadcbf';
        ctx.lineWidth = 0.02;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ox, -0.14); ctx.lineTo(ox - 0.015, -0.205); ctx.stroke();
        ctx.fillStyle = '#d84c42';
        ctx.beginPath(); ctx.arc(ox - 0.015, -0.21, 0.016, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      // tunic
      ellipsePath(ctx, -0.005, 0, 0.155, 0.158, 0);
      const bg = ctx.createRadialGradient(-0.045, -0.05, 0.02, 0, 0, 0.19);
      bg.addColorStop(0, '#63a77e');
      bg.addColorStop(0.55, '#39785a');
      bg.addColorStop(1, '#1c4435');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.035;
      ctx.stroke();
      // leather strap & belt
      ctx.strokeStyle = '#7c5338';
      ctx.lineWidth = 0.036;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.08, -0.11); ctx.lineTo(0.1, 0.11); ctx.stroke();
      ctx.strokeStyle = '#e2b153';
      ctx.lineWidth = 0.018;
      ctx.beginPath(); ctx.moveTo(-0.11, 0.06); ctx.lineTo(-0.02, 0.14); ctx.stroke();
      // leather shoulder pads
      for (const s of [-1, 1]) {
        ellipsePath(ctx, -0.015, s * 0.155, 0.07, 0.055, 0);
        ctx.fillStyle = '#8d6040';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.03;
        ctx.stroke();
      }
      // bow
      ctx.save();
      ctx.translate(0.03, 0.185);
      ctx.rotate(-0.06 + Math.sin(walk * 2) * 0.05);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.062;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-0.07, 0, 0.24, -1.02, 1.02); ctx.stroke();
      ctx.strokeStyle = '#c89055';
      ctx.lineWidth = 0.034;
      ctx.beginPath(); ctx.arc(-0.07, 0, 0.24, -1.02, 1.02); ctx.stroke();
      const ex1 = -0.07 + Math.cos(-1.02) * 0.24, ey1 = Math.sin(-1.02) * 0.24;
      const ex2 = -0.07 + Math.cos(1.02) * 0.24, ey2 = Math.sin(1.02) * 0.24;
      ctx.strokeStyle = 'rgba(245,235,215,0.72)';
      ctx.lineWidth = 0.014;
      ctx.beginPath(); ctx.moveTo(ex1, ey1); ctx.lineTo(ex2, ey2); ctx.stroke();
      ctx.restore();
      // hood
      ctx.beginPath();
      ctx.moveTo(0.07, -0.085);
      ctx.quadraticCurveTo(-0.07, -0.12, -0.2, -0.1 + flick);
      ctx.quadraticCurveTo(-0.08, -0.015, -0.02, 0.035);
      ctx.quadraticCurveTo(-0.08, 0.07, 0.02, 0.095);
      ctx.closePath();
      ctx.fillStyle = '#2a5f49';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.032;
      ctx.stroke();
      circle(ctx, 0.105, 0, 0.108);
      const hg = ctx.createRadialGradient(0.08, -0.035, 0.01, 0.105, 0, 0.115);
      hg.addColorStop(0, '#6fb58d');
      hg.addColorStop(0.55, '#3f8161');
      hg.addColorStop(1, '#1f4b3b');
      ctx.fillStyle = hg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.034;
      ctx.stroke();
      // face in hood
      ellipsePath(ctx, 0.15, 0, 0.05, 0.06, 0);
      ctx.fillStyle = '#e9b88e';
      ctx.fill();
      ctx.strokeStyle = 'rgba(18,10,26,0.5)';
      ctx.lineWidth = 0.022;
      ctx.beginPath(); ctx.moveTo(0.115, -0.055); ctx.quadraticCurveTo(0.175, 0, 0.115, 0.055); ctx.stroke();
    } else {
      // mage
      // long flowing robe tail
      ctx.beginPath();
      ctx.moveTo(-0.02, -0.15);
      ctx.quadraticCurveTo(-0.2, -0.27 - flick, -0.34, -0.14 - flick);
      ctx.lineTo(-0.42, 0);
      ctx.lineTo(-0.34, 0.14 + flick);
      ctx.quadraticCurveTo(-0.2, 0.27 + flick, -0.02, 0.15);
      ctx.closePath();
      ctx.fillStyle = '#33206c';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // starry trim on robe tail
      ctx.fillStyle = 'rgba(255,222,138,0.78)';
      starPath(ctx, -0.27, 0, 0.032, 4, 0.4, 0.2); ctx.fill();
      ctx.fillStyle = 'rgba(150,236,255,0.75)';
      circle(ctx, -0.18, -0.075 + flick * 0.5, 0.014); ctx.fill();
      circle(ctx, -0.2, 0.085 - flick * 0.5, 0.012); ctx.fill();
      // robe body
      ellipsePath(ctx, -0.01, 0, 0.17, 0.175, 0);
      const bg = ctx.createRadialGradient(-0.05, -0.06, 0.02, 0, 0, 0.21);
      bg.addColorStop(0, '#a888ff');
      bg.addColorStop(0.45, '#6747c4');
      bg.addColorStop(1, '#2f1b6e');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.stroke();
      // robe sash
      ctx.strokeStyle = '#ffd36a';
      ctx.lineWidth = 0.036;
      ctx.beginPath(); ctx.moveTo(-0.04, -0.16); ctx.quadraticCurveTo(0.045, 0, -0.04, 0.16); ctx.stroke();
      ctx.fillStyle = '#65e5ff';
      circle(ctx, 0.03, 0.02, 0.03); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.018; ctx.stroke();
      // staff
      ctx.save();
      ctx.translate(-0.03, 0.2);
      ctx.rotate(-0.1 + Math.sin(walk * 2) * 0.035);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.064;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.12, 0.025); ctx.lineTo(0.25, -0.01); ctx.stroke();
      ctx.strokeStyle = '#9a6b45';
      ctx.lineWidth = 0.034;
      ctx.beginPath(); ctx.moveTo(-0.12, 0.025); ctx.lineTo(0.25, -0.01); ctx.stroke();
      // orb
      const pulse = 0.9 + Math.sin(time * 5.5 + walk) * 0.12;
      const ox = 0.3, oy = -0.018;
      const halo = ctx.createRadialGradient(ox, oy, 0.01, ox, oy, 0.16 * pulse);
      halo.addColorStop(0, 'rgba(145,240,255,0.8)');
      halo.addColorStop(0.5, 'rgba(90,180,255,0.32)');
      halo.addColorStop(1, 'rgba(90,180,255,0)');
      ctx.fillStyle = halo;
      circle(ctx, ox, oy, 0.16 * pulse);
      ctx.fill();
      circle(ctx, ox, oy, 0.066);
      const og = ctx.createRadialGradient(ox - 0.02, oy - 0.02, 0.005, ox, oy, 0.075);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.45, '#8deeff');
      og.addColorStop(1, '#2c80e6');
      ctx.fillStyle = og;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.028;
      ctx.stroke();
      ctx.restore();
      // wide wizard hat
      circle(ctx, 0.105, 0, 0.15);
      const hg = ctx.createRadialGradient(0.07, -0.045, 0.01, 0.105, 0, 0.16);
      hg.addColorStop(0, '#a98bff');
      hg.addColorStop(0.45, '#6848c8');
      hg.addColorStop(1, '#2c1868');
      ctx.fillStyle = hg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.stroke();
      // hat band & tip
      circle(ctx, 0.105, 0, 0.088);
      ctx.strokeStyle = '#ffd36a';
      ctx.lineWidth = 0.03;
      ctx.stroke();
      // pointed tip folded forward
      ctx.beginPath();
      ctx.moveTo(0.1, -0.075);
      ctx.quadraticCurveTo(0.19, -0.02, 0.225, 0.045);
      ctx.quadraticCurveTo(0.14, 0.03, 0.1, 0.075);
      ctx.closePath();
      ctx.fillStyle = '#7f5ee2';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.03;
      ctx.stroke();
      circle(ctx, 0.222, 0.045, 0.025);
      ctx.fillStyle = '#ffe28a';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.018;
      ctx.stroke();
    }

    ctx.restore();

    // cold tint over the body
    if (o.slow) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      ellipsePath(ctx, x, y - 0.02, 0.27 * S, 0.29 * S, 0);
      ctx.fillStyle = '#8fe7ff';
      ctx.fill();
      ctx.restore();
    }

    // toxic bubbles
    if (o.poison) {
      ctx.save();
      for (let i = 0; i < 3; i++) {
        const t = (time * 0.95 + i * 0.37) % 1;
        const bx = x + Math.sin(time * 3.1 + i * 2.3) * 0.18 * S + (i - 1) * 0.07 * S;
        const by = y - 0.06 - t * 0.44;
        const alpha = Math.sin(Math.min(1, t) * Math.PI) * 0.85;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#c9ff72';
        ctx.lineWidth = 0.028;
        circle(ctx, bx, by, 0.038 + i * 0.012);
        ctx.stroke();
        circle(ctx, bx - 0.012, by - 0.012, 0.011);
        ctx.fillStyle = '#efffc2';
        ctx.fill();
      }
      ctx.restore();
    }

    // white hit flash
    if (o.hitFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.45, o.hitFlash * 3.2);
      ctx.globalCompositeOperation = 'lighter';
      ellipsePath(ctx, x, y, 0.26 * S, 0.26 * S, 0);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();
    }

    // stolen egg strapped to the invader's back (drawn upright so it reads clearly)
    if (o.carryPalette) {
      const ey = y - 0.34 * S + Math.sin(time * 5 + walk) * 0.018;
      drawEgg(ctx, x, ey, 0.34 * S, o.carryPalette, time, { glow: 0.85, ring: true, outline: true });
    }
  }

  function drawHealthBar(ctx, x, y, pct, width, opts) {
    const o = opts || {};
    const w = width * (o.elite ? 1.28 : 1) * (o.carried ? 1.14 : 1);
    const h = o.elite ? 0.086 : 0.068;
    const x0 = x - w / 2, y0 = y - h / 2;
    const p = Math.max(0, Math.min(1, pct));
    ctx.save();
    rr(ctx, x0 - 0.022, y0 - 0.022, w + 0.044, h + 0.044, h / 2 + 0.022);
    ctx.fillStyle = 'rgba(8,5,14,0.86)';
    ctx.fill();
    ctx.strokeStyle = o.carried ? 'rgba(255,214,120,0.9)' : 'rgba(0,0,0,0.78)';
    ctx.lineWidth = o.carried ? 0.03 : 0.022;
    ctx.stroke();
    if (p > 0) {
      const col = p > 0.55 ? '#5ee06a' : p > 0.28 ? '#ffc147' : '#ff5b55';
      const top = p > 0.55 ? '#b4ffb0' : p > 0.28 ? '#ffe6a1' : '#ffb0aa';
      const g = ctx.createLinearGradient(x0, y0, x0, y0 + h);
      g.addColorStop(0, top);
      g.addColorStop(0.45, col);
      g.addColorStop(1, col);
      rr(ctx, x0, y0, Math.max(h, w * p), h, h / 2);
      ctx.fillStyle = g;
      ctx.fill();
    }
    if (o.elite) {
      // tiny crown to the left of the bar
      const cx = x0 - 0.11, cy = y;
      ctx.fillStyle = '#ffd25e';
      ctx.strokeStyle = '#1a0f0a';
      ctx.lineWidth = 0.022;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 0.07, cy + 0.055);
      ctx.lineTo(cx - 0.085, cy - 0.05);
      ctx.lineTo(cx - 0.025, cy - 0.005);
      ctx.lineTo(cx, cy - 0.075);
      ctx.lineTo(cx + 0.025, cy - 0.005);
      ctx.lineTo(cx + 0.085, cy - 0.05);
      ctx.lineTo(cx + 0.07, cy + 0.055);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  /* =========================================================
     DRAGON EGGS
     ========================================================= */

  function eggPath(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, -0.5 * s);
    ctx.bezierCurveTo(0.30 * s, -0.43 * s, 0.43 * s, 0.02 * s, 0.28 * s, 0.3 * s);
    ctx.bezierCurveTo(0.16 * s, 0.52 * s, -0.16 * s, 0.52 * s, -0.28 * s, 0.3 * s);
    ctx.bezierCurveTo(-0.43 * s, 0.02 * s, -0.30 * s, -0.43 * s, 0, -0.5 * s);
    ctx.closePath();
  }

  function drawEgg(ctx, x, y, size, pal, time, opts) {
    const o = opts || {};
    if (!pal) return;
    const s = size;
    ctx.save();
    ctx.translate(x, y + (o.bob != null ? o.bob : 0));
    ctx.rotate(o.rot || 0);
    ctx.globalAlpha *= (o.alpha == null ? 1 : o.alpha);

    // aura
    if (o.glow !== 0) {
      const ga = (o.glow == null ? 1 : o.glow) * (0.3 + Math.sin((time || 0) * 2.3 + (o.phase || 0)) * 0.05);
      const gr = ctx.createRadialGradient(0, 0, s * 0.1, 0, 0, s * 1.35);
      gr.addColorStop(0, hexA(pal.glow, Math.max(0, ga)));
      gr.addColorStop(0.55, hexA(pal.glow, Math.max(0, ga * 0.4)));
      gr.addColorStop(1, hexA(pal.glow, 0));
      ctx.fillStyle = gr;
      circle(ctx, 0, 0, s * 1.35);
      ctx.fill();
    }

    // soft ground shadow
    if (o.shadow !== false) {
      ellipsePath(ctx, s * 0.08, s * 0.5, s * 0.32, s * 0.1, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.fill();
    }

    // golden alarm ring
    if (o.ring) {
      const p = 0.6 + Math.sin((time || 0) * 7 + (o.phase || 0)) * 0.25;
      ctx.strokeStyle = `rgba(255,214,110,${0.55 + p * 0.3})`;
      ctx.lineWidth = 0.035;
      ctx.setLineDash([0.11, 0.07]);
      ctx.lineDashOffset = -(time || 0) * 0.8;
      ellipsePath(ctx, 0, s * 0.44, s * 0.56, s * 0.3, 0);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // egg body
    eggPath(ctx, s);
    const g = ctx.createLinearGradient(-s * 0.3, -s * 0.45, s * 0.28, s * 0.45);
    g.addColorStop(0, pal.light);
    g.addColorStop(0.3, pal.mid);
    g.addColorStop(0.78, pal.dark);
    g.addColorStop(1, '#1d1028');
    ctx.fillStyle = g;
    ctx.fill();

    // scales clipped inside the shell
    ctx.save();
    eggPath(ctx, s);
    ctx.clip();
    const dots = [
      [-0.15, -0.2, 0.07], [0.08, -0.27, 0.055], [0.21, -0.07, 0.07],
      [-0.23, 0.0, 0.06], [-0.01, -0.01, 0.075], [0.13, 0.14, 0.055],
      [-0.12, 0.22, 0.06], [0.02, 0.36, 0.042], [-0.28, 0.21, 0.04]
    ];
    for (const [dx, dy, dr] of dots) {
      circle(ctx, dx * s, dy * s, dr * s);
      ctx.fillStyle = hexA(pal.speck, o.ring ? 0.55 : 0.45);
      ctx.fill();
      circle(ctx, dx * s - dr * s * 0.25, dy * s - dr * s * 0.25, dr * s * 0.32);
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      ctx.fill();
    }
    // reflected light at the lower left
    ellipsePath(ctx, -s * 0.17, s * 0.24, s * 0.11, s * 0.2, 0.5);
    ctx.fillStyle = hexA(pal.light, 0.26);
    ctx.fill();
    // bottom shade
    const bs = ctx.createLinearGradient(0, s * 0.1, 0, s * 0.55);
    bs.addColorStop(0, 'rgba(0,0,0,0)');
    bs.addColorStop(1, 'rgba(8,3,14,0.5)');
    ctx.fillStyle = bs;
    ctx.fillRect(-s * 0.5, s * 0.05, s, s * 0.55);
    ctx.restore();

    // glossy highlight
    ctx.save();
    ctx.translate(-s * 0.13, -s * 0.24);
    ctx.rotate(-0.5);
    ellipsePath(ctx, 0, 0, s * 0.065, s * 0.16, 0);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fill();
    ctx.restore();

    // outline
    eggPath(ctx, s);
    ctx.strokeStyle = 'rgba(18,8,26,0.92)';
    ctx.lineWidth = Math.max(0.024, s * 0.052);
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.restore();
  }

  /* broken shell left behind when an egg is lost */
  function drawBrokenEgg(ctx, x, y, size, pal) {
    ctx.save();
    ctx.translate(x, y + size * 0.34);
    ctx.globalAlpha = 0.72;
    ellipsePath(ctx, 0, 0, size * 0.34, size * 0.1, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fill();
    const shards = [[-0.22, 0.03, 0.16, 0.2], [0.06, 0.07, -0.3, 0.15], [0.25, 0.0, 0.5, 0.12]];
    for (const [dx, dy, rot, ss] of shards) {
      ctx.save();
      ctx.translate(dx * size, dy * size);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(-ss * size * 0.5, 0.04 * size);
      ctx.lineTo(-ss * size * 0.3, -ss * size * 0.36);
      ctx.lineTo(0.05 * size, -ss * size * 0.1);
      ctx.lineTo(ss * size * 0.5, -ss * size * 0.3);
      ctx.lineTo(ss * size * 0.4, 0.06 * size);
      ctx.closePath();
      ctx.fillStyle = pal.dark;
      ctx.fill();
      ctx.strokeStyle = 'rgba(15,7,22,0.8)';
      ctx.lineWidth = 0.026;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  /* =========================================================
     PROJECTILES
     ========================================================= */

  function drawProjectile(ctx, p, time) {
    const lvl = p.level || 1;
    ctx.save();
    ctx.translate(p.x, p.y);
    if (p.type === 'fire') {
      ctx.rotate(p.angle || 0);
      const rad = 0.22 + lvl * 0.025;
      const g = ctx.createRadialGradient(0, 0, 0.02, 0, 0, rad * 1.55);
      g.addColorStop(0, 'rgba(255,247,208,0.98)');
      g.addColorStop(0.25, 'rgba(255,200,70,0.9)');
      g.addColorStop(0.55, 'rgba(255,110,30,0.55)');
      g.addColorStop(1, 'rgba(255,70,10,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      // flame comet: round head with two trailing tongues
      ctx.moveTo(rad * 1.2, 0);
      ctx.bezierCurveTo(rad * 0.7, -rad * 1.1, -rad * 0.5, -rad * 0.8, -rad * 2.0, 0);
      ctx.bezierCurveTo(-rad * 0.5, rad * 0.8, rad * 0.7, rad * 1.1, rad * 1.2, 0);
      ctx.fill();
      circle(ctx, 0.02, 0, rad * 0.55);
      ctx.fillStyle = 'rgba(255,250,220,0.98)';
      ctx.fill();
      circle(ctx, -0.01, 0, rad * 0.3);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
    } else if (p.type === 'ice') {
      ctx.rotate(p.angle || 0);
      const s = 0.19 + lvl * 0.018;
      const g = ctx.createRadialGradient(0, 0, 0.01, 0, 0, s * 1.9);
      g.addColorStop(0, 'rgba(200,246,255,0.85)');
      g.addColorStop(0.45, 'rgba(100,215,255,0.35)');
      g.addColorStop(1, 'rgba(80,190,255,0)');
      ctx.fillStyle = g;
      circle(ctx, 0, 0, s * 1.9);
      ctx.fill();
      // shard
      ctx.beginPath();
      ctx.moveTo(s * 1.25, 0);
      ctx.lineTo(s * 0.12, s * 0.58);
      ctx.lineTo(-s * 0.95, 0);
      ctx.lineTo(s * 0.12, -s * 0.58);
      ctx.closePath();
      const sg = ctx.createLinearGradient(-s, -s * 0.5, s, s * 0.5);
      sg.addColorStop(0, '#e9fcff');
      sg.addColorStop(0.5, '#65d9ff');
      sg.addColorStop(1, '#1b85d8');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(10,50,95,0.85)';
      ctx.lineWidth = 0.03;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.95, 0); ctx.lineTo(-s * 0.55, 0);
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 0.018;
      ctx.stroke();
    } else {
      ctx.rotate((p.angle || 0) + time * 4);
      const rad = 0.18 + lvl * 0.02;
      const g = ctx.createRadialGradient(0, 0, 0.02, 0, 0, rad * 1.75);
      g.addColorStop(0, 'rgba(240,255,180,0.92)');
      g.addColorStop(0.35, 'rgba(150,235,70,0.62)');
      g.addColorStop(0.7, 'rgba(80,180,40,0.3)');
      g.addColorStop(1, 'rgba(60,140,30,0)');
      ctx.fillStyle = g;
      circle(ctx, 0, 0, rad * 1.75);
      ctx.fill();
      // glob with a couple of trailing droplets
      circle(ctx, -rad * 0.65, rad * 0.35, rad * 0.42);
      ctx.fillStyle = 'rgba(130,225,60,0.8)';
      ctx.fill();
      circle(ctx, 0, 0, rad * 0.85);
      const bg = ctx.createRadialGradient(-rad * 0.25, -rad * 0.3, 0.01, 0, 0, rad);
      bg.addColorStop(0, '#f3ffc4');
      bg.addColorStop(0.4, '#a5ee55');
      bg.addColorStop(1, '#3b8f22');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(18,46,14,0.85)';
      ctx.lineWidth = 0.032;
      ctx.stroke();
      circle(ctx, -rad * 0.25, -rad * 0.28, rad * 0.17);
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.fill();
      circle(ctx, rad * 0.28, -rad * 0.05, rad * 0.16);
      ctx.strokeStyle = 'rgba(230,255,170,0.75)';
      ctx.lineWidth = 0.022;
      ctx.stroke();
    }
    ctx.restore();
  }

  /* =========================================================
     TORCH FLAMES
     ========================================================= */

  function drawFlame(ctx, x, y, size, time, phase) {
    const s = size || 1;
    const ph = phase || 0;
    const flick = 1 + Math.sin(time * 9.3 + ph) * 0.08 + Math.sin(time * 17.2 + ph * 2.7) * 0.05;
    const sway = Math.sin(time * 6.1 + ph * 1.3) * 0.035 + Math.sin(time * 13.7 + ph) * 0.018;
    ctx.save();
    ctx.translate(x, y - 0.03 * s);
    // warm halo
    const halo = ctx.createRadialGradient(0, 0, 0.02, 0, 0, 0.62 * s);
    halo.addColorStop(0, `rgba(255,150,50,${0.24 * (0.85 + (flick - 1) * 1.4)})`);
    halo.addColorStop(0.45, 'rgba(255,120,40,0.08)');
    halo.addColorStop(1, 'rgba(255,100,30,0)');
    ctx.fillStyle = halo;
    circle(ctx, 0, 0, 0.62 * s);
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    // outer flame
    ctx.beginPath();
    ctx.moveTo(sway * 0.3 * s, -0.34 * s * flick);
    ctx.bezierCurveTo(0.14 * s, -0.13 * s, 0.15 * s * flick, 0.08 * s, 0, 0.1 * s);
    ctx.bezierCurveTo(-0.15 * s * flick, 0.08 * s, -0.13 * s, -0.11 * s, -sway * 0.2 * s, -0.26 * s * flick);
    ctx.quadraticCurveTo(0.02 * s, -0.22 * s, sway * 0.3 * s, -0.34 * s * flick);
    ctx.closePath();
    const fg = ctx.createLinearGradient(0, -0.34 * s, 0, 0.11 * s);
    fg.addColorStop(0, 'rgba(255,86,24,0.45)');
    fg.addColorStop(0.45, 'rgba(255,128,30,0.85)');
    fg.addColorStop(1, 'rgba(255,196,70,0.9)');
    ctx.fillStyle = fg;
    ctx.fill();
    // inner flame
    ctx.beginPath();
    ctx.moveTo(sway * 0.5 * s, -0.22 * s * flick);
    ctx.bezierCurveTo(0.085 * s, -0.06 * s, 0.08 * s, 0.07 * s, 0, 0.075 * s);
    ctx.bezierCurveTo(-0.08 * s, 0.07 * s, -0.07 * s, -0.05 * s, -sway * 0.4 * s, -0.14 * s * flick);
    ctx.quadraticCurveTo(0.02 * s, -0.12 * s, sway * 0.5 * s, -0.22 * s * flick);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,214,78,0.92)';
    ctx.fill();
    // core
    ellipsePath(ctx, sway * 0.25 * s, 0.01 * s, 0.038 * s, 0.075 * s * flick, 0);
    ctx.fillStyle = 'rgba(255,250,210,0.95)';
    ctx.fill();
    // stray embers
    for (let i = 0; i < 2; i++) {
      const t = (time * (0.6 + i * 0.23) + ph + i * 0.41) % 1;
      const ex = Math.sin(time * 4 + i * 2 + ph) * 0.12 * s;
      const ey = -0.25 * s - t * 0.34 * s;
      ctx.globalAlpha = Math.sin(t * Math.PI) * 0.85;
      circle(ctx, ex, ey, 0.018 * s);
      ctx.fillStyle = '#ffc85a';
      ctx.fill();
    }
    ctx.restore();
  }

  /* =========================================================
     RANGE RINGS, BUILD HIGHLIGHTS, PARTICLES
     ========================================================= */

  function drawRangeRing(ctx, x, y, range, color, time, alpha) {
    const a = alpha == null ? 1 : alpha;
    ctx.save();
    const g = ctx.createRadialGradient(x, y, range * 0.25, x, y, range);
    g.addColorStop(0, hexA(color, 0.025 * a));
    g.addColorStop(0.75, hexA(color, 0.055 * a));
    g.addColorStop(1, hexA(color, 0.14 * a));
    ctx.fillStyle = g;
    circle(ctx, x, y, range);
    ctx.fill();
    ctx.strokeStyle = hexA(color, 0.18 * a);
    ctx.lineWidth = 0.11;
    circle(ctx, x, y, range);
    ctx.stroke();
    ctx.strokeStyle = hexA(color, 0.82 * a);
    ctx.lineWidth = 0.036;
    ctx.setLineDash([0.19, 0.13]);
    ctx.lineDashOffset = -(time * 0.32) % 0.32;
    circle(ctx, x, y, range);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawBuildTile(ctx, cell, color, time, hovered, canAfford) {
    const x = cell.c + 0.5, y = cell.r + 0.5;
    const pulse = 0.5 + Math.sin(time * 3.4 + (cell.c * 2.1 + cell.r * 1.7)) * 0.5;
    const a = canAfford ? 1 : 0.4;
    ctx.save();
    rr(ctx, cell.c + 0.06, cell.r + 0.06, 0.88, 0.88, 0.16);
    ctx.fillStyle = hexA(color, (0.07 + pulse * 0.06 + (hovered ? 0.16 : 0)) * a);
    ctx.fill();
    ctx.strokeStyle = hexA(color, (0.4 + pulse * 0.25 + (hovered ? 0.3 : 0)) * a);
    ctx.lineWidth = hovered ? 0.052 : 0.036;
    ctx.stroke();
    // little plus rune
    const cs = 0.085 + (hovered ? 0.025 : 0);
    ctx.strokeStyle = hexA(color, (0.55 + pulse * 0.25) * a);
    ctx.lineWidth = 0.038;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - cs, y); ctx.lineTo(x + cs, y);
    ctx.moveTo(x, y - cs); ctx.lineTo(x, y + cs);
    ctx.stroke();
    ctx.restore();
  }

  function drawParticle(ctx, p) {
    const lifeRatio = Math.max(0, p.life / p.maxLife);
    ctx.save();
    if (p.type === 'smoke') {
      const grow = 1 + (1 - lifeRatio) * 1.2;
      const rad = p.size * grow;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rad);
      g.addColorStop(0, hexA(p.color, 0.42 * lifeRatio));
      g.addColorStop(1, hexA(p.color, 0));
      ctx.fillStyle = g;
      circle(ctx, p.x, p.y, rad);
      ctx.fill();
    } else if (p.type === 'ring') {
      ctx.globalAlpha = lifeRatio * 0.9;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.width || 0.05;
      circle(ctx, p.x, p.y, p.size);
      ctx.stroke();
    } else if (p.type === 'shard') {
      ctx.globalAlpha = Math.min(1, lifeRatio * 1.6);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.55, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.55, 0); ctx.closePath();
      ctx.fillStyle = p.color;
      ctx.fill();
    } else if (p.type === 'bubble') {
      ctx.globalAlpha = lifeRatio * 0.85;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.width || 0.03;
      circle(ctx, p.x, p.y, p.size);
      ctx.stroke();
      circle(ctx, p.x - p.size * 0.3, p.y - p.size * 0.3, p.size * 0.25);
      ctx.fillStyle = p.color;
      ctx.fill();
    } else if (p.type === 'star') {
      ctx.globalAlpha = Math.min(1, lifeRatio * 1.4);
      ctx.fillStyle = p.color;
      starPath(ctx, p.x, p.y, p.size, 4, 0.34, p.rot || 0);
      ctx.fill();
    } else if (p.type === 'confetti') {
      ctx.globalAlpha = Math.min(1, lifeRatio * 1.7);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot || 0);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
    } else if (p.type === 'ember') {
      ctx.globalAlpha = Math.min(1, lifeRatio * 1.5);
      const sp = Math.hypot(p.vx, p.vy) || 1;
      const nx = p.vx / sp, ny = p.vy / sp;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size * 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - nx * p.size * 3.2, p.y - ny * p.size * 3.2);
      ctx.stroke();
      ctx.fillStyle = '#fff3c4';
      circle(ctx, p.x, p.y, p.size * 0.6);
      ctx.fill();
    } else {
      // spark
      ctx.globalAlpha = Math.min(1, lifeRatio * 1.6);
      ctx.fillStyle = p.color;
      circle(ctx, p.x, p.y, p.size * (0.5 + lifeRatio * 0.5));
      ctx.fill();
    }
    ctx.restore();
  }

  global.Units = {
    drawTower, drawTowerPortrait, drawEnemy, drawHealthBar,
    drawEgg, drawBrokenEgg, drawProjectile, drawFlame,
    drawRangeRing, drawBuildTile, drawParticle, starPath
  };
})(window);
