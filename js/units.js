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
    // barbed fins along the tail
    for (const [fx, fy, fs] of [[-0.22, 0.085, 0.042], [-0.3, 0.115, 0.034]]) {
      ctx.beginPath();
      ctx.moveTo(fx - fs * 0.5, fy - fs * 0.15);
      ctx.lineTo(fx, fy + fs);
      ctx.lineTo(fx + fs * 0.7, fy + fs * 0.1);
      ctx.closePath();
      ctx.fillStyle = typeKey === 'fire' ? glow : accent;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.02;
      ctx.stroke();
    }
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
      wg.addColorStop(0, '#1b101c');
      wg.addColorStop(0.24, dark);
      wg.addColorStop(0.6, base);
      wg.addColorStop(0.86, glow);
      wg.addColorStop(1, accent);
      ctx.fillStyle = wg;
      ctx.fill();
      // inner membrane light caught between the ribs
      ctx.save();
      ctx.clip();
      const mem = ctx.createRadialGradient(-0.08, 0.16, 0.01, -0.16, 0.22, 0.28);
      mem.addColorStop(0, hexA(glow, 0.3 + 0.12 * Math.sin(time * 3.2 + phase * 1.4)));
      mem.addColorStop(0.5, hexA(base, 0.16 + 0.05 * Math.sin(time * 2.4 + phase)));
      mem.addColorStop(1, hexA(base, 0));
      ctx.fillStyle = mem;
      ctx.fillRect(-0.45, 0.02, 0.5, 0.52);
      // shadowed membrane folds
      ctx.strokeStyle = hexA(OUTLINE, 0.28);
      ctx.lineWidth = 0.025;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(-0.09, 0.16, 0.12 + k * 0.07, 0.2 + flap * 0.4, 1.15 + flap * 0.4);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.046;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // bright leading-edge highlight
      ctx.beginPath();
      ctx.moveTo(0.0, 0.055);
      ctx.bezierCurveTo(0.075, wingY(0.17), -0.04, wingY(0.37), -0.265, wingY(0.45));
      ctx.strokeStyle = hexA(accent, 0.68);
      ctx.lineWidth = 0.02;
      ctx.stroke();
      // wing ribs
      ctx.strokeStyle = hexA(accent, 0.5);
      ctx.lineWidth = 0.02;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-0.03, 0.11);
      ctx.quadraticCurveTo(-0.1, 0.27, -0.265, 0.45 + flap * 0.6);
      ctx.moveTo(-0.08, 0.17);
      ctx.lineTo(-0.385, 0.315 + flap * 0.4);
      ctx.moveTo(-0.075, 0.17);
      ctx.lineTo(-0.325, 0.165 + flap * 0.3);
      ctx.moveTo(-0.045, 0.13);
      ctx.lineTo(-0.23, 0.395 + flap * 0.5);
      ctx.stroke();
      // inner rib highlights
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 0.008;
      ctx.beginPath();
      ctx.moveTo(-0.032, 0.115);
      ctx.quadraticCurveTo(-0.1, 0.27, -0.258, 0.445 + flap * 0.6);
      ctx.moveTo(-0.08, 0.174);
      ctx.lineTo(-0.378, 0.312 + flap * 0.4);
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

    // glossy rim light on the upper back
    ctx.save();
    ellipsePath(ctx, -0.015, 0, 0.245, 0.19, 0);
    ctx.clip();
    const rim = ctx.createLinearGradient(0.08, -0.2, -0.15, -0.02);
    rim.addColorStop(0, hexA(accent, 0.55));
    rim.addColorStop(0.35, hexA(glow, 0.16));
    rim.addColorStop(1, hexA(glow, 0));
    ctx.fillStyle = rim;
    ctx.fillRect(-0.3, -0.22, 0.6, 0.24);
    // overlapping belly scutes
    for (let i = 0; i < 6; i++) {
      const bx = -0.2 + i * 0.085;
      const by = 0.08 + Math.sin(i * 0.8) * 0.018;
      ctx.beginPath();
      ctx.moveTo(bx - 0.06, by - 0.055);
      ctx.quadraticCurveTo(bx + 0.01, by - 0.025, bx + 0.055, by - 0.065);
      ctx.quadraticCurveTo(bx + 0.01, by + 0.035, bx - 0.06, by - 0.055);
      ctx.closePath();
      ctx.fillStyle = hexA(accent, 0.17 + (i % 2) * 0.05);
      ctx.fill();
      ctx.strokeStyle = hexA(OUTLINE, 0.36);
      ctx.lineWidth = 0.012;
      ctx.stroke();
    }
    ctx.restore();

    // dark belly seam
    ctx.strokeStyle = 'rgba(12,6,18,0.3)';
    ctx.lineWidth = 0.018;
    ctx.beginPath();
    ctx.ellipse(-0.06, 0.04, 0.13, 0.1, -0.2, 0.2, 2.3);
    ctx.stroke();

    // glowing elemental core at the chest
    const coreG = ctx.createRadialGradient(0.08, 0.015, 0.005, 0.08, 0.015, 0.11);
    coreG.addColorStop(0, hexA(glow, 0.5));
    coreG.addColorStop(0.45, hexA(base, 0.2));
    coreG.addColorStop(1, hexA(base, 0));
    ctx.fillStyle = coreG;
    circle(ctx, 0.08, 0.015, 0.11);
    ctx.fill();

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

    // side spines with glowing tips
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const sx = -0.17 + i * 0.085;
        const len = (i === 1 || i === 2 ? 0.245 : 0.215) + lv * 0.02;
        ctx.beginPath();
        ctx.moveTo(sx - 0.045, sign * 0.152);
        ctx.lineTo(sx - 0.014, sign * len);
        ctx.lineTo(sx + 0.038, sign * 0.146);
        ctx.closePath();
        const sg = ctx.createLinearGradient(sx, sign * 0.14, sx, sign * len);
        sg.addColorStop(0, typeKey === 'fire' ? base : dark);
        sg.addColorStop(1, typeKey === 'poison' ? '#c7ff72' : glow);
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.024;
        ctx.lineJoin = 'round';
        ctx.stroke();
        if (i === 1 || i === 3) {
          ctx.fillStyle = hexA(glow, 0.85);
          circle(ctx, sx - 0.012, sign * (len - 0.022), 0.016);
          ctx.fill();
        }
      }
    }
    // spine ridge glow
    ctx.strokeStyle = hexA(glow, 0.32);
    ctx.lineWidth = 0.024;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-0.21, 0);
    ctx.quadraticCurveTo(-0.03, -0.028, 0.14, 0);
    ctx.stroke();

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
    const hbob = Math.sin(time * 2.2 + phase) * 0.007;
    ctx.save();
    ctx.translate(hx, hbob);
    // neck
    ellipsePath(ctx, 0.115, 0, 0.135, 0.125, 0);
    ctx.fillStyle = dark;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.038;
    ctx.stroke();
    // neck scale bands
    ctx.strokeStyle = hexA(accent, 0.28);
    ctx.lineWidth = 0.016;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0.115, 0, 0.078 + i * 0.018, -1.05, 1.05);
      ctx.stroke();
    }
    // gilded war collar at higher levels
    if (level >= 2) {
      ctx.beginPath();
      ctx.ellipse(0.102, 0, 0.092, 0.133, 0, Math.PI * 0.62, Math.PI * 1.38);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.066;
      ctx.stroke();
      ctx.strokeStyle = level >= 3 ? '#ffe08a' : '#d7ac5c';
      ctx.lineWidth = 0.036;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,250,210,0.55)';
      ctx.lineWidth = 0.012;
      ctx.stroke();
      // collar gem
      ctx.beginPath();
      ctx.moveTo(0.102, -0.085); ctx.lineTo(0.132, -0.055); ctx.lineTo(0.102, -0.025); ctx.lineTo(0.072, -0.055); ctx.closePath();
      ctx.fillStyle = glow;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.018;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      circle(ctx, 0.094, -0.064, 0.012);
      ctx.fill();
    }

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
    ctx.strokeStyle = 'rgba(20,8,24,0.55)';
    ctx.lineWidth = 0.02;
    ctx.lineCap = 'round';
    ctx.stroke();
    // lower jaw shade and fangs
    ctx.beginPath();
    ctx.moveTo(0.474, 0.024);
    ctx.quadraticCurveTo(0.41, 0.075, 0.345, 0.07);
    ctx.strokeStyle = hexA(accent, 0.34);
    ctx.lineWidth = 0.014;
    ctx.stroke();
    for (const [fx, fy, fs] of [[0.445, 0.032, 0.034], [0.402, 0.042, 0.026]]) {
      ctx.beginPath();
      ctx.moveTo(fx - 0.014, fy - 0.006);
      ctx.lineTo(fx + 0.01, fy + fs);
      ctx.lineTo(fx + 0.018, fy - 0.004);
      ctx.closePath();
      ctx.fillStyle = '#fff6df';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.012;
      ctx.stroke();
    }
    // snout scales
    ctx.strokeStyle = hexA(OUTLINE, 0.22);
    ctx.lineWidth = 0.012;
    ctx.beginPath();
    ctx.arc(0.385, -0.006, 0.038, -0.8, 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0.36, 0.004, 0.052, -0.5, 0.7);
    ctx.stroke();
    // cheek spikes
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0.135, sign * 0.135);
      ctx.lineTo(0.075, sign * 0.2);
      ctx.lineTo(0.185, sign * 0.165);
      ctx.closePath();
      ctx.fillStyle = typeKey === 'fire' ? glow : accent;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.02;
      ctx.joinStyle = 'round';
      ctx.stroke();
    }
    // elemental whiskers / tendrils
    if (typeKey === 'poison') {
      for (const sign of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0.335, sign * 0.11);
        ctx.bezierCurveTo(0.38, sign * 0.2, 0.46, sign * 0.21 + Math.sin(time * 3 + phase) * 0.02, 0.51, sign * 0.16);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.034;
        ctx.stroke();
        ctx.strokeStyle = '#b9ff73';
        ctx.lineWidth = 0.016;
        ctx.stroke();
        circle(ctx, 0.515, sign * 0.16, 0.022);
        ctx.fillStyle = '#d9ff8e';
        ctx.fill();
      }
    }

    // eyes with inner fire, breathing glow and strong brow
    const eyePulse = 0.82 + 0.18 * Math.sin(time * 4.4 + phase * 1.7);
    for (const sign of [-1, 1]) {
      const eyeR = 0.075 * (0.86 + 0.22 * eyePulse);
      const eyeGlow = ctx.createRadialGradient(0.305, sign * 0.086, 0.004, 0.305, sign * 0.086, eyeR);
      eyeGlow.addColorStop(0, hexA(glow, Math.min(1, 0.78 * eyePulse)));
      eyeGlow.addColorStop(0.5, hexA(base, 0.3 * eyePulse));
      eyeGlow.addColorStop(1, hexA(base, 0));
      ctx.fillStyle = eyeGlow;
      circle(ctx, 0.305, sign * 0.086, eyeR);
      ctx.fill();
      ellipsePath(ctx, 0.305, sign * 0.086, 0.034, 0.027, sign * 0.4);
      ctx.fillStyle = '#fffbe6';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.018;
      ctx.stroke();
      ellipsePath(ctx, 0.31, sign * 0.086, 0.012, 0.022, sign * 0.2);
      ctx.fillStyle = typeKey === 'ice' ? '#124d88' : '#3a1010';
      ctx.fill();
      circle(ctx, 0.299, sign * 0.079, 0.007);
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fill();
      // bright inner ember that pulses with the elemental core
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = hexA(glow, 0.34 + 0.28 * eyePulse);
      circle(ctx, 0.31, sign * 0.086, 0.024);
      ctx.fill();
      ctx.restore();
      // heavy brow ridge
      ctx.beginPath();
      ctx.moveTo(0.238, sign * 0.052);
      ctx.quadraticCurveTo(0.3, sign * 0.125, 0.358, sign * 0.09);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.034;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.strokeStyle = hexA(accent, 0.55);
      ctx.lineWidth = 0.016;
      ctx.stroke();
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

    // mouth charge glow after firing (plus a soft idle ember breath)
    const idleBreath = 0.12 + 0.06 * Math.sin(time * 2.6 + phase);
    const charge = Math.max(recoil, idleBreath);
    if (charge > 0.04) {
      const rad = (0.075 + 0.125 * charge);
      const mg = ctx.createRadialGradient(0.5, 0.01, 0.005, 0.5, 0.01, rad * 1.8);
      mg.addColorStop(0, hexA(glow, Math.min(0.95, charge * 1.05)));
      mg.addColorStop(0.45, hexA(base, Math.min(0.6, charge * 0.62)));
      mg.addColorStop(1, hexA(base, 0));
      ctx.fillStyle = mg;
      circle(ctx, 0.5, 0.01, rad * 1.8);
      ctx.fill();
      // curling breath wisp
      ctx.save();
      ctx.globalAlpha = Math.min(0.65, charge * 0.8);
      ctx.strokeStyle = typeKey === 'ice' ? '#dffaff' : typeKey === 'poison' ? '#d3ff8a' : '#ffd88a';
      ctx.lineWidth = 0.018;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0.51, 0.008);
      ctx.quadraticCurveTo(0.56, -0.018 - Math.sin(time * 3 + phase) * 0.018, 0.61, 0.006 + Math.sin(time * 2.1 + phase) * 0.02);
      ctx.stroke();
      ctx.restore();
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

    // layered ground shadow: contact core, broad falloff, and raised pedestal depth
    const sh = ctx.createRadialGradient(0.02, 0.05, 0.05, 0.02, 0.05, r * 1.36);
    sh.addColorStop(0, 'rgba(0,0,0,0.55)');
    sh.addColorStop(0.7, 'rgba(0,0,0,0.22)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh;
    ctx.save();
    ctx.translate(0.02, 0.075);
    ctx.scale(1, 0.58);
    circle(ctx, 0.02, 0.05, r * 1.36);
    ctx.fill();
    ctx.restore();

    // small elevated-stone shadow and warm/cool lift at the pedestal edge
    ctx.save();
    ctx.translate(0.035, 0.11);
    ctx.scale(1, 0.28);
    circle(ctx, 0, 0, r * 1.06);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fill();
    ctx.restore();

    const auraA = level >= 3 ? 0.28 : level === 2 ? 0.18 : 0.12;
    const aura = ctx.createRadialGradient(0, 0, r * 0.25, 0, 0, r * 1.55);
    aura.addColorStop(0, hexA(T.color, auraA));
    aura.addColorStop(0.55, hexA(T.color, auraA * 0.42));
    aura.addColorStop(1, hexA(T.color, 0));
    ctx.fillStyle = aura;
    circle(ctx, 0, 0, r * 1.55);
    ctx.fill();

    // fire dragons project a soft animated pool of warmth onto the floor
    if (o.type === 'fire' && !ghost) {
      const flicker = 0.92 + 0.08 * Math.sin(time * 5.2 + phase);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.translate(0, 0.1);
      ctx.scale(1, 0.46);
      const fireFloor = ctx.createRadialGradient(0, 0, 0.04, 0, 0, r * 1.25 * flicker);
      fireFloor.addColorStop(0, 'rgba(255,181,70,0.34)');
      fireFloor.addColorStop(0.55, 'rgba(255,92,28,0.16)');
      fireFloor.addColorStop(1, 'rgba(255,70,20,0)');
      ctx.fillStyle = fireFloor;
      circle(ctx, 0, 0, r * 1.25 * flicker);
      ctx.fill();
      ctx.restore();
    }

    // slowly turning summoning ring beneath the pedestal
    if (!ghost) {
      ctx.save();
      ctx.rotate(time * 0.22 + phase * 0.3);
      ctx.strokeStyle = hexA(T.glow, level >= 3 ? 0.55 : 0.36);
      ctx.lineWidth = 0.022;
      ctx.setLineDash([0.09, 0.075]);
      circle(ctx, 0, 0, r + 0.11);
      ctx.stroke();
      ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const gx = Math.cos(a) * (r + 0.11), gy = Math.sin(a) * (r + 0.11);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(a + Math.PI / 4);
        ctx.fillStyle = hexA(T.glow, 0.55);
        ctx.fillRect(-0.026, -0.026, 0.052, 0.052);
        ctx.restore();
      }
      ctx.restore();
    }

    // stone pedestal with beveled rim and glowing seams
    const pg = ctx.createRadialGradient(-0.11, -0.14, 0.01, 0, 0, r);
    pg.addColorStop(0, '#5a4c74');
    pg.addColorStop(0.4, '#392f4e');
    pg.addColorStop(0.82, '#241c36');
    pg.addColorStop(1, '#120d1c');
    circle(ctx, 0, 0, r);
    ctx.fillStyle = pg;
    ctx.fill();
    ctx.strokeStyle = '#0a0712';
    ctx.lineWidth = 0.05;
    ctx.stroke();
    // top-left bevel glint
    ctx.strokeStyle = 'rgba(228,208,255,0.22)';
    ctx.lineWidth = 0.02;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.9, Math.PI * 1.05, Math.PI * 1.58);
    ctx.stroke();
    // outer rune etching
    ctx.strokeStyle = hexA(T.color, 0.22);
    ctx.lineWidth = 0.014;
    ctx.setLineDash([0.035, 0.06]);
    ctx.lineDashOffset = 0.12;
    circle(ctx, 0, 0, r * 0.95);
    ctx.stroke();
    ctx.setLineDash([]);

    // rune-carved rim with light spilling from the inner well
    ctx.strokeStyle = hexA(T.color, 0.62 + (level >= 3 ? 0.25 : 0));
    ctx.lineWidth = 0.03;
    ctx.setLineDash([0.12, 0.075]);
    ctx.lineDashOffset = 0.08;
    circle(ctx, 0, 0, r * 0.82);
    ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, 0, 0, r * 0.66);
    const well = ctx.createRadialGradient(0, 0, 0.02, 0, 0, r * 0.7);
    well.addColorStop(0, hexA(T.color, level >= 3 ? 0.34 : 0.22));
    well.addColorStop(0.6, '#1c162c');
    well.addColorStop(1, '#120e1d');
    ctx.fillStyle = well;
    ctx.fill();
    ctx.strokeStyle = 'rgba(8,5,14,0.8)';
    ctx.lineWidth = 0.03;
    ctx.stroke();
    // rim studs with highlights
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const sx = Math.cos(a) * r * 0.91, sy = Math.sin(a) * r * 0.91;
      circle(ctx, sx, sy, 0.033);
      ctx.fillStyle = level >= 3 ? '#ffd77a' : level === 2 ? '#c9b28a' : '#746987';
      ctx.fill();
      ctx.strokeStyle = 'rgba(10,6,18,0.75)';
      ctx.lineWidth = 0.014;
      ctx.stroke();
      circle(ctx, sx - 0.01, sy - 0.01, 0.011);
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.fill();
    }
    // carved inner arcane glyphs
    ctx.strokeStyle = hexA(T.glow, 0.26 + level * 0.05);
    ctx.lineWidth = 0.014;
    ctx.setLineDash([0.04, 0.12]);
    ctx.lineDashOffset = time * 0.1;
    circle(ctx, 0, 0, r * 0.56);
    ctx.stroke();
    ctx.setLineDash([]);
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

    // elemental motes drifting around the dragon
    if (!ghost) {
      for (let i = 0; i < 4; i++) {
        const t = (time * (0.28 + i * 0.035) + phase + i * 0.27) % 1;
        const a = time * 0.9 + i * 1.7 + phase;
        const radius = r * (0.4 + t * 0.75);
        const mx = Math.cos(a) * radius;
        const my = -0.08 - t * 0.6 + Math.sin(a * 1.4) * 0.16;
        ctx.globalAlpha = Math.sin(t * Math.PI) * 0.85;
        if (o.type === 'fire') {
          circle(ctx, mx, my, 0.026 * (1 - t * 0.35));
          ctx.fillStyle = '#ffd36c';
          ctx.fill();
          ctx.fillStyle = 'rgba(255,240,190,0.8)';
          circle(ctx, mx, my, 0.012);
          ctx.fill();
        } else if (o.type === 'ice') {
          ctx.save();
          ctx.translate(mx, my);
          ctx.rotate(a * 1.5);
          ctx.beginPath();
          ctx.moveTo(0, -0.032); ctx.lineTo(0.022, 0); ctx.lineTo(0, 0.032); ctx.lineTo(-0.022, 0); ctx.closePath();
          ctx.fillStyle = '#d8fbff';
          ctx.fill();
          ctx.restore();
        } else {
          ctx.strokeStyle = '#c9ff7a';
          ctx.lineWidth = 0.018;
          circle(ctx, mx, my, 0.024);
          ctx.stroke();
          ctx.fillStyle = 'rgba(228,255,186,0.65)';
          circle(ctx, mx - 0.007, my - 0.007, 0.01);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    }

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


  /* =========================================================
     LATE-GAME KNIGHTS & THE GIANT KING
     ========================================================= */

  const KNIGHT_PALETTES = {
    crusader: {
      steelHi: '#ffffff', steelMid: '#c8d8ef', steelLo: '#5c7195', steelDark: '#28344f',
      trim: '#f0c96a', trimHi: '#fff2c2', clothHi: '#3f7bd0', clothMid: '#244a8f', clothLo: '#132b59',
      glow: '#9bd4ff', edge: '#dfeeff'
    },
    templar: {
      steelHi: '#fff3df', steelMid: '#e0c59c', steelLo: '#8a6038', steelDark: '#402818',
      trim: '#ffd05e', trimHi: '#fff2c2', clothHi: '#d94b3f', clothMid: '#9c272d', clothLo: '#54131e',
      glow: '#ffb36b', edge: '#ffe2c4'
    },
    blackguard: {
      steelHi: '#b3a4d6', steelMid: '#5b4f7c', steelLo: '#2a2340', steelDark: '#110c1e',
      trim: '#c79bff', trimHi: '#ead6ff', clothHi: '#432a6c', clothMid: '#2a1746', clothLo: '#120a22',
      glow: '#b681ff', edge: '#7f5ac9'
    },
    boss: {
      steelHi: '#ffe0ad', steelMid: '#9d6e3f', steelLo: '#4d2c23', steelDark: '#1d0f14',
      trim: '#ffcf5a', trimHi: '#fff2b0', clothHi: '#b12b31', clothMid: '#701720', clothLo: '#360a15',
      glow: '#ff7b3d', edge: '#ffb347'
    }
  };

  function knightShieldPath(ctx, kind) {
    if (kind === 'crusader') {
      // tall tower shield with slightly rounded corners
      ctx.beginPath();
      ctx.moveTo(-0.105, -0.135);
      ctx.quadraticCurveTo(0, -0.165, 0.105, -0.135);
      ctx.lineTo(0.11, 0.055);
      ctx.quadraticCurveTo(0.085, 0.135, 0, 0.165);
      ctx.quadraticCurveTo(-0.085, 0.135, -0.11, 0.055);
      ctx.closePath();
    } else if (kind === 'templar') {
      // classic heater shield
      ctx.beginPath();
      ctx.moveTo(-0.1, -0.14);
      ctx.quadraticCurveTo(0, -0.17, 0.1, -0.14);
      ctx.lineTo(0.095, 0.015);
      ctx.quadraticCurveTo(0.075, 0.095, 0, 0.16);
      ctx.quadraticCurveTo(-0.075, 0.095, -0.095, 0.015);
      ctx.closePath();
    } else if (kind === 'blackguard') {
      // jagged obsidian tower shield
      ctx.beginPath();
      ctx.moveTo(-0.115, -0.15);
      ctx.lineTo(0, -0.17);
      ctx.lineTo(0.115, -0.15);
      ctx.lineTo(0.125, -0.035);
      ctx.lineTo(0.07, 0.01);
      ctx.lineTo(0.115, 0.085);
      ctx.lineTo(0.035, 0.14);
      ctx.lineTo(0, 0.185);
      ctx.lineTo(-0.035, 0.14);
      ctx.lineTo(-0.115, 0.085);
      ctx.lineTo(-0.07, 0.01);
      ctx.lineTo(-0.125, -0.035);
      ctx.closePath();
    } else {
      // colossal boss shield with flared rim
      ctx.beginPath();
      ctx.moveTo(-0.15, -0.17);
      ctx.quadraticCurveTo(0, -0.215, 0.15, -0.17);
      ctx.lineTo(0.165, -0.01);
      ctx.quadraticCurveTo(0.16, 0.135, 0.075, 0.2);
      ctx.lineTo(0, 0.245);
      ctx.lineTo(-0.075, 0.2);
      ctx.quadraticCurveTo(-0.16, 0.135, -0.165, -0.01);
      ctx.closePath();
    }
  }

  function drawKnightShield(ctx, kind, P, o) {
    const boss = kind === 'boss';
    const shx = boss ? 0.03 : 0.028, shy = boss ? -0.235 : -0.21;
    ctx.save();
    ctx.translate(shx, shy);
    ctx.rotate(-0.13 + Math.sin((o.walk || 0) * 2) * 0.015);
    if (boss) ctx.scale(1.08, 1.08);

    // outer dark silhouette
    knightShieldPath(ctx, kind);
    ctx.fillStyle = P.steelDark;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = boss ? 0.044 : 0.034;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // metal rim
    knightShieldPath(ctx, kind);
    ctx.fillStyle = P.steelLo;
    ctx.fill();
    const rim = ctx.createLinearGradient(-0.12, -0.16, 0.12, 0.17);
    rim.addColorStop(0, P.trimHi);
    rim.addColorStop(0.35, P.trim);
    rim.addColorStop(0.7, P.steelMid);
    rim.addColorStop(1, P.steelDark);
    ctx.strokeStyle = rim;
    ctx.lineWidth = boss ? 0.036 : 0.027;
    ctx.stroke();

    // inner face
    ctx.save();
    ctx.scale(0.79, 0.8);
    knightShieldPath(ctx, kind);
    const face = ctx.createRadialGradient(-0.03, -0.05, 0.015, 0, 0.02, 0.22);
    if (kind === 'crusader') {
      face.addColorStop(0, '#6ea4ee'); face.addColorStop(0.55, P.clothMid); face.addColorStop(1, P.clothLo);
    } else if (kind === 'templar') {
      face.addColorStop(0, '#fffaf0'); face.addColorStop(0.65, '#e8dcc4'); face.addColorStop(1, '#9a8a6c');
    } else if (kind === 'blackguard') {
      face.addColorStop(0, '#4b3678'); face.addColorStop(0.5, '#241640'); face.addColorStop(1, '#0c0718');
    } else {
      face.addColorStop(0, '#8a2630'); face.addColorStop(0.5, '#52121c'); face.addColorStop(1, '#1e0710');
    }
    ctx.fillStyle = face;
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,8,22,0.8)';
    ctx.lineWidth = 0.022;
    ctx.stroke();

    // heraldry
    ctx.save();
    ctx.translate(0, 0);
    if (kind === 'crusader') {
      // radiant sunburst
      ctx.fillStyle = P.trim;
      starPath(ctx, 0, -0.005, 0.075, 8, 0.45, 0.39);
      ctx.fill();
      ctx.strokeStyle = 'rgba(45,25,8,0.65)';
      ctx.lineWidth = 0.01;
      ctx.stroke();
      circle(ctx, 0, -0.005, 0.036);
      ctx.fillStyle = P.trimHi;
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,55,12,0.7)';
      ctx.lineWidth = 0.009;
      ctx.stroke();
      circle(ctx, 0, -0.005, 0.018);
      ctx.fillStyle = P.clothMid;
      ctx.fill();
    } else if (kind === 'templar') {
      // crimson cross
      rr(ctx, -0.022, -0.115, 0.044, 0.23, 0.01);
      ctx.fillStyle = P.clothMid;
      ctx.fill();
      rr(ctx, -0.095, -0.03, 0.19, 0.044, 0.01);
      ctx.fill();
      ctx.strokeStyle = 'rgba(50,12,16,0.55)';
      ctx.lineWidth = 0.008;
      ctx.strokeRect(-0.022, -0.115, 0.044, 0.23);
    } else if (kind === 'blackguard') {
      // watchful violet eye sigil
      ctx.beginPath();
      ctx.moveTo(-0.105, 0);
      ctx.quadraticCurveTo(0, -0.085, 0.105, 0);
      ctx.quadraticCurveTo(0, 0.085, -0.105, 0);
      ctx.closePath();
      ctx.fillStyle = 'rgba(196,156,255,0.2)';
      ctx.fill();
      ctx.strokeStyle = P.trim;
      ctx.lineWidth = 0.018;
      ctx.stroke();
      circle(ctx, 0, 0, 0.036);
      ctx.fillStyle = P.trimHi;
      ctx.fill();
      ctx.strokeStyle = P.glow;
      ctx.lineWidth = 0.016;
      ctx.stroke();
      ctx.fillStyle = '#1a1030';
      ellipsePath(ctx, 0, 0, 0.012, 0.03, 0);
      ctx.fill();
      // crown-like shards above
      for (const sx of [-0.055, 0, 0.055]) {
        ctx.beginPath();
        ctx.moveTo(sx - 0.018, -0.105);
        ctx.lineTo(sx, -0.155);
        ctx.lineTo(sx + 0.018, -0.105);
        ctx.closePath();
        ctx.fillStyle = P.trim;
        ctx.fill();
      }
    } else {
      // royal flaming crown
      ctx.fillStyle = P.trim;
      ctx.beginPath();
      ctx.moveTo(-0.09, 0.065);
      ctx.lineTo(-0.105, -0.025);
      ctx.lineTo(-0.045, 0.015);
      ctx.lineTo(0, -0.075);
      ctx.lineTo(0.045, 0.015);
      ctx.lineTo(0.105, -0.025);
      ctx.lineTo(0.09, 0.065);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(45,18,6,0.7)';
      ctx.lineWidth = 0.012;
      ctx.stroke();
      rr(ctx, -0.09, 0.055, 0.18, 0.042, 0.012);
      ctx.fillStyle = P.trimHi;
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,25,8,0.65)';
      ctx.lineWidth = 0.011;
      ctx.stroke();
      // ember gem
      circle(ctx, 0, 0.076, 0.022);
      ctx.fillStyle = P.glow;
      ctx.fill();
      ctx.strokeStyle = P.trimHi;
      ctx.lineWidth = 0.009;
      ctx.stroke();
      for (const sx of [-0.105, 0.105]) {
        starPath(ctx, sx, -0.02, 0.03, 4, 0.32, 0.2);
        ctx.fillStyle = P.trimHi;
        ctx.fill();
      }
    }
    ctx.restore();

    // rivets around the rim
    const rivets = kind === 'boss' ? [[-0.125, -0.12], [0.125, -0.12], [-0.14, 0.02], [0.14, 0.02], [-0.07, 0.16], [0.07, 0.16]] : [[-0.095, -0.115], [0.095, -0.115], [-0.1, 0.015], [0.1, 0.015], [0, 0.14]];
    for (const [rx, ry] of rivets) {
      circle(ctx, rx, ry, boss ? 0.014 : 0.011);
      ctx.fillStyle = P.trimHi;
      ctx.fill();
      ctx.strokeStyle = 'rgba(35,18,8,0.7)';
      ctx.lineWidth = 0.007;
      ctx.stroke();
    }
    ctx.restore();

    // rim glint
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 0.014;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, boss ? 0.145 : 0.12, Math.PI * 1.06, Math.PI * 1.46);
    ctx.stroke();
    ctx.restore();
  }

  function drawKnightWeapon(ctx, kind, P, o) {
    const boss = kind === 'boss';
    const t = o.time || 0;
    const stride = Math.sin((o.walk || 0) * 2);
    ctx.save();
    ctx.translate(0.02, 0.185);
    ctx.rotate(0.02 + stride * 0.025);

    if (kind === 'crusader') {
      // flanged warhammer
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.055;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.08, 0); ctx.lineTo(0.27, 0); ctx.stroke();
      const shaft = ctx.createLinearGradient(0, -0.02, 0, 0.02);
      shaft.addColorStop(0, P.steelHi); shaft.addColorStop(0.55, P.steelMid); shaft.addColorStop(1, P.steelLo);
      ctx.strokeStyle = shaft;
      ctx.lineWidth = 0.027;
      ctx.beginPath(); ctx.moveTo(-0.08, 0); ctx.lineTo(0.27, 0); ctx.stroke();
      ctx.fillStyle = P.trim;
      rr(ctx, -0.085, -0.035, 0.035, 0.07, 0.012); ctx.fill();
      // hammer head
      rr(ctx, 0.245, -0.075, 0.085, 0.15, 0.022);
      const hg = ctx.createLinearGradient(0.25, -0.075, 0.33, 0.075);
      hg.addColorStop(0, P.steelHi); hg.addColorStop(0.45, P.steelMid); hg.addColorStop(1, P.steelLo);
      ctx.fillStyle = hg; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.03; ctx.stroke();
      // flanges
      ctx.fillStyle = P.trim;
      for (const sy of [-0.085, 0.085]) {
        ctx.beginPath();
        ctx.moveTo(0.26, sy); ctx.lineTo(0.33, sy * 1.2); ctx.lineTo(0.30, sy * 0.88);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(45,25,10,0.65)'; ctx.lineWidth = 0.012; ctx.stroke();
      }
      circle(ctx, 0.288, 0, 0.022);
      ctx.fillStyle = '#ffe7a8'; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.012; ctx.stroke();
      // gauntlet gripping
      circle(ctx, 0.015, 0, 0.045);
      ctx.fillStyle = P.steelMid; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.024; ctx.stroke();
    } else if (kind === 'templar') {
      // long knight's lance with crimson pennant
      const lg = ctx.createLinearGradient(0, -0.025, 0, 0.025);
      lg.addColorStop(0, P.steelHi); lg.addColorStop(0.5, '#e6d6b8'); lg.addColorStop(1, P.steelLo);
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-0.14, -0.02); ctx.lineTo(0.36, -0.012); ctx.lineTo(0.48, 0); ctx.lineTo(0.36, 0.012); ctx.lineTo(-0.14, 0.02);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.026; ctx.lineJoin = 'round'; ctx.stroke();
      // vamplate hand guard
      ellipsePath(ctx, 0.085, 0, 0.062, 0.034, 0);
      ctx.fillStyle = P.trim; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.022; ctx.stroke();
      circle(ctx, 0.085, 0, 0.017);
      ctx.fillStyle = P.glow; ctx.fill();
      // pennant
      const wave = Math.sin(t * 6 + 1) * 0.02;
      ctx.beginPath();
      ctx.moveTo(0.12, -0.018);
      ctx.quadraticCurveTo(0.19, -0.075 - wave, 0.27, -0.04 + wave);
      ctx.lineTo(0.24, -0.012);
      ctx.lineTo(0.27, 0.012 - wave);
      ctx.quadraticCurveTo(0.19, 0.018, 0.12, 0.018);
      ctx.closePath();
      ctx.fillStyle = P.clothMid; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.018; ctx.stroke();
      // gauntlet
      circle(ctx, 0.0, 0, 0.042);
      ctx.fillStyle = P.steelMid; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.022; ctx.stroke();
    } else {
      // greatsword for blackguard and boss
      const len = boss ? 0.52 : 0.42;
      const wid = boss ? 0.075 : 0.055;
      ctx.rotate(-(boss ? 0.06 : 0.09));
      // blade
      ctx.beginPath();
      ctx.moveTo(0.0, -wid * 0.45);
      ctx.lineTo(len * 0.72, -wid);
      ctx.lineTo(len, 0);
      ctx.lineTo(len * 0.72, wid);
      ctx.lineTo(0.0, wid * 0.45);
      ctx.closePath();
      const bladeG = ctx.createLinearGradient(0, -wid, len * 0.4, wid);
      if (boss) {
        bladeG.addColorStop(0, '#fff1c2'); bladeG.addColorStop(0.35, '#ffb347'); bladeG.addColorStop(0.7, '#a13a2c'); bladeG.addColorStop(1, '#3a1018');
      } else {
        bladeG.addColorStop(0, '#cbb8ff'); bladeG.addColorStop(0.4, '#6c5599'); bladeG.addColorStop(0.78, '#2c2245'); bladeG.addColorStop(1, '#120c20');
      }
      ctx.fillStyle = bladeG; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = boss ? 0.036 : 0.03; ctx.lineJoin = 'round'; ctx.stroke();
      // fuller rune line
      ctx.strokeStyle = boss ? 'rgba(255,226,150,0.85)' : 'rgba(210,178,255,0.8)';
      ctx.lineWidth = 0.016;
      ctx.beginPath(); ctx.moveTo(0.02, 0); ctx.lineTo(len * 0.78, 0); ctx.stroke();
      // jagged notches on blackguard
      if (!boss) {
        ctx.fillStyle = P.steelDark;
        for (let i = 0; i < 3; i++) {
          const nx = 0.09 + i * 0.095;
          ctx.beginPath();
          ctx.moveTo(nx, -wid); ctx.lineTo(nx + 0.03, -wid - 0.038); ctx.lineTo(nx + 0.045, -wid); ctx.closePath(); ctx.fill();
        }
      } else {
        // blazing edge
        const pulse = 0.7 + 0.3 * Math.sin(t * 7.5 + 0.5);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const glow = ctx.createLinearGradient(0.05, 0, len, 0);
        glow.addColorStop(0, 'rgba(255,120,40,0)');
        glow.addColorStop(0.45, `rgba(255,140,50,${0.55 * pulse})`);
        glow.addColorStop(1, 'rgba(255,220,120,0.85)');
        ctx.strokeStyle = glow; ctx.lineWidth = 0.05; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(0.06, -wid * 1.05); ctx.lineTo(len * 0.72, -wid * 1.15); ctx.lineTo(len * 1.02, 0);
        ctx.lineTo(len * 0.72, wid * 1.15); ctx.lineTo(0.06, wid * 1.05);
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < 3; i++) {
          const fx = len * (0.35 + i * 0.18);
          const fy = Math.sin(t * 9 + i * 2.1) * 0.02;
          const fg = 0.1 + 0.06 * Math.sin(t * 11 + i);
          ctx.fillStyle = `rgba(255,${150 + i * 22},60,${0.7 * pulse})`;
          starPath(ctx, fx, fy, fg, 4, 0.35, t * 2 + i);
          ctx.fill();
        }
      }
      // crossguard
      rr(ctx, -0.025, -0.095, 0.048, 0.19, 0.018);
      const cg = ctx.createLinearGradient(-0.025, -0.095, 0.023, 0.095);
      cg.addColorStop(0, P.trimHi); cg.addColorStop(0.5, P.trim); cg.addColorStop(1, P.steelLo);
      ctx.fillStyle = cg; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.024; ctx.stroke();
      circle(ctx, 0.0, 0, 0.02);
      ctx.fillStyle = P.glow; ctx.fill();
      // grip
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.046; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.13, 0); ctx.lineTo(-0.02, 0); ctx.stroke();
      ctx.strokeStyle = P.clothLo; ctx.lineWidth = 0.028;
      ctx.beginPath(); ctx.moveTo(-0.13, 0); ctx.lineTo(-0.02, 0); ctx.stroke();
      // gauntlet gripping
      circle(ctx, -0.075, 0, 0.042);
      ctx.fillStyle = P.steelMid; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.022; ctx.stroke();
    }
    ctx.restore();
  }

  function drawKnightVariant(ctx, o, kind) {
    const P = KNIGHT_PALETTES[kind];
    const boss = kind === 'boss';
    const walk = o.walk || 0;
    const time = o.time || 0;
    const strideA = Math.sin(walk * 2.0);
    const strideB = -strideA;
    const flick = Math.sin(walk * 2.0 + 0.7) * 0.035;
    const big = boss ? 1.14 : 1;

    ctx.save();
    ctx.scale(big, big);

    /* ---- cape ---- */
    const capeLen = boss ? 0.58 : kind === 'templar' ? 0.44 : 0.42;
    const capeW = boss ? 0.33 : 0.29;
    const ragged = kind === 'blackguard' || boss;
    ctx.beginPath();
    ctx.moveTo(-0.015, -0.14);
    ctx.bezierCurveTo(-0.12, -0.27 - flick, -0.3, -capeW - flick * 1.5, -capeLen, -0.17 - flick * 1.2);
    if (ragged) {
      ctx.lineTo(-capeLen + 0.07, -0.09);
      ctx.lineTo(-capeLen + 0.015, -0.015);
      ctx.lineTo(-capeLen + 0.075, 0.055);
      ctx.lineTo(-capeLen + 0.02, 0.125);
      ctx.lineTo(-capeLen + 0.06, 0.19 + flick * 0.8);
    } else {
      ctx.quadraticCurveTo(-0.35, -0.06 - flick * 0.3, -0.4, 0.02);
      ctx.quadraticCurveTo(-0.35, 0.1 + flick * 0.4, -capeLen, 0.18 + flick * 1.2);
    }
    ctx.bezierCurveTo(-0.28, 0.31 + flick * 1.4, -0.12, 0.28 + flick, -0.015, 0.14);
    ctx.closePath();
    const capeG = ctx.createLinearGradient(0.0, -0.24, -capeLen, 0.22);
    capeG.addColorStop(0, P.clothHi);
    capeG.addColorStop(0.42, P.clothMid);
    capeG.addColorStop(1, P.clothLo);
    ctx.fillStyle = capeG;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = boss ? 0.046 : 0.038;
    ctx.lineJoin = 'round';
    ctx.stroke();
    // cape folds and trim
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(10,4,16,0.36)';
    ctx.lineWidth = 0.026;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-0.03, -0.11 + i * 0.095);
      ctx.quadraticCurveTo(-0.2, -0.13 + i * 0.09 + flick * 0.6, -capeLen + 0.04, -0.16 + i * 0.1);
      ctx.stroke();
    }
    ctx.strokeStyle = hexA(P.trim, 0.55);
    ctx.lineWidth = boss ? 0.032 : 0.023;
    ctx.beginPath();
    ctx.moveTo(-0.05, -0.135);
    ctx.quadraticCurveTo(-0.22, -0.255 - flick, -capeLen + 0.02, -0.165 - flick);
    ctx.moveTo(-0.05, 0.135);
    ctx.quadraticCurveTo(-0.22, 0.255 + flick, -capeLen + 0.02, 0.165 + flick);
    ctx.stroke();
    if (boss) {
      // gold royal border
      ctx.strokeStyle = P.trim;
      ctx.lineWidth = 0.014;
      ctx.beginPath();
      ctx.moveTo(-0.04, -0.152);
      ctx.quadraticCurveTo(-0.24, -0.285 - flick, -capeLen + 0.015, -0.18 - flick);
      ctx.stroke();
    }
    ctx.restore();

    /* ---- armoured legs ---- */
    for (const s of [-1, 1]) {
      const stride = s > 0 ? strideA : strideB;
      ctx.save();
      ctx.translate(-0.035 + stride * 0.045, s * (boss ? 0.115 : 0.102));
      ctx.rotate(stride * 0.16);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = boss ? 0.1 : 0.082;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.03, 0); ctx.lineTo(0.055, 0); ctx.stroke();
      ctx.strokeStyle = P.steelDark;
      ctx.lineWidth = boss ? 0.07 : 0.056;
      ctx.beginPath(); ctx.moveTo(-0.03, 0); ctx.lineTo(0.055, 0); ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.068;
      ctx.beginPath(); ctx.moveTo(0.0, 0); ctx.lineTo(0.07, 0); ctx.stroke();
      const legG = ctx.createLinearGradient(0, -0.03, 0, 0.03);
      legG.addColorStop(0, P.steelHi);
      legG.addColorStop(0.55, P.steelMid);
      legG.addColorStop(1, P.steelLo);
      ctx.strokeStyle = legG;
      ctx.lineWidth = 0.042;
      ctx.beginPath(); ctx.moveTo(0.0, 0); ctx.lineTo(0.07, 0); ctx.stroke();
      // sabaton
      ellipsePath(ctx, 0.088 + stride * 0.025, 0, 0.058, 0.045, 0);
      ctx.fillStyle = P.steelDark;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.028;
      ctx.stroke();
      ctx.fillStyle = hexA(P.steelMid, 0.65);
      ellipsePath(ctx, 0.096 + stride * 0.025, 0, 0.032, 0.023, 0);
      ctx.fill();
      // knee plate
      circle(ctx, 0.018, 0, 0.034);
      ctx.fillStyle = P.steelMid;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.02;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      circle(ctx, 0.011, -0.01, 0.011);
      ctx.fill();
      if (kind === 'templar') {
        // pointed gold knee spur
        ctx.beginPath();
        ctx.moveTo(0.038, -0.024); ctx.lineTo(0.082, 0); ctx.lineTo(0.038, 0.024); ctx.closePath();
        ctx.fillStyle = P.trim; ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.014; ctx.stroke();
      }
      ctx.restore();
    }

    /* ---- torso / tabard / cuirass ---- */
    ellipsePath(ctx, -0.01, 0, 0.175, 0.175, 0);
    const tunic = ctx.createRadialGradient(-0.065, -0.07, 0.02, -0.01, 0, 0.22);
    tunic.addColorStop(0, P.clothHi);
    tunic.addColorStop(0.55, P.clothMid);
    tunic.addColorStop(1, P.clothLo);
    ctx.fillStyle = tunic;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = boss ? 0.046 : 0.038;
    ctx.stroke();

    // chainmail skirt
    ctx.save();
    ellipsePath(ctx, -0.015, 0, 0.173, 0.173, 0);
    ctx.clip();
    ctx.strokeStyle = hexA(P.steelHi, 0.3);
    ctx.lineWidth = 0.013;
    for (let r = 0; r < 4; r++) {
      for (let i = 0; i < 9; i++) {
        const cx = -0.155 + i * 0.037 + (r % 2) * 0.018;
        const cy = Math.sin((cx + 0.02) * 9.5) * 0.09 + (r - 1.5) * 0.048;
        if (Math.abs(cy) > 0.15) continue;
        ctx.beginPath();
        ctx.arc(cx, cy, 0.016, 0.15, Math.PI - 0.15);
        ctx.stroke();
      }
    }
    ctx.restore();

    // tabard
    ctx.beginPath();
    ctx.moveTo(-0.08, -0.058);
    ctx.lineTo(0.095, -0.066);
    ctx.lineTo(0.125, 0);
    ctx.lineTo(0.095, 0.066);
    ctx.lineTo(-0.08, 0.058);
    ctx.closePath();
    const tabG = ctx.createLinearGradient(-0.08, -0.06, 0.12, 0.06);
    if (kind === 'templar') {
      tabG.addColorStop(0, '#fffaf0'); tabG.addColorStop(1, '#c9bfa8');
    } else if (kind === 'blackguard') {
      tabG.addColorStop(0, '#523a80'); tabG.addColorStop(1, '#1a102e');
    } else if (kind === 'boss') {
      tabG.addColorStop(0, '#7d2028'); tabG.addColorStop(1, '#2c0810');
    } else {
      tabG.addColorStop(0, '#3c76c4'); tabG.addColorStop(1, '#142d59');
    }
    ctx.fillStyle = tabG;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.026;
    ctx.stroke();
    // tabard heraldry
    if (kind === 'crusader') {
      ctx.strokeStyle = P.trim; ctx.lineWidth = 0.02; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.03, -0.045); ctx.lineTo(0.02, 0); ctx.lineTo(-0.03, 0.045); ctx.stroke();
      starPath(ctx, 0.06, 0, 0.028, 8, 0.45, 0.39);
      ctx.fillStyle = P.trim; ctx.fill();
    } else if (kind === 'templar') {
      rr(ctx, 0.015, -0.056, 0.028, 0.112, 0.006);
      ctx.fillStyle = P.clothMid; ctx.fill();
      rr(ctx, -0.035, -0.017, 0.13, 0.034, 0.006);
      ctx.fill();
    } else if (kind === 'blackguard') {
      ctx.beginPath();
      ctx.moveTo(-0.04, 0); ctx.quadraticCurveTo(0.025, -0.055, 0.095, 0); ctx.quadraticCurveTo(0.025, 0.055, -0.04, 0);
      ctx.closePath();
      ctx.strokeStyle = P.trim; ctx.lineWidth = 0.016; ctx.stroke();
      circle(ctx, 0.03, 0, 0.02);
      ctx.fillStyle = P.glow; ctx.fill();
    } else {
      // boss emblem: blazing crown
      ctx.fillStyle = P.trim;
      ctx.beginPath();
      ctx.moveTo(-0.026, 0.04); ctx.lineTo(-0.038, -0.03); ctx.lineTo(-0.004, -0.004);
      ctx.lineTo(0.022, -0.046); ctx.lineTo(0.048, -0.004); ctx.lineTo(0.082, -0.03);
      ctx.lineTo(0.07, 0.04); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(45,20,6,0.7)'; ctx.lineWidth = 0.012; ctx.stroke();
      circle(ctx, 0.023, 0.02, 0.016);
      ctx.fillStyle = P.glow; ctx.fill();
    }

    // polished cuirass
    ellipsePath(ctx, 0.058, 0, boss ? 0.115 : 0.106, boss ? 0.132 : 0.12, 0);
    const cg = ctx.createLinearGradient(0.0, -0.115, 0.15, 0.105);
    cg.addColorStop(0, P.steelHi);
    cg.addColorStop(0.35, P.steelMid);
    cg.addColorStop(0.78, P.steelLo);
    cg.addColorStop(1, P.steelDark);
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = boss ? 0.038 : 0.032;
    ctx.stroke();
    // breastplate ridge + shading
    ctx.strokeStyle = 'rgba(255,255,255,0.56)';
    ctx.lineWidth = 0.018;
    ctx.beginPath();
    ctx.moveTo(0.03, 0); ctx.quadraticCurveTo(0.09, -0.008, 0.148, 0);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(16,8,24,0.28)';
    ctx.lineWidth = 0.014;
    ctx.beginPath();
    ctx.moveTo(0.036, 0.032); ctx.quadraticCurveTo(0.092, 0.03, 0.145, 0.022);
    ctx.stroke();
    // collar trim
    ctx.strokeStyle = P.trim;
    ctx.lineWidth = 0.024;
    ctx.beginPath(); ctx.arc(0.025, 0, 0.106, -1.02, 1.02); ctx.stroke();
    ctx.strokeStyle = P.trimHi;
    ctx.lineWidth = 0.01;
    ctx.beginPath(); ctx.arc(0.02, 0, 0.106, -0.9, 0.9); ctx.stroke();
    // rivets
    for (const [rx, ry] of [[0.04, -0.078], [0.04, 0.078], [0.116, -0.05], [0.116, 0.05]]) {
      circle(ctx, rx, ry, 0.013);
      ctx.fillStyle = P.trimHi; ctx.fill();
      ctx.strokeStyle = 'rgba(35,18,8,0.65)'; ctx.lineWidth = 0.009; ctx.stroke();
    }
    if (boss) {
      // glowing ember cracks across the breastplate
      ctx.strokeStyle = `rgba(255,130,50,${0.55 + 0.25 * Math.sin(time * 5)})`;
      ctx.lineWidth = 0.012;
      ctx.beginPath();
      ctx.moveTo(0.03, -0.045); ctx.lineTo(0.08, -0.02); ctx.lineTo(0.07, 0.025); ctx.lineTo(0.12, 0.05);
      ctx.moveTo(0.08, -0.02); ctx.lineTo(0.11, -0.055);
      ctx.stroke();
    }

    // belt and buckle
    ctx.strokeStyle = '#24151a';
    ctx.lineWidth = boss ? 0.056 : 0.048;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(-0.02, -0.14);
    ctx.quadraticCurveTo(-0.05, 0, -0.02, 0.14);
    ctx.stroke();
    rr(ctx, -0.067, -0.038, boss ? 0.09 : 0.08, boss ? 0.076 : 0.07, 0.016);
    ctx.fillStyle = P.trim; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.024; ctx.stroke();
    ctx.fillStyle = '#3a1820';
    rr(ctx, -0.053, -0.025, 0.055, 0.05, 0.01); ctx.fill();
    ctx.fillStyle = P.trimHi;
    circle(ctx, -0.04, 0, 0.013); ctx.fill();

    /* ---- pauldrons ---- */
    for (const s of [-1, 1]) {
      const py = s * (boss ? 0.19 : 0.178);
      if (kind === 'crusader' || kind === 'templar') {
        // layered round pauldrons
        circle(ctx, -0.004, py + s * 0.014, boss ? 0.095 : 0.085);
        ctx.fillStyle = P.steelLo; ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.03; ctx.stroke();
        circle(ctx, 0.002, py, boss ? 0.083 : 0.075);
        const sg = ctx.createRadialGradient(-0.024, py - 0.025, 0.01, 0.004, py, 0.09);
        sg.addColorStop(0, P.steelHi); sg.addColorStop(0.5, P.steelMid); sg.addColorStop(1, P.steelLo);
        ctx.fillStyle = sg; ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.028; ctx.stroke();
        ctx.strokeStyle = P.trim; ctx.lineWidth = 0.016;
        ctx.beginPath();
        ctx.arc(0.002, py, 0.058, s > 0 ? 0.15 : Math.PI - 0.15, s > 0 ? Math.PI - 0.15 : Math.PI + 0.15, s < 0);
        ctx.stroke();
        if (kind === 'crusader') {
          // small upright crest fin on the pauldron
          ctx.beginPath();
          ctx.moveTo(-0.03, py - s * 0.03);
          ctx.lineTo(-0.075, py - s * 0.075);
          ctx.lineTo(0.018, py - s * 0.052);
          ctx.closePath();
          ctx.fillStyle = P.trim; ctx.fill();
          ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.018; ctx.stroke();
        }
      } else {
        // jagged obsidian / royal spiked pauldrons
        ctx.beginPath();
        ctx.moveTo(-0.095, py - s * 0.02);
        ctx.quadraticCurveTo(-0.02, py - s * 0.115, 0.085, py - s * 0.015);
        ctx.quadraticCurveTo(0.045, py + s * 0.07, -0.03, py + s * 0.065);
        ctx.closePath();
        const sg = ctx.createLinearGradient(-0.08, py - s * 0.08, 0.07, py + s * 0.07);
        sg.addColorStop(0, P.steelHi); sg.addColorStop(0.4, P.steelMid); sg.addColorStop(1, P.steelDark);
        ctx.fillStyle = sg; ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.034; ctx.stroke();
        // outward spike
        ctx.beginPath();
        ctx.moveTo(-0.02, py - s * 0.055);
        ctx.lineTo(-0.06, py - s * (boss ? 0.17 : 0.145));
        ctx.lineTo(0.04, py - s * 0.06);
        ctx.closePath();
        ctx.fillStyle = boss ? P.trim : P.steelLo; ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.022; ctx.stroke();
        ctx.strokeStyle = boss ? P.trimHi : P.trim; ctx.lineWidth = 0.014;
        ctx.beginPath(); ctx.arc(0.002, py, 0.055, s > 0 ? 0.2 : Math.PI - 0.2, s > 0 ? Math.PI - 0.2 : Math.PI + 0.2, s < 0); ctx.stroke();
        if (boss) {
          // ember gem in each pauldron
          circle(ctx, 0.012, py, 0.018);
          ctx.fillStyle = P.glow; ctx.fill();
          ctx.strokeStyle = P.trimHi; ctx.lineWidth = 0.01; ctx.stroke();
        }
      }
    }

    /* ---- shield & weapon ---- */
    drawKnightShield(ctx, kind, P, o);
    drawKnightWeapon(ctx, kind, P, o);

    /* ---- helmet variants ---- */
    // neck gorget
    ellipsePath(ctx, 0.082, 0, 0.088, 0.108, 0);
    ctx.fillStyle = P.steelLo; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.032; ctx.stroke();
    ctx.strokeStyle = P.trim; ctx.lineWidth = 0.016;
    ctx.beginPath(); ctx.arc(0.08, 0, 0.083, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke();

    if (kind === 'crusader') {
      // bucket great helm with cross visor and blue plume
      // plume
      ctx.beginPath();
      ctx.moveTo(0.1, -0.02);
      ctx.bezierCurveTo(0.07, -0.12, -0.02, -0.19 - flick, -0.13, -0.17 - flick * 1.5);
      ctx.bezierCurveTo(-0.06, -0.1 - flick, 0.02, -0.055, 0.06, 0.015);
      ctx.closePath();
      const pg = ctx.createLinearGradient(0.09, -0.05, -0.12, -0.17);
      pg.addColorStop(0, '#9fd0ff'); pg.addColorStop(0.5, '#3f7bd0'); pg.addColorStop(1, '#18356b');
      ctx.fillStyle = pg; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.03; ctx.stroke();
      ctx.strokeStyle = 'rgba(230,246,255,0.55)'; ctx.lineWidth = 0.013;
      ctx.beginPath(); ctx.moveTo(0.08, -0.04); ctx.quadraticCurveTo(0.01, -0.12 - flick, -0.09, -0.15 - flick); ctx.stroke();
      // great helm dome
      rr(ctx, 0.058, -0.108, 0.155, 0.216, 0.075);
      const hg = ctx.createRadialGradient(0.085, -0.04, 0.012, 0.135, 0, 0.15);
      hg.addColorStop(0, P.steelHi); hg.addColorStop(0.4, P.steelMid); hg.addColorStop(0.85, P.steelLo); hg.addColorStop(1, P.steelDark);
      ctx.fillStyle = hg; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.036; ctx.stroke();
      // flat top ridge
      ctx.strokeStyle = P.trim; ctx.lineWidth = 0.024; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0.075, 0); ctx.lineTo(0.21, 0); ctx.stroke();
      ctx.strokeStyle = P.trimHi; ctx.lineWidth = 0.01;
      ctx.beginPath(); ctx.moveTo(0.08, 0); ctx.lineTo(0.205, 0); ctx.stroke();
      // visor slit
      rr(ctx, 0.14, -0.07, 0.062, 0.14, 0.022);
      ctx.fillStyle = '#0e1420'; ctx.fill();
      ctx.strokeStyle = hexA(P.steelMid, 0.85); ctx.lineWidth = 0.018; ctx.stroke();
      // cross-shaped visor bars
      ctx.strokeStyle = P.steelMid; ctx.lineWidth = 0.016;
      ctx.beginPath(); ctx.moveTo(0.171, -0.07); ctx.lineTo(0.171, 0.07); ctx.stroke();
      ctx.fillStyle = P.glow;
      circle(ctx, 0.176, -0.032, 0.012); ctx.fill();
      circle(ctx, 0.176, 0.032, 0.012); ctx.fill();
      // gold rivets
      for (const [hx, hy] of [[0.08, -0.088], [0.08, 0.088], [0.178, -0.094], [0.178, 0.094]]) {
        circle(ctx, hx, hy, 0.012); ctx.fillStyle = P.trimHi; ctx.fill();
        ctx.strokeStyle = 'rgba(30,18,10,0.65)'; ctx.lineWidth = 0.008; ctx.stroke();
      }
    } else if (kind === 'templar') {
      // crested sallet with pointed crown and crimson plume
      ctx.beginPath();
      ctx.moveTo(0.09, -0.02);
      ctx.bezierCurveTo(0.045, -0.13, -0.035, -0.18 - flick, -0.15, -0.16 - flick * 1.5);
      ctx.bezierCurveTo(-0.07, -0.095 - flick, 0.0, -0.045, 0.05, 0.02);
      ctx.closePath();
      const pg = ctx.createLinearGradient(0.08, -0.05, -0.14, -0.16);
      pg.addColorStop(0, '#ff8c6e'); pg.addColorStop(0.5, '#d94b3f'); pg.addColorStop(1, '#6e1b24');
      ctx.fillStyle = pg; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.03; ctx.stroke();
      // helm dome
      ellipsePath(ctx, 0.125, 0, 0.118, 0.105, 0);
      const hg = ctx.createRadialGradient(0.085, -0.045, 0.012, 0.125, 0, 0.125);
      hg.addColorStop(0, P.steelHi); hg.addColorStop(0.42, P.steelMid); hg.addColorStop(0.85, P.steelLo); hg.addColorStop(1, P.steelDark);
      ctx.fillStyle = hg; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.036; ctx.stroke();
      // pointed top
      ctx.beginPath();
      ctx.moveTo(0.055, -0.075);
      ctx.quadraticCurveTo(0.1, -0.165, 0.175, -0.095);
      ctx.quadraticCurveTo(0.115, -0.1, 0.055, -0.075);
      ctx.closePath();
      ctx.fillStyle = P.trim; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.024; ctx.stroke();
      // gold crest band + nose guard
      ctx.strokeStyle = P.trim; ctx.lineWidth = 0.022;
      ctx.beginPath(); ctx.arc(0.118, 0, 0.09, -1.25, 1.25); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.205, -0.018); ctx.lineTo(0.228, 0); ctx.lineTo(0.205, 0.018); ctx.stroke();
      // face opening
      rr(ctx, 0.165, -0.055, 0.048, 0.11, 0.02);
      ctx.fillStyle = '#24141a'; ctx.fill();
      ctx.strokeStyle = P.trim; ctx.lineWidth = 0.014; ctx.stroke();
      // eyes
      ctx.fillStyle = P.glow;
      circle(ctx, 0.19, -0.025, 0.011); ctx.fill();
      circle(ctx, 0.19, 0.025, 0.011); ctx.fill();
      // rivets and shine
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.016; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0.118, 0, 0.072, Math.PI * 1.05, Math.PI * 1.65); ctx.stroke();
      for (const [hx, hy] of [[0.072, -0.072], [0.072, 0.072], [0.175, -0.075], [0.175, 0.075]]) {
        circle(ctx, hx, hy, 0.011); ctx.fillStyle = P.trimHi; ctx.fill();
        ctx.strokeStyle = 'rgba(35,18,8,0.65)'; ctx.lineWidth = 0.008; ctx.stroke();
      }
    } else if (kind === 'blackguard') {
      // horned obsidian helm with burning violet eyes
      // horns sweeping back
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0.08, s * 0.075);
        ctx.bezierCurveTo(0.03, s * 0.19, -0.09, s * 0.22, -0.18, s * 0.13);
        ctx.bezierCurveTo(-0.1, s * 0.145, -0.02, s * 0.125, 0.045, s * 0.045);
        ctx.closePath();
        const hg = ctx.createLinearGradient(0.05, s * 0.06, -0.15, s * 0.17);
        hg.addColorStop(0, P.steelMid); hg.addColorStop(0.5, P.steelLo); hg.addColorStop(1, P.steelDark);
        ctx.fillStyle = hg; ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.03; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.strokeStyle = hexA(P.trim, 0.5); ctx.lineWidth = 0.012;
        ctx.beginPath();
        ctx.moveTo(0.055, s * 0.08);
        ctx.quadraticCurveTo(-0.04, s * 0.175, -0.155, s * 0.135);
        ctx.stroke();
      }
      // pointed cowl/helm
      ctx.beginPath();
      ctx.moveTo(0.035, -0.1);
      ctx.quadraticCurveTo(0.095, -0.145, 0.19, -0.075);
      ctx.quadraticCurveTo(0.245, 0, 0.195, 0.075);
      ctx.quadraticCurveTo(0.095, 0.145, 0.035, 0.1);
      ctx.quadraticCurveTo(0.075, 0, 0.035, -0.1);
      ctx.closePath();
      const hg = ctx.createRadialGradient(0.1, -0.045, 0.012, 0.13, 0, 0.15);
      hg.addColorStop(0, P.steelHi); hg.addColorStop(0.32, P.steelMid); hg.addColorStop(0.78, P.steelLo); hg.addColorStop(1, P.steelDark);
      ctx.fillStyle = hg; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.036; ctx.stroke();
      // dark visor gash
      ctx.beginPath();
      ctx.moveTo(0.12, -0.07);
      ctx.quadraticCurveTo(0.215, -0.02, 0.205, 0);
      ctx.quadraticCurveTo(0.215, 0.02, 0.12, 0.07);
      ctx.quadraticCurveTo(0.165, 0, 0.12, -0.07);
      ctx.closePath();
      ctx.fillStyle = '#0b0614'; ctx.fill();
      ctx.strokeStyle = P.trim; ctx.lineWidth = 0.015; ctx.stroke();
      // blazing violet eyes
      const pulse = 0.75 + 0.25 * Math.sin(time * 6 + walk);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const s of [-1, 1]) {
        const eg = ctx.createRadialGradient(0.17, s * 0.028, 0.002, 0.17, s * 0.028, 0.045 * pulse);
        eg.addColorStop(0, 'rgba(240,220,255,0.95)');
        eg.addColorStop(0.45, 'rgba(190,130,255,0.65)');
        eg.addColorStop(1, 'rgba(140,80,255,0)');
        ctx.fillStyle = eg;
        starPath(ctx, 0.175, s * 0.03, 0.05 * pulse, 4, 0.32, s * 0.3);
        ctx.fill();
      }
      ctx.restore();
      // forehead rune gem
      ctx.beginPath();
      ctx.moveTo(0.118, -0.055); ctx.lineTo(0.15, 0); ctx.lineTo(0.118, 0.055); ctx.lineTo(0.095, 0);
      ctx.closePath();
      ctx.fillStyle = P.trim; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.016; ctx.stroke();
      circle(ctx, 0.12, 0, 0.014); ctx.fillStyle = P.trimHi; ctx.fill();
    } else {
      // THE GIANT KING: colossal horned crown-helm with burning gaze
      // great curved horns with gold bands
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0.09, s * 0.09);
        ctx.bezierCurveTo(0.035, s * 0.25, -0.12, s * 0.31, -0.25, s * 0.19);
        ctx.bezierCurveTo(-0.15, s * 0.21, -0.04, s * 0.17, 0.04, s * 0.055);
        ctx.closePath();
        const hg = ctx.createLinearGradient(0.06, s * 0.07, -0.22, s * 0.23);
        hg.addColorStop(0, P.steelHi); hg.addColorStop(0.3, P.steelMid); hg.addColorStop(0.72, P.steelLo); hg.addColorStop(1, P.steelDark);
        ctx.fillStyle = hg; ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.038; ctx.lineJoin = 'round'; ctx.stroke();
        // gold bands on the horn
        ctx.strokeStyle = P.trim; ctx.lineWidth = 0.024;
        for (let i = 1; i <= 2; i++) {
          const f = i / 3;
          const hx = 0.06 - f * 0.25, hy = s * (0.12 + f * 0.11);
          ctx.beginPath(); ctx.moveTo(hx - 0.03, hy - 0.018 * s); ctx.lineTo(hx + 0.035, hy + 0.018 * s); ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(255,244,200,0.55)'; ctx.lineWidth = 0.014;
        ctx.beginPath();
        ctx.moveTo(0.08, s * 0.11);
        ctx.quadraticCurveTo(-0.03, s * 0.24, -0.2, s * 0.2);
        ctx.stroke();
      }
      // massive helm
      ctx.beginPath();
      ctx.moveTo(0.025, -0.115);
      ctx.quadraticCurveTo(0.1, -0.17, 0.21, -0.09);
      ctx.quadraticCurveTo(0.275, 0, 0.215, 0.09);
      ctx.quadraticCurveTo(0.1, 0.17, 0.025, 0.115);
      ctx.quadraticCurveTo(0.07, 0, 0.025, -0.115);
      ctx.closePath();
      const hg = ctx.createRadialGradient(0.095, -0.05, 0.015, 0.14, 0, 0.18);
      hg.addColorStop(0, P.steelHi); hg.addColorStop(0.28, P.steelMid); hg.addColorStop(0.72, P.steelLo); hg.addColorStop(1, P.steelDark);
      ctx.fillStyle = hg; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.042; ctx.stroke();
      // crown points rising from the brow
      ctx.beginPath();
      ctx.moveTo(0.05, -0.095);
      ctx.lineTo(0.005, -0.2);
      ctx.lineTo(0.085, -0.135);
      ctx.lineTo(0.06, -0.235);
      ctx.lineTo(0.135, -0.145);
      ctx.lineTo(0.155, -0.235);
      ctx.lineTo(0.195, -0.125);
      ctx.lineTo(0.25, -0.19);
      ctx.lineTo(0.235, -0.07);
      ctx.quadraticCurveTo(0.155, -0.025, 0.05, -0.095);
      ctx.closePath();
      const crownG = ctx.createLinearGradient(0.02, -0.23, 0.25, -0.06);
      crownG.addColorStop(0, P.trimHi); crownG.addColorStop(0.45, P.trim); crownG.addColorStop(1, P.steelMid);
      ctx.fillStyle = crownG; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.03; ctx.lineJoin = 'round'; ctx.stroke();
      // crown jewels
      for (const [jx, jy, jc] of [[0.062, -0.205, '#ff5d4a'], [0.155, -0.2, '#ff5d4a'], [0.24, -0.17, '#ffd76a']]) {
        circle(ctx, jx, jy, 0.016);
        ctx.fillStyle = jc; ctx.fill();
        ctx.strokeStyle = 'rgba(50,18,8,0.7)'; ctx.lineWidth = 0.009; ctx.stroke();
      }
      // brow band
      ctx.strokeStyle = P.trim; ctx.lineWidth = 0.028;
      ctx.beginPath(); ctx.moveTo(0.055, -0.08); ctx.quadraticCurveTo(0.155, -0.022, 0.238, -0.072); ctx.stroke();
      ctx.strokeStyle = P.trimHi; ctx.lineWidth = 0.011;
      ctx.beginPath(); ctx.moveTo(0.065, -0.088); ctx.quadraticCurveTo(0.155, -0.035, 0.232, -0.08); ctx.stroke();
      // glowing visor
      ctx.beginPath();
      ctx.moveTo(0.14, -0.075);
      ctx.quadraticCurveTo(0.255, -0.03, 0.24, 0);
      ctx.quadraticCurveTo(0.255, 0.03, 0.14, 0.075);
      ctx.quadraticCurveTo(0.195, 0, 0.14, -0.075);
      ctx.closePath();
      ctx.fillStyle = '#10060a'; ctx.fill();
      ctx.strokeStyle = P.trim; ctx.lineWidth = 0.02; ctx.stroke();
      // burning eyes
      const pulse2 = 0.78 + 0.22 * Math.sin(time * 5.2 + walk);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const s of [-1, 1]) {
        const eg = ctx.createRadialGradient(0.2, s * 0.034, 0.004, 0.2, s * 0.034, 0.062 * pulse2);
        eg.addColorStop(0, 'rgba(255,250,220,0.98)');
        eg.addColorStop(0.35, 'rgba(255,170,60,0.85)');
        eg.addColorStop(1, 'rgba(255,80,20,0)');
        ctx.fillStyle = eg;
        starPath(ctx, 0.205, s * 0.035, 0.068 * pulse2, 4, 0.34, s * 0.25);
        ctx.fill();
      }
      ctx.restore();
      // steam/ember wisps from the helm vents
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) {
        const ph = (time * 1.2 + i * 0.37) % 1;
        const ex = 0.06 - ph * 0.12, ey = -0.14 - ph * 0.08 - i * 0.01;
        ctx.fillStyle = `rgba(255,${140 + i * 30},60,${(1 - ph) * 0.6})`;
        starPath(ctx, ex, ey, 0.022 + ph * 0.02, 4, 0.3, time * 2 + i);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  /* =========================================================
     NEW INVADER SPRITES: peasant, thief, hunter, priest
     ========================================================= */

  function drawPeasant(ctx, o) {
    const walk = o.walk || 0;
    const time = o.time || 0;
    const elite = !!o.elite;
    const strideA = Math.sin(walk * 2.0);
    const strideB = -strideA;
    const trim = elite ? '#ffe08a' : '#b58d5a';

    // short legs and worn boots
    for (const s of [-1, 1]) {
      const stride = s > 0 ? strideA : strideB;
      ctx.save();
      ctx.translate(-0.03 + stride * 0.038, s * 0.088);
      ctx.rotate(stride * 0.2);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.07;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.025, 0); ctx.lineTo(0.045, 0); ctx.stroke();
      ctx.strokeStyle = '#6b5137';
      ctx.lineWidth = 0.044;
      ctx.beginPath(); ctx.moveTo(-0.025, 0); ctx.lineTo(0.045, 0); ctx.stroke();
      ellipsePath(ctx, 0.064 + stride * 0.012, 0, 0.043, 0.034, 0);
      ctx.fillStyle = '#4d3522';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.022;
      ctx.stroke();
      ctx.restore();
    }

    // worn wooden pitchfork
    ctx.save();
    ctx.translate(0.005, 0.112);
    ctx.rotate(0.07 + Math.sin(walk * 2) * 0.035);
    ctx.lineCap = 'round';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.042;
    ctx.beginPath(); ctx.moveTo(-0.185, 0); ctx.lineTo(0.2, 0); ctx.stroke();
    ctx.strokeStyle = '#a97945';
    ctx.lineWidth = 0.024;
    ctx.beginPath(); ctx.moveTo(-0.185, 0); ctx.lineTo(0.2, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,165,0.35)';
    ctx.lineWidth = 0.007;
    ctx.beginPath(); ctx.moveTo(-0.155, -0.007); ctx.lineTo(0.16, -0.007); ctx.stroke();
    for (const dy of [-0.045, 0, 0.045]) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.032;
      ctx.beginPath(); ctx.moveTo(0.182, dy * 0.3); ctx.lineTo(0.275, dy); ctx.stroke();
      ctx.strokeStyle = dy === 0 ? '#d7e0ea' : '#b7c2cf';
      ctx.lineWidth = 0.016;
      ctx.beginPath(); ctx.moveTo(0.19, dy * 0.3); ctx.lineTo(0.268, dy); ctx.stroke();
    }
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.044;
    ctx.beginPath(); ctx.moveTo(0.172, -0.05); ctx.lineTo(0.184, 0.05); ctx.stroke();
    ctx.strokeStyle = '#9aa6b5';
    ctx.lineWidth = 0.025;
    ctx.beginPath(); ctx.moveTo(0.172, -0.05); ctx.lineTo(0.184, 0.05); ctx.stroke();
    ctx.restore();

    // linen tunic body with rough brown vest
    ellipsePath(ctx, -0.012, 0, 0.158, 0.15, 0);
    const bg = ctx.createRadialGradient(-0.06, -0.055, 0.02, 0, 0, 0.2);
    bg.addColorStop(0, '#f1dcb0');
    bg.addColorStop(0.42, '#c8a574');
    bg.addColorStop(0.82, '#8e6a46');
    bg.addColorStop(1, '#5c4029');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.036;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.1, -0.105);
    ctx.quadraticCurveTo(0.01, -0.14, 0.1, -0.07);
    ctx.lineTo(0.1, 0.07);
    ctx.quadraticCurveTo(0.01, 0.14, -0.1, 0.105);
    ctx.closePath();
    const vest = ctx.createLinearGradient(-0.08, -0.1, 0.09, 0.1);
    vest.addColorStop(0, 'rgba(139,96,58,0.75)');
    vest.addColorStop(0.55, 'rgba(96,63,38,0.72)');
    vest.addColorStop(1, 'rgba(52,32,20,0.78)');
    ctx.fillStyle = vest;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,236,196,0.28)';
    ctx.lineWidth = 0.014;
    ctx.stroke();
    // rope belt and knot
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.036;
    ctx.beginPath(); ctx.moveTo(-0.025, -0.14); ctx.quadraticCurveTo(-0.052, 0, -0.025, 0.14); ctx.stroke();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 0.02;
    ctx.beginPath(); ctx.moveTo(-0.025, -0.14); ctx.quadraticCurveTo(-0.052, 0, -0.025, 0.14); ctx.stroke();
    circle(ctx, -0.05, 0.055, 0.021);
    ctx.fillStyle = trim; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.012; ctx.stroke();
    // stitched patch
    rr(ctx, -0.075, -0.075, 0.06, 0.055, 0.012);
    ctx.fillStyle = '#9d7650'; ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,12,0.65)'; ctx.lineWidth = 0.012; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,180,0.5)'; ctx.lineWidth = 0.008;
    ctx.beginPath();
    ctx.moveTo(-0.065, -0.068); ctx.lineTo(-0.027, -0.068);
    ctx.moveTo(-0.065, -0.05); ctx.lineTo(-0.027, -0.05);
    ctx.stroke();

    // simple arms gripping the pitchfork
    for (const s of [-1, 1]) {
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.065;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0.005, s * 0.114); ctx.lineTo(0.038, s * 0.086); ctx.stroke();
      ctx.strokeStyle = '#c4a273';
      ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.moveTo(0.005, s * 0.114); ctx.lineTo(0.038, s * 0.086); ctx.stroke();
      circle(ctx, 0.043, s * 0.082, 0.024);
      ctx.fillStyle = '#e0b58b'; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.016; ctx.stroke();
    }

    // head
    circle(ctx, 0.11, 0, 0.102);
    const hg = ctx.createRadialGradient(0.08, -0.04, 0.01, 0.11, 0, 0.12);
    hg.addColorStop(0, '#f5cf9f');
    hg.addColorStop(0.55, '#d8a273');
    hg.addColorStop(1, '#966744');
    ctx.fillStyle = hg;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.034;
    ctx.stroke();
    // messy hair
    ctx.fillStyle = '#4b3320';
    ctx.beginPath();
    ctx.moveTo(0.015, -0.075);
    ctx.quadraticCurveTo(-0.03, -0.04, 0.0, 0.02);
    ctx.quadraticCurveTo(-0.025, 0.06, 0.025, 0.085);
    ctx.quadraticCurveTo(0.05, 0.03, 0.055, -0.03);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(25,14,8,0.45)'; ctx.lineWidth = 0.012; ctx.stroke();

    // worried face
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#3a2719';
      ctx.lineWidth = 0.014;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0.152, s * 0.036 - 0.012);
      ctx.quadraticCurveTo(0.169, s * 0.034, 0.183, s * 0.04 - 0.01);
      ctx.stroke();
      ellipsePath(ctx, 0.173, s * 0.032, 0.011, 0.013, 0);
      ctx.fillStyle = '#241712'; ctx.fill();
      circle(ctx, 0.177, s * 0.032 - 0.004, 0.0038);
      ctx.fillStyle = '#fff3d0'; ctx.fill();
    }
    ctx.strokeStyle = '#6a3e2c';
    ctx.lineWidth = 0.012;
    ctx.beginPath();
    ctx.moveTo(0.18, 0.012);
    ctx.quadraticCurveTo(0.172, 0.03, 0.178, 0.046);
    ctx.stroke();
    ctx.fillStyle = 'rgba(98,66,38,0.35)';
    ellipsePath(ctx, 0.152, -0.058, 0.02, 0.011, 0.4); ctx.fill();

    // woven straw hat tilted back so the face stays readable
    ctx.save();
    ctx.translate(0.04, 0);
    ctx.rotate(-0.09 + Math.sin(time * 1.8 + walk) * 0.02);
    ellipsePath(ctx, 0, 0, 0.122, 0.145, 0);
    const brim = ctx.createRadialGradient(-0.03, -0.04, 0.01, 0, 0, 0.145);
    brim.addColorStop(0, elite ? '#ffe6a6' : '#f0d48d');
    brim.addColorStop(0.62, elite ? '#dfb85c' : '#c9a35f');
    brim.addColorStop(1, '#8a6939');
    ctx.fillStyle = brim;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.032;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(94,68,32,0.42)';
    ctx.lineWidth = 0.01;
    for (let i = 1; i <= 2; i++) {
      ellipsePath(ctx, 0, 0, 0.122 - i * 0.032, 0.145 - i * 0.038, 0);
      ctx.stroke();
    }
    circle(ctx, -0.008, 0, 0.074);
    const crown = ctx.createRadialGradient(-0.03, -0.03, 0.01, -0.005, 0, 0.082);
    crown.addColorStop(0, elite ? '#fff0c0' : '#f4dc9c');
    crown.addColorStop(0.65, elite ? '#e2be62' : '#cfa960');
    crown.addColorStop(1, '#8d6c39');
    ctx.fillStyle = crown;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.028;
    ctx.stroke();
    ctx.strokeStyle = elite ? '#b33a3a' : '#7a4b2a';
    ctx.lineWidth = 0.026;
    circle(ctx, -0.008, 0, 0.058);
    ctx.stroke();
    ellipsePath(ctx, -0.008, 0, 0.05, 0.05, 0);
    ctx.strokeStyle = 'rgba(255,238,190,0.35)';
    ctx.lineWidth = 0.008;
    ctx.stroke();
    ctx.restore();
  }

  function drawThief(ctx, o) {
    const walk = o.walk || 0;
    const time = o.time || 0;
    const elite = !!o.elite;
    const strideA = Math.sin(walk * 2.4);
    const strideB = -strideA;
    const flick = Math.sin(walk * 2.4 + 0.7) * 0.045;
    const trim = elite ? '#ffe08a' : '#c9a35a';

    // tattered shadow cloak
    ctx.beginPath();
    ctx.moveTo(-0.005, -0.125);
    ctx.bezierCurveTo(-0.13, -0.25 - flick, -0.28, -0.25 - flick * 1.4, -0.39, -0.12 - flick * 1.1);
    ctx.lineTo(-0.31, -0.04);
    ctx.lineTo(-0.4, 0.02);
    ctx.lineTo(-0.32, 0.07);
    ctx.lineTo(-0.385, 0.15 + flick * 1.1);
    ctx.bezierCurveTo(-0.26, 0.26 + flick * 1.4, -0.12, 0.24 + flick, -0.005, 0.125);
    ctx.closePath();
    const cloak = ctx.createLinearGradient(0, -0.2, -0.38, 0.16);
    cloak.addColorStop(0, '#3c3366');
    cloak.addColorStop(0.42, '#231d42');
    cloak.addColorStop(0.82, '#151129');
    cloak.addColorStop(1, '#0b0918');
    ctx.fillStyle = cloak;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 0.034;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(8,6,20,0.5)';
    ctx.lineWidth = 0.022;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-0.03, -0.09 + i * 0.085);
      ctx.quadraticCurveTo(-0.17, -0.12 + i * 0.08 + flick * 0.5, -0.36, -0.1 + i * 0.08);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(150,140,255,0.25)';
    ctx.lineWidth = 0.014;
    ctx.beginPath();
    ctx.moveTo(-0.05, -0.112);
    ctx.quadraticCurveTo(-0.2, -0.21 - flick, -0.35, -0.112 - flick);
    ctx.stroke();
    ctx.restore();

    // crimson scarf tail
    ctx.save();
    ctx.translate(-0.03, 0.075);
    ctx.rotate(0.1 + flick * 0.8);
    ctx.beginPath();
    ctx.moveTo(0, -0.035);
    ctx.quadraticCurveTo(-0.13, -0.07 - flick, -0.27, -0.015);
    ctx.quadraticCurveTo(-0.13, 0.015, -0.015, 0.045);
    ctx.closePath();
    const scarf = ctx.createLinearGradient(0, 0, -0.26, 0);
    scarf.addColorStop(0, '#b63048');
    scarf.addColorStop(0.6, '#7e1c35');
    scarf.addColorStop(1, '#4a0f25');
    ctx.fillStyle = scarf; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.026; ctx.stroke();
    ctx.restore();

    // nimble legs
    for (const s of [-1, 1]) {
      const stride = s > 0 ? strideA : strideB;
      ctx.save();
      ctx.translate(-0.025 + stride * 0.05, s * 0.085);
      ctx.rotate(stride * 0.22);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.068; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.03, 0); ctx.lineTo(0.05, 0); ctx.stroke();
      ctx.strokeStyle = '#2c2748'; ctx.lineWidth = 0.042;
      ctx.beginPath(); ctx.moveTo(-0.03, 0); ctx.lineTo(0.05, 0); ctx.stroke();
      ellipsePath(ctx, 0.07 + stride * 0.015, 0, 0.047, 0.033, 0);
      ctx.fillStyle = '#171226'; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.021; ctx.stroke();
      ctx.strokeStyle = trim; ctx.lineWidth = 0.014;
      ctx.beginPath(); ctx.moveTo(0.005, -0.02); ctx.lineTo(0.005, 0.02); ctx.stroke();
      ctx.restore();
    }

    // lean torso
    ellipsePath(ctx, -0.01, 0, 0.148, 0.142, 0);
    const body = ctx.createRadialGradient(-0.05, -0.05, 0.015, 0, 0, 0.19);
    body.addColorStop(0, '#514886');
    body.addColorStop(0.4, '#2c2754');
    body.addColorStop(0.85, '#161228');
    body.addColorStop(1, '#0a0815');
    ctx.fillStyle = body; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.035; ctx.stroke();

    // leather harness
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.046;
    ctx.beginPath(); ctx.moveTo(-0.075, -0.1); ctx.lineTo(0.09, 0.085); ctx.stroke();
    ctx.strokeStyle = '#5c4a6e'; ctx.lineWidth = 0.028;
    ctx.beginPath(); ctx.moveTo(-0.075, -0.1); ctx.lineTo(0.09, 0.085); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,224,160,0.32)'; ctx.lineWidth = 0.009;
    ctx.beginPath(); ctx.moveTo(-0.07, -0.106); ctx.lineTo(0.084, 0.076); ctx.stroke();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.moveTo(-0.02, -0.128); ctx.quadraticCurveTo(-0.048, 0, -0.02, 0.128); ctx.stroke();
    ctx.strokeStyle = '#6e567c'; ctx.lineWidth = 0.024;
    ctx.beginPath(); ctx.moveTo(-0.02, -0.128); ctx.quadraticCurveTo(-0.048, 0, -0.02, 0.128); ctx.stroke();
    // coin pouch and stolen coin
    rr(ctx, 0.03, 0.072, 0.057, 0.05, 0.016);
    ctx.fillStyle = '#7b5a32'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.019; ctx.stroke();
    circle(ctx, 0.058, 0.096, 0.012); ctx.fillStyle = trim; ctx.fill();
    circle(ctx, -0.045, -0.105, 0.014); ctx.fillStyle = trim; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.01; ctx.stroke();

    // dagger arm
    ctx.save();
    ctx.translate(0.1, 0.11);
    ctx.rotate(-0.22 + Math.sin(walk * 2.2) * 0.04);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.064; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.04, 0); ctx.lineTo(0.035, -0.015); ctx.stroke();
    ctx.strokeStyle = '#3a3360'; ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.moveTo(-0.04, 0); ctx.lineTo(0.035, -0.015); ctx.stroke();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.035;
    ctx.beginPath(); ctx.moveTo(0.032, -0.048); ctx.lineTo(0.042, 0.02); ctx.stroke();
    ctx.strokeStyle = trim; ctx.lineWidth = 0.018;
    ctx.beginPath(); ctx.moveTo(0.032, -0.048); ctx.lineTo(0.042, 0.02); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.048, -0.022);
    ctx.lineTo(0.215, -0.014);
    ctx.lineTo(0.25, 0);
    ctx.lineTo(0.205, 0.013);
    ctx.lineTo(0.048, 0.016);
    ctx.closePath();
    const blade = ctx.createLinearGradient(0.05, -0.02, 0.25, 0.01);
    blade.addColorStop(0, '#8c95ab');
    blade.addColorStop(0.55, '#e8f0fa');
    blade.addColorStop(1, '#ffffff');
    ctx.fillStyle = blade; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.02; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.007;
    ctx.beginPath(); ctx.moveTo(0.07, -0.008); ctx.lineTo(0.21, -0.004); ctx.stroke();
    circle(ctx, 0.04, -0.012, 0.024);
    ctx.fillStyle = '#211c38'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.016; ctx.stroke();
    ctx.restore();

    // hooded masked head
    circle(ctx, 0.108, 0, 0.115);
    const hood = ctx.createRadialGradient(0.06, -0.045, 0.01, 0.105, 0, 0.13);
    hood.addColorStop(0, '#544987');
    hood.addColorStop(0.45, '#2b2552');
    hood.addColorStop(1, '#0f0c20');
    ctx.fillStyle = hood; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.036; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.02, -0.08);
    ctx.quadraticCurveTo(-0.07, -0.155 - flick * 0.5, -0.12, -0.16 - flick * 0.6);
    ctx.quadraticCurveTo(-0.07, -0.08, -0.045, -0.02);
    ctx.closePath();
    ctx.fillStyle = '#2a2450'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.03; ctx.stroke();
    ctx.strokeStyle = 'rgba(176,164,255,0.3)'; ctx.lineWidth = 0.014;
    ctx.beginPath(); ctx.arc(0.095, 0, 0.088, Math.PI * 0.72, Math.PI * 1.3); ctx.stroke();
    ellipsePath(ctx, 0.148, 0, 0.062, 0.072, 0);
    ctx.fillStyle = '#171223'; ctx.fill();
    ctx.strokeStyle = 'rgba(110,98,170,0.65)'; ctx.lineWidth = 0.016; ctx.stroke();
    for (const s of [-1, 1]) {
      ellipsePath(ctx, 0.176, s * 0.024, 0.014, 0.010, 0);
      ctx.fillStyle = '#ffd36c'; ctx.fill();
      circle(ctx, 0.18, s * 0.024, 0.005);
      ctx.fillStyle = '#fff6d2'; ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(0.135, -0.058);
    ctx.quadraticCurveTo(0.2, -0.018, 0.168, 0);
    ctx.quadraticCurveTo(0.2, 0.018, 0.135, 0.058);
    ctx.quadraticCurveTo(0.155, 0, 0.135, -0.058);
    ctx.closePath();
    ctx.fillStyle = elite ? '#d9a441' : '#9c273c';
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.02; ctx.stroke();
    ellipsePath(ctx, 0.045, 0, 0.052, 0.065, 0);
    ctx.fillStyle = '#a62b45'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.022; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,190,180,0.35)'; ctx.lineWidth = 0.009;
    ctx.beginPath(); ctx.arc(0.045, 0, 0.038, Math.PI * 0.7, Math.PI * 1.1); ctx.stroke();
  }

  function drawHunter(ctx, o) {
    const walk = o.walk || 0;
    const time = o.time || 0;
    const elite = !!o.elite;
    const strideA = Math.sin(walk * 2.0);
    const strideB = -strideA;
    const flick = Math.sin(walk * 2.0 + 0.7) * 0.038;
    const trim = elite ? '#ffe08a' : '#e3b76a';

    // russet hunting cloak
    ctx.beginPath();
    ctx.moveTo(-0.01, -0.14);
    ctx.bezierCurveTo(-0.14, -0.27 - flick, -0.3, -0.27 - flick * 1.4, -0.4, -0.13 - flick * 1.1);
    ctx.lineTo(-0.32, -0.02);
    ctx.lineTo(-0.395, 0.14 + flick * 1.1);
    ctx.bezierCurveTo(-0.29, 0.28 + flick * 1.4, -0.14, 0.27 + flick, -0.01, 0.14);
    ctx.closePath();
    const cloak = ctx.createLinearGradient(0, -0.2, -0.38, 0.2);
    cloak.addColorStop(0, '#c97a42');
    cloak.addColorStop(0.38, '#934d28');
    cloak.addColorStop(0.8, '#5d2c1c');
    cloak.addColorStop(1, '#351810');
    ctx.fillStyle = cloak; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.036; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(46,18,10,0.42)'; ctx.lineWidth = 0.024;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-0.03, -0.1 + i * 0.085);
      ctx.quadraticCurveTo(-0.17, -0.13 + i * 0.08 + flick * 0.5, -0.36, -0.12 + i * 0.08);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,224,160,0.32)'; ctx.lineWidth = 0.016;
    ctx.beginPath();
    ctx.moveTo(-0.05, -0.128);
    ctx.quadraticCurveTo(-0.2, -0.225 - flick, -0.36, -0.13 - flick);
    ctx.stroke();
    ctx.restore();

    // boots and legs
    for (const s of [-1, 1]) {
      const stride = s > 0 ? strideA : strideB;
      ctx.save();
      ctx.translate(-0.025 + stride * 0.042, s * 0.1);
      ctx.rotate(stride * 0.17);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.074; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.025, 0); ctx.lineTo(0.055, 0); ctx.stroke();
      ctx.strokeStyle = '#5a3924'; ctx.lineWidth = 0.046;
      ctx.beginPath(); ctx.moveTo(-0.025, 0); ctx.lineTo(0.055, 0); ctx.stroke();
      ellipsePath(ctx, 0.078 + stride * 0.02, 0, 0.052, 0.04, 0);
      ctx.fillStyle = '#3b2518'; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.024; ctx.stroke();
      ctx.strokeStyle = '#e7d4ae'; ctx.lineWidth = 0.022;
      ctx.beginPath(); ctx.moveTo(0.024, -0.032); ctx.lineTo(0.024, 0.032); ctx.stroke();
      ctx.restore();
    }

    // yew longbow and emerald-fletched arrow
    ctx.save();
    ctx.translate(0.025, 0.195);
    ctx.rotate(-0.07 + Math.sin(walk * 2) * 0.052);
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.076; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.13, -0.22); ctx.quadraticCurveTo(0.14, -0.085, 0.155, 0); ctx.quadraticCurveTo(0.14, 0.085, -0.13, 0.22); ctx.stroke();
    const bowG = ctx.createLinearGradient(-0.12, -0.21, 0.16, 0.2);
    bowG.addColorStop(0, '#b88446');
    bowG.addColorStop(0.45, '#7d522b');
    bowG.addColorStop(1, '#432616');
    ctx.strokeStyle = bowG; ctx.lineWidth = 0.045;
    ctx.beginPath(); ctx.moveTo(-0.13, -0.22); ctx.quadraticCurveTo(0.14, -0.085, 0.155, 0); ctx.quadraticCurveTo(0.14, 0.085, -0.13, 0.22); ctx.stroke();
    for (const ey of [-0.22, 0.22]) {
      circle(ctx, -0.13, ey, 0.024);
      ctx.fillStyle = trim; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.014; ctx.stroke();
    }
    ctx.strokeStyle = '#2b1a12'; ctx.lineWidth = 0.034;
    ctx.beginPath(); ctx.moveTo(0.145, -0.03); ctx.lineTo(0.145, 0.03); ctx.stroke();
    ctx.strokeStyle = '#7be3a8'; ctx.lineWidth = 0.014;
    ctx.beginPath(); ctx.moveTo(0.145, -0.032); ctx.lineTo(0.145, 0.032); ctx.stroke();
    ctx.strokeStyle = 'rgba(250,240,215,0.8)'; ctx.lineWidth = 0.012;
    ctx.beginPath(); ctx.moveTo(-0.13, -0.22); ctx.lineTo(0.045, 0); ctx.lineTo(-0.13, 0.22); ctx.stroke();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.024;
    ctx.beginPath(); ctx.moveTo(0.045, 0); ctx.lineTo(0.265, 0); ctx.stroke();
    ctx.strokeStyle = '#e8d8b2'; ctx.lineWidth = 0.012;
    ctx.beginPath(); ctx.moveTo(0.045, 0); ctx.lineTo(0.265, 0); ctx.stroke();
    ctx.fillStyle = '#7be3a8';
    ctx.beginPath(); ctx.moveTo(0.265, 0); ctx.lineTo(0.305, -0.022); ctx.lineTo(0.292, 0); ctx.lineTo(0.305, 0.022); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.012; ctx.stroke();
    ctx.fillStyle = '#4fce86';
    ctx.beginPath(); ctx.moveTo(0.052, 0); ctx.lineTo(0.02, -0.03); ctx.lineTo(0.08, -0.018); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,40,25,0.65)'; ctx.lineWidth = 0.009; ctx.stroke();
    ctx.restore();

    // quiver with green-fletched arrows
    ctx.save();
    ctx.translate(-0.115, -0.035);
    ctx.rotate(0.52);
    rr(ctx, -0.05, -0.16, 0.1, 0.29, 0.04);
    const qg = ctx.createLinearGradient(-0.05, -0.15, 0.05, 0.12);
    qg.addColorStop(0, '#b17c4c');
    qg.addColorStop(0.55, '#7c5338');
    qg.addColorStop(1, '#4e3021');
    ctx.fillStyle = qg; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.03; ctx.stroke();
    ctx.strokeStyle = trim; ctx.lineWidth = 0.018;
    ctx.beginPath(); ctx.moveTo(-0.045, -0.13); ctx.lineTo(0.045, -0.13); ctx.stroke();
    for (const ox of [-0.032, 0, 0.032]) {
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.028;
      ctx.beginPath(); ctx.moveTo(ox, -0.13); ctx.lineTo(ox - 0.018, -0.23); ctx.stroke();
      ctx.strokeStyle = '#e5d5aa'; ctx.lineWidth = 0.015;
      ctx.beginPath(); ctx.moveTo(ox, -0.14); ctx.lineTo(ox - 0.018, -0.23); ctx.stroke();
      ctx.fillStyle = '#7be3a8';
      ctx.beginPath(); ctx.ellipse(ox - 0.012, -0.195, 0.02, 0.032, 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(10,40,25,0.6)'; ctx.lineWidth = 0.009; ctx.stroke();
    }
    ctx.restore();

    // leather jerkin body
    ellipsePath(ctx, -0.005, 0, 0.158, 0.16, 0);
    const bg = ctx.createRadialGradient(-0.05, -0.055, 0.02, 0, 0, 0.2);
    bg.addColorStop(0, '#d9a36c');
    bg.addColorStop(0.45, '#a1663c');
    bg.addColorStop(0.82, '#6d3c24');
    bg.addColorStop(1, '#3e2114');
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.036; ctx.stroke();
    // jerkin lacing
    ctx.strokeStyle = '#f0d29a'; ctx.lineWidth = 0.014; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const lx = -0.015 + i * 0.035;
      ctx.beginPath();
      ctx.moveTo(lx, -0.026); ctx.lineTo(lx + 0.022, 0.026);
      ctx.moveTo(lx + 0.022, -0.026); ctx.lineTo(lx, 0.026);
      ctx.stroke();
    }
    // diagonal strap
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.05;
    ctx.beginPath(); ctx.moveTo(-0.085, -0.105); ctx.lineTo(0.095, 0.09); ctx.stroke();
    ctx.strokeStyle = '#b07a4d'; ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.moveTo(-0.085, -0.105); ctx.lineTo(0.095, 0.09); ctx.stroke();
    // belt
    ctx.strokeStyle = '#2e1c15'; ctx.lineWidth = 0.04;
    ctx.beginPath(); ctx.moveTo(-0.02, -0.13); ctx.quadraticCurveTo(-0.043, 0, -0.02, 0.13); ctx.stroke();

    // fur mantle across the shoulders
    for (const s of [-1, 1]) {
      ellipsePath(ctx, -0.01, s * 0.157, 0.08, 0.064, s * 0.15);
      const fur = ctx.createRadialGradient(-0.025, s * 0.145, 0.01, -0.01, s * 0.16, 0.085);
      fur.addColorStop(0, '#f4e4c2');
      fur.addColorStop(0.55, '#cdb48a');
      fur.addColorStop(1, '#806b4b');
      ctx.fillStyle = fur; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.03; ctx.stroke();
      ctx.strokeStyle = 'rgba(74,52,32,0.55)'; ctx.lineWidth = 0.012; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const ta = s > 0 ? -0.9 + i * 0.5 : Math.PI + 0.9 - i * 0.5;
        ctx.beginPath();
        ctx.moveTo(-0.01 + Math.cos(ta) * 0.045, s * 0.16 + Math.sin(ta) * 0.035);
        ctx.lineTo(-0.01 + Math.cos(ta) * 0.072, s * 0.16 + Math.sin(ta) * 0.058);
        ctx.stroke();
      }
    }

    // hood and face
    circle(ctx, 0.105, 0, 0.112);
    const hg = ctx.createRadialGradient(0.075, -0.04, 0.01, 0.105, 0, 0.125);
    hg.addColorStop(0, '#d99a62');
    hg.addColorStop(0.5, '#97572e');
    hg.addColorStop(1, '#4b2716');
    ctx.fillStyle = hg; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.036; ctx.stroke();
    // fur hood rim
    ctx.strokeStyle = '#ead8b4'; ctx.lineWidth = 0.03;
    ctx.beginPath(); ctx.arc(0.105, 0, 0.095, Math.PI * 0.68, Math.PI * 1.32); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,224,0.55)'; ctx.lineWidth = 0.011;
    ctx.beginPath(); ctx.arc(0.105, 0, 0.095, Math.PI * 0.76, Math.PI * 1.24); ctx.stroke();
    // feather
    ctx.save();
    ctx.translate(-0.02, -0.11);
    ctx.rotate(-0.5 + Math.sin(time * 2 + walk) * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(0.07, -0.05, 0.15, -0.04);
    ctx.quadraticCurveTo(0.09, 0.015, 0, 0);
    ctx.closePath();
    ctx.fillStyle = elite ? '#ffd47a' : '#6ed49a';
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.016; ctx.stroke();
    ctx.restore();
    // face opening
    ellipsePath(ctx, 0.152, 0, 0.06, 0.07, 0);
    ctx.fillStyle = '#1b131d'; ctx.fill();
    ctx.strokeStyle = 'rgba(60,30,16,0.7)'; ctx.lineWidth = 0.018; ctx.stroke();
    ellipsePath(ctx, 0.162, 0, 0.043, 0.052, 0);
    const face = ctx.createLinearGradient(0.12, -0.05, 0.195, 0.05);
    face.addColorStop(0, '#f0c293');
    face.addColorStop(0.65, '#c88d5e');
    face.addColorStop(1, '#7f4d32');
    ctx.fillStyle = face; ctx.fill();
    for (const s of [-1, 1]) {
      ellipsePath(ctx, 0.177, s * 0.022, 0.012, 0.008, 0);
      ctx.fillStyle = '#1b1320'; ctx.fill();
      circle(ctx, 0.18, s * 0.022 - 0.002, 0.004);
      ctx.fillStyle = '#fff0c2'; ctx.fill();
    }
    // war paint
    ctx.strokeStyle = 'rgba(110,200,140,0.75)'; ctx.lineWidth = 0.014; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0.165, -0.048); ctx.lineTo(0.188, -0.036); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.165, 0.048); ctx.lineTo(0.188, 0.036); ctx.stroke();

    // emerald poison ward charm (poison immunity)
    ctx.save();
    ctx.translate(-0.135, -0.075 + Math.sin(time * 2.6 + walk) * 0.012);
    const wr = 0.075 + Math.sin(time * 3.4) * 0.006;
    const wg = ctx.createRadialGradient(0, 0, 0.005, 0, 0, wr * 1.8);
    wg.addColorStop(0, 'rgba(150,255,190,0.55)');
    wg.addColorStop(0.5, 'rgba(90,230,150,0.22)');
    wg.addColorStop(1, 'rgba(70,200,130,0)');
    ctx.fillStyle = wg;
    circle(ctx, 0, 0, wr * 1.8); ctx.fill();
    ctx.strokeStyle = 'rgba(158,255,196,0.85)'; ctx.lineWidth = 0.018;
    circle(ctx, 0, 0, wr * 0.8); ctx.stroke();
    ctx.fillStyle = '#7be3a8';
    ctx.beginPath();
    ctx.moveTo(0, -wr * 0.6);
    ctx.quadraticCurveTo(wr * 0.62, -wr * 0.08, 0, wr * 0.62);
    ctx.quadraticCurveTo(-wr * 0.62, -wr * 0.08, 0, -wr * 0.6);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.014; ctx.stroke();
    ctx.strokeStyle = 'rgba(245,255,240,0.8)'; ctx.lineWidth = 0.009;
    ctx.beginPath(); ctx.moveTo(-wr * 0.05, -wr * 0.4); ctx.lineTo(-wr * 0.05, wr * 0.4); ctx.stroke();
    ctx.restore();
  }

  function drawPriest(ctx, o) {
    const walk = o.walk || 0;
    const time = o.time || 0;
    const elite = !!o.elite;
    const strideA = Math.sin(walk * 2.0);
    const strideB = -strideA;
    const flick = Math.sin(walk * 2.0 + 0.7) * 0.04;
    const trim = elite ? '#ffe08a' : '#e2bf6a';

    // soft green healing aura at the feet
    ctx.save();
    const heal = o.healing ? 1 : 0.55;
    const pulse = 0.7 + 0.3 * Math.sin(time * 4.2);
    const aura = ctx.createRadialGradient(-0.02, 0.02, 0.02, -0.02, 0.02, 0.36);
    aura.addColorStop(0, `rgba(126,244,166,${0.2 * heal * pulse})`);
    aura.addColorStop(0.55, `rgba(90,220,150,${0.08 * heal * pulse})`);
    aura.addColorStop(1, 'rgba(70,200,140,0)');
    ctx.fillStyle = aura;
    ellipsePath(ctx, -0.02, 0.02, 0.36, 0.27, 0);
    ctx.fill();
    ctx.strokeStyle = `rgba(140,255,180,${(o.healing ? 0.55 : 0.28) * pulse})`;
    ctx.lineWidth = 0.022;
    ctx.setLineDash([0.05, 0.05]);
    ctx.lineDashOffset = -time * 0.35;
    ellipsePath(ctx, -0.02, 0.02, 0.29, 0.2, 0);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // flowing ivory robe tail
    ctx.beginPath();
    ctx.moveTo(-0.01, -0.14);
    ctx.bezierCurveTo(-0.15, -0.28 - flick, -0.32, -0.28 - flick * 1.4, -0.43, -0.13 - flick * 1.1);
    ctx.quadraticCurveTo(-0.35, -0.05 - flick * 0.3, -0.43, 0.03);
    ctx.quadraticCurveTo(-0.35, 0.1 + flick * 0.4, -0.43, 0.16 + flick * 1.1);
    ctx.bezierCurveTo(-0.3, 0.29 + flick * 1.4, -0.15, 0.28 + flick, -0.01, 0.14);
    ctx.closePath();
    const robe = ctx.createLinearGradient(0, -0.2, -0.4, 0.2);
    robe.addColorStop(0, '#fff8e6');
    robe.addColorStop(0.4, '#ecdcb8');
    robe.addColorStop(0.78, '#bfa77c');
    robe.addColorStop(1, '#7e6848');
    ctx.fillStyle = robe; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.036; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(110,84,46,0.32)'; ctx.lineWidth = 0.024;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(-0.03, -0.11 + i * 0.095);
      ctx.quadraticCurveTo(-0.18, -0.14 + i * 0.09 + flick * 0.5, -0.37, -0.13 + i * 0.09);
      ctx.stroke();
    }
    // green healing embroidery and gold hem
    ctx.strokeStyle = 'rgba(104,205,144,0.65)'; ctx.lineWidth = 0.018;
    ctx.beginPath();
    ctx.moveTo(-0.06, 0.12);
    ctx.quadraticCurveTo(-0.2, 0.255 + flick, -0.38, 0.16 + flick);
    ctx.stroke();
    ctx.strokeStyle = hexA(trim, 0.78); ctx.lineWidth = 0.022;
    ctx.beginPath();
    ctx.moveTo(-0.05, 0.135);
    ctx.quadraticCurveTo(-0.2, 0.26 + flick, -0.38, 0.17 + flick);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(100,200,140,0.85)'; ctx.lineWidth = 0.013; ctx.lineCap = 'round';
    for (const [mx, my] of [[-0.14, -0.07], [-0.27, 0.04], [-0.19, 0.1]]) {
      ctx.beginPath();
      ctx.moveTo(mx - 0.018, my); ctx.lineTo(mx + 0.018, my);
      ctx.moveTo(mx, my - 0.018); ctx.lineTo(mx, my + 0.018);
      ctx.stroke();
    }
    ctx.restore();

    // sandalled feet
    for (const s of [-1, 1]) {
      const stride = s > 0 ? strideA : strideB;
      ctx.save();
      ctx.translate(-0.03 + stride * 0.036, s * 0.094);
      ctx.rotate(stride * 0.16);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.065; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.025, 0); ctx.lineTo(0.045, 0); ctx.stroke();
      ctx.strokeStyle = '#d9c7a0'; ctx.lineWidth = 0.038;
      ctx.beginPath(); ctx.moveTo(-0.025, 0); ctx.lineTo(0.045, 0); ctx.stroke();
      ellipsePath(ctx, 0.068 + stride * 0.014, 0, 0.045, 0.033, 0);
      ctx.fillStyle = '#bfa575'; ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.022; ctx.stroke();
      ctx.strokeStyle = trim; ctx.lineWidth = 0.012;
      ctx.beginPath(); ctx.moveTo(0.04, -0.025); ctx.lineTo(0.04, 0.025); ctx.stroke();
      ctx.restore();
    }

    // staff held on the far side, crowned with a healing sun-disc
    ctx.save();
    ctx.translate(0.02, -0.17);
    ctx.rotate(0.07 + Math.sin(walk * 2) * 0.035);
    ctx.lineCap = 'round';
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.046;
    ctx.beginPath(); ctx.moveTo(-0.18, 0); ctx.lineTo(0.255, 0); ctx.stroke();
    ctx.strokeStyle = '#d7c08a'; ctx.lineWidth = 0.026;
    ctx.beginPath(); ctx.moveTo(-0.18, 0); ctx.lineTo(0.255, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,206,0.5)'; ctx.lineWidth = 0.008;
    ctx.beginPath(); ctx.moveTo(-0.15, -0.008); ctx.lineTo(0.2, -0.008); ctx.stroke();
    ctx.strokeStyle = trim; ctx.lineWidth = 0.022;
    for (const bx of [-0.08, -0.02, 0.11]) {
      ctx.beginPath(); ctx.moveTo(bx, -0.022); ctx.lineTo(bx, 0.022); ctx.stroke();
    }
    // glowing sun-disc head
    const hx = 0.275, hy = 0;
    const glowR = 0.12 + Math.sin(time * 3.6 + walk) * 0.012;
    const glow = ctx.createRadialGradient(hx, hy, 0.005, hx, hy, glowR);
    glow.addColorStop(0, 'rgba(196,255,214,0.95)');
    glow.addColorStop(0.4, 'rgba(116,236,162,0.55)');
    glow.addColorStop(1, 'rgba(80,210,140,0)');
    ctx.fillStyle = glow;
    circle(ctx, hx, hy, glowR); ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = 0.024;
    for (let i = 0; i < 6; i++) {
      const a = time * 0.5 + i * Math.PI / 3;
      ctx.beginPath();
      ctx.moveTo(hx + Math.cos(a) * 0.066, hy + Math.sin(a) * 0.066);
      ctx.lineTo(hx + Math.cos(a) * 0.092, hy + Math.sin(a) * 0.092);
      ctx.stroke();
    }
    circle(ctx, hx, hy, 0.058);
    ctx.fillStyle = elite ? '#ffe9a8' : '#f4d98a';
    ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.026; ctx.stroke();
    circle(ctx, hx, hy, 0.034);
    const gem = ctx.createRadialGradient(hx - 0.012, hy - 0.012, 0.004, hx, hy, 0.04);
    gem.addColorStop(0, '#f2fff6');
    gem.addColorStop(0.45, '#85f0b0');
    gem.addColorStop(1, '#299b63');
    ctx.fillStyle = gem; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.014; ctx.stroke();
    ctx.strokeStyle = '#f4fff8'; ctx.lineWidth = 0.014; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - 0.018, hy); ctx.lineTo(hx + 0.018, hy); ctx.moveTo(hx, hy - 0.018); ctx.lineTo(hx, hy + 0.018); ctx.stroke();
    ctx.restore();

    // robe body
    ellipsePath(ctx, -0.01, 0, 0.162, 0.158, 0);
    const bg = ctx.createRadialGradient(-0.055, -0.065, 0.02, 0, 0, 0.21);
    bg.addColorStop(0, '#fff8e4');
    bg.addColorStop(0.42, '#ead8b1');
    bg.addColorStop(0.82, '#b39a70');
    bg.addColorStop(1, '#75603f');
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.038; ctx.stroke();
    // stole with gold & green trim
    ctx.beginPath();
    ctx.moveTo(-0.085, -0.115);
    ctx.quadraticCurveTo(0.025, -0.15, 0.115, -0.075);
    ctx.lineTo(0.115, 0.075);
    ctx.quadraticCurveTo(0.025, 0.15, -0.085, 0.115);
    ctx.closePath();
    const panel = ctx.createLinearGradient(-0.08, -0.12, 0.1, 0.12);
    panel.addColorStop(0, 'rgba(255,244,215,0.42)');
    panel.addColorStop(0.5, 'rgba(128,214,164,0.2)');
    panel.addColorStop(1, 'rgba(70,132,102,0.3)');
    ctx.fillStyle = panel; ctx.fill();
    ctx.strokeStyle = 'rgba(222,184,100,0.7)'; ctx.lineWidth = 0.018; ctx.stroke();
    // front stole ribbon
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.046; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.055, -0.155); ctx.quadraticCurveTo(0.045, 0, -0.055, 0.155); ctx.stroke();
    ctx.strokeStyle = '#6ecf98'; ctx.lineWidth = 0.028;
    ctx.beginPath(); ctx.moveTo(-0.055, -0.155); ctx.quadraticCurveTo(0.045, 0, -0.055, 0.155); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,210,0.55)'; ctx.lineWidth = 0.009;
    ctx.beginPath(); ctx.moveTo(-0.052, -0.145); ctx.quadraticCurveTo(0.042, 0, -0.052, 0.145); ctx.stroke();
    // glowing healing heart emblem
    const emX = 0.04, emY = 0.0;
    const emGlow = ctx.createRadialGradient(emX, emY, 0.005, emX, emY, 0.11);
    emGlow.addColorStop(0, 'rgba(175,255,205,0.9)');
    emGlow.addColorStop(0.45, 'rgba(96,230,150,0.32)');
    emGlow.addColorStop(1, 'rgba(80,210,140,0)');
    ctx.fillStyle = emGlow;
    circle(ctx, emX, emY, 0.11); ctx.fill();
    circle(ctx, emX, emY, 0.046);
    ctx.fillStyle = '#f2d482'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.02; ctx.stroke();
    ctx.strokeStyle = '#f5fff8'; ctx.lineWidth = 0.018; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(emX - 0.021, emY); ctx.lineTo(emX + 0.021, emY);
    ctx.moveTo(emX, emY - 0.021); ctx.lineTo(emX, emY + 0.021);
    ctx.stroke();

    // hooded head
    circle(ctx, 0.108, 0, 0.116);
    const hood = ctx.createRadialGradient(0.075, -0.045, 0.01, 0.108, 0, 0.13);
    hood.addColorStop(0, '#fff9e8');
    hood.addColorStop(0.5, '#e4d2ab');
    hood.addColorStop(1, '#9d8560');
    ctx.fillStyle = hood; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.036; ctx.stroke();
    // hood gold trim and green stitch
    ctx.strokeStyle = trim; ctx.lineWidth = 0.02;
    ctx.beginPath(); ctx.arc(0.108, 0, 0.092, Math.PI * 0.7, Math.PI * 1.3); ctx.stroke();
    ctx.strokeStyle = 'rgba(100,205,145,0.85)'; ctx.lineWidth = 0.01;
    ctx.beginPath(); ctx.arc(0.108, 0, 0.098, Math.PI * 0.78, Math.PI * 1.22); ctx.stroke();
    // face opening
    ellipsePath(ctx, 0.154, 0, 0.06, 0.07, 0);
    ctx.fillStyle = '#241a22'; ctx.fill();
    ctx.strokeStyle = 'rgba(120,96,62,0.7)'; ctx.lineWidth = 0.018; ctx.stroke();
    ellipsePath(ctx, 0.164, 0, 0.043, 0.052, 0);
    const face = ctx.createLinearGradient(0.12, -0.05, 0.2, 0.05);
    face.addColorStop(0, '#fce2c2');
    face.addColorStop(0.65, '#daa981');
    face.addColorStop(1, '#986b53');
    ctx.fillStyle = face; ctx.fill();
    // serene closed eyes
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 0.013; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0.168, s * 0.022 - 0.008);
      ctx.quadraticCurveTo(0.179, s * 0.022 + 0.002, 0.189, s * 0.022 - 0.006);
      ctx.stroke();
      ctx.fillStyle = 'rgba(225,120,110,0.22)';
      ellipsePath(ctx, 0.17, s * 0.043, 0.016, 0.01, 0); ctx.fill();
    }
    ctx.strokeStyle = '#7a4b3c'; ctx.lineWidth = 0.011; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0.18, 0.012);
    ctx.quadraticCurveTo(0.188, 0.024, 0.18, 0.036);
    ctx.stroke();
    // small golden circlet on brow
    ctx.strokeStyle = trim; ctx.lineWidth = 0.018;
    ctx.beginPath(); ctx.moveTo(0.128, -0.055); ctx.quadraticCurveTo(0.15, 0, 0.128, 0.055); ctx.stroke();
    circle(ctx, 0.141, 0, 0.015);
    ctx.fillStyle = '#8ff0b4'; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.012; ctx.stroke();

    // floating healing plus signs while regenerating
    if (o.healing) {
      for (let i = 0; i < 3; i++) {
        const t = (time * 0.7 + i * 0.33) % 1;
        const px = -0.08 + Math.sin(time * 2 + i * 2.1) * 0.13;
        const py = -0.16 - t * 0.3;
        ctx.save();
        ctx.globalAlpha = Math.sin(t * Math.PI) * 0.9;
        ctx.strokeStyle = '#9dffb8'; ctx.lineWidth = 0.026; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(px - 0.034, py); ctx.lineTo(px + 0.034, py);
        ctx.moveTo(px, py - 0.034); ctx.lineTo(px, py + 0.034);
        ctx.stroke();
        ctx.restore();
      }
    }
  }


  function drawEnemy(ctx, o) {
    const type = o.type;
    const S = (o.radius / 0.26) * (o.elite ? 1.13 : 1) * (o.age != null ? Math.min(1, 0.45 + o.age * 3.2) : 1);
    const walk = o.walk || 0;
    const time = o.time || 0;
    const breath = 1 + Math.sin(time * (o.waiting ? 2.8 : 2.05) + walk) * (o.waiting ? 0.018 : 0.012);
    const bob = Math.sin(walk * 2.0) * 0.018 + (o.waiting ? Math.sin(time * 2.8 + walk) * 0.012 : 0);
    const x = o.x, y = o.y;

    // layered soft ground shadow: blurred contact plus broad ambient falloff
    ctx.save();
    ctx.translate(x + 0.025 * S, y + 0.055 * S);
    ctx.scale(1, 0.58);
    circle(ctx, 0, 0, (o.boss ? 0.42 : 0.31) * S);
    const broad = ctx.createRadialGradient(0, 0, 0.02, 0, 0, (o.boss ? 0.42 : 0.31) * S);
    broad.addColorStop(0, o.boss ? 'rgba(0,0,0,0.68)' : 'rgba(0,0,0,0.56)');
    broad.addColorStop(0.62, o.boss ? 'rgba(0,0,0,0.42)' : 'rgba(0,0,0,0.32)');
    broad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = broad;
    ctx.fill();
    ctx.restore();

    // boss menacing aura
    if (o.boss) {
      ctx.save();
      const pulse = 0.72 + 0.28 * Math.sin(time * 2.8);
      const ar = 0.5 * S;
      const ag = ctx.createRadialGradient(x, y + 0.04, 0.06 * S, x, y + 0.04, ar);
      ag.addColorStop(0, `rgba(255,110,45,${0.2 * pulse})`);
      ag.addColorStop(0.55, `rgba(200,45,35,${0.12 * pulse})`);
      ag.addColorStop(1, 'rgba(120,20,30,0)');
      ctx.fillStyle = ag;
      ellipsePath(ctx, x, y + 0.04, ar, ar * 0.68, 0);
      ctx.fill();
      ctx.strokeStyle = `rgba(255,190,90,${0.55 * pulse})`;
      ctx.lineWidth = 0.032;
      ctx.setLineDash([0.11, 0.075]);
      ctx.lineDashOffset = -time * 0.5;
      ellipsePath(ctx, x, y + 0.04, 0.36 * S, 0.23 * S, 0);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255,105,60,${0.38 * pulse})`;
      ctx.setLineDash([0.06, 0.06]);
      ctx.lineDashOffset = time * 0.35;
      ellipsePath(ctx, x, y + 0.04, 0.29 * S, 0.185 * S, 0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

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

    // chilling frost ring (stronger, brighter while frozen solid)
    if (o.slow || o.frozen) {
      ctx.save();
      const frozen = !!o.frozen;
      const pulse = (frozen ? 0.85 : 0.72) + Math.sin(time * (frozen ? 7 : 5) + walk) * (frozen ? 0.16 : 0.12);
      ctx.strokeStyle = `rgba(${frozen ? '168,240,255' : '125,226,255'},${(frozen ? 0.85 : 0.6) * pulse})`;
      ctx.lineWidth = frozen ? 0.045 : 0.032;
      ctx.setLineDash(frozen ? [0.07, 0.055] : [0.1, 0.08]);
      ctx.lineDashOffset = time * (frozen ? 0.85 : 0.5);
      ellipsePath(ctx, x, y + 0.04, (frozen ? 0.36 : 0.32) * S, (frozen ? 0.23 : 0.2) * S, 0);
      ctx.stroke();
      ctx.setLineDash([]);
      if (frozen) {
        // jagged ice crystals ringing the ground
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047 + 0.35;
          const ir = 0.34 * S;
          const sx = x + Math.cos(a) * ir, sy = y + 0.04 + Math.sin(a) * ir * 0.62;
          const h = (0.09 + (i % 2) * 0.045) * S;
          ctx.beginPath();
          ctx.moveTo(sx - 0.045 * S, sy);
          ctx.lineTo(sx, sy - h);
          ctx.lineTo(sx + 0.045 * S, sy);
          ctx.closePath();
          ctx.fillStyle = 'rgba(178,239,255,0.72)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(236,252,255,0.85)';
          ctx.lineWidth = 0.014;
          ctx.stroke();
        }
      }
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
    ctx.scale(S * breath, S * (2 - breath));
    const flick = Math.sin(walk * 2.0 + 0.7) * 0.035;

    // Thieves slip partially out of sight while their stealth is active.
    if (o.stealth) {
      ctx.globalAlpha *= 0.34;
      // faint violet afterimage so the semi-transparent silhouette stays readable
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.strokeStyle = '#c3b8ff';
      ctx.lineWidth = 0.026;
      ctx.setLineDash([0.07, 0.055]);
      ctx.lineDashOffset = -time * 0.9;
      ellipsePath(ctx, 0, 0, 0.3, 0.24, 0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    if (type === 'peasant') {
      drawPeasant(ctx, o);
    } else if (type === 'thief') {
      drawThief(ctx, o);
    } else if (type === 'hunter') {
      drawHunter(ctx, o);
    } else if (type === 'priest') {
      drawPriest(ctx, o);
    } else if (type === 'warrior') {
      /* ---- heavily armoured knight ---- */
      const elite = !!o.elite;
      const trim = elite ? '#ffe08a' : '#e3b45c';
      const trimHi = elite ? '#fff4c4' : '#ffd985';
      const steelHi = elite ? '#fff7dc' : '#f6f9ff';
      const steelMid = elite ? '#d8c28b' : '#b3bdd0';
      const steelLo = elite ? '#75603b' : '#4d5569';
      const clothHi = elite ? '#9d3b40' : '#8f3038';
      const clothLo = elite ? '#4a1624' : '#3f131e';
      const strideA = Math.sin(walk * 2.0);
      const strideB = -strideA;

      // flowing crimson cape with gold border and folds
      ctx.beginPath();
      ctx.moveTo(-0.01, -0.145);
      ctx.bezierCurveTo(-0.14, -0.29 - flick, -0.31, -0.3 - flick * 1.5, -0.43, -0.16 - flick * 1.2);
      ctx.quadraticCurveTo(-0.35, -0.06 - flick * 0.3, -0.39, 0.015);
      ctx.quadraticCurveTo(-0.34, 0.09 + flick * 0.4, -0.43, 0.17 + flick * 1.2);
      ctx.bezierCurveTo(-0.29, 0.3 + flick * 1.4, -0.14, 0.29 + flick, -0.01, 0.145);
      ctx.closePath();
      const capeG = ctx.createLinearGradient(0.0, -0.22, -0.4, 0.2);
      capeG.addColorStop(0, '#a13a42');
      capeG.addColorStop(0.42, '#711f2b');
      capeG.addColorStop(1, '#38101b');
      ctx.fillStyle = capeG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.038;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // cape folds and trim
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(20,6,14,0.34)';
      ctx.lineWidth = 0.024;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-0.03, -0.11 + i * 0.09);
        ctx.quadraticCurveTo(-0.19, -0.13 + i * 0.085 + flick * 0.6, -0.36, -0.15 + i * 0.095);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,224,170,0.46)';
      ctx.lineWidth = 0.02;
      ctx.beginPath();
      ctx.moveTo(-0.05, -0.135);
      ctx.quadraticCurveTo(-0.21, -0.24 - flick, -0.385, -0.15 - flick);
      ctx.moveTo(-0.05, 0.135);
      ctx.quadraticCurveTo(-0.21, 0.24 + flick, -0.385, 0.15 + flick);
      ctx.stroke();
      // highlight sweep
      const capeShine = ctx.createLinearGradient(-0.08, -0.2, -0.22, 0.04);
      capeShine.addColorStop(0, 'rgba(255,170,160,0.22)');
      capeShine.addColorStop(1, 'rgba(255,170,160,0)');
      ctx.fillStyle = capeShine;
      ctx.fillRect(-0.28, -0.26, 0.2, 0.4);
      ctx.restore();

      // armoured legs with alternating stride
      for (const s of [-1, 1]) {
        const stride = s > 0 ? strideA : strideB;
        ctx.save();
        ctx.translate(-0.035 + stride * 0.045, s * 0.105);
        ctx.rotate(stride * 0.16);
        // dark under-leg
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.082;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-0.03, 0); ctx.lineTo(0.055, 0); ctx.stroke();
        ctx.strokeStyle = '#3c3445';
        ctx.lineWidth = 0.056;
        ctx.beginPath(); ctx.moveTo(-0.03, 0); ctx.lineTo(0.055, 0); ctx.stroke();
        // steel greave
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.066;
        ctx.beginPath(); ctx.moveTo(0.0, 0); ctx.lineTo(0.07, 0); ctx.stroke();
        const legG = ctx.createLinearGradient(0, -0.03, 0, 0.03);
        legG.addColorStop(0, steelHi);
        legG.addColorStop(0.55, steelMid);
        legG.addColorStop(1, steelLo);
        ctx.strokeStyle = legG;
        ctx.lineWidth = 0.04;
        ctx.beginPath(); ctx.moveTo(0.0, 0); ctx.lineTo(0.07, 0); ctx.stroke();
        // sabaton boot
        ellipsePath(ctx, 0.085 + stride * 0.025, 0, 0.054, 0.043, 0);
        ctx.fillStyle = '#231c2a';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.026;
        ctx.stroke();
        ctx.fillStyle = hexA(steelMid, 0.62);
        ellipsePath(ctx, 0.093 + stride * 0.025, 0, 0.03, 0.022, 0);
        ctx.fill();
        // knee plate
        circle(ctx, 0.018, 0, 0.032);
        ctx.fillStyle = steelMid;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.02;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        circle(ctx, 0.011, -0.01, 0.011);
        ctx.fill();
        ctx.restore();
      }

      // padded torso / gambeson
      ellipsePath(ctx, -0.01, 0, 0.17, 0.17, 0);
      const bg = ctx.createRadialGradient(-0.06, -0.07, 0.02, -0.01, 0, 0.21);
      bg.addColorStop(0, clothHi);
      bg.addColorStop(0.55, '#6b2228');
      bg.addColorStop(1, clothLo);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.038;
      ctx.stroke();

      // chainmail skirt peeking below the plate
      ctx.save();
      ellipsePath(ctx, -0.015, 0, 0.168, 0.168, 0);
      ctx.clip();
      ctx.strokeStyle = 'rgba(184,194,214,0.32)';
      ctx.lineWidth = 0.013;
      for (let r = 0; r < 4; r++) {
        for (let i = 0; i < 9; i++) {
          const cx = -0.15 + i * 0.036 + (r % 2) * 0.018;
          const cy = Math.sin((cx + 0.02) * 9.5) * 0.09 + (r - 1.5) * 0.048;
          if (Math.abs(cy) > 0.145) continue;
          ctx.beginPath();
          ctx.arc(cx, cy, 0.016, 0.15, Math.PI - 0.15);
          ctx.stroke();
        }
      }
      ctx.restore();

      // white heraldic tabard under the cuirass
      ctx.beginPath();
      ctx.moveTo(-0.075, -0.055);
      ctx.lineTo(0.09, -0.062);
      ctx.lineTo(0.12, 0);
      ctx.lineTo(0.09, 0.062);
      ctx.lineTo(-0.075, 0.055);
      ctx.closePath();
      const tabG = ctx.createLinearGradient(-0.08, -0.06, 0.11, 0.06);
      tabG.addColorStop(0, elite ? '#f7ecd0' : '#e9edf6');
      tabG.addColorStop(1, elite ? '#c9b37e' : '#b7bfd0');
      ctx.fillStyle = tabG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.024;
      ctx.stroke();
      // tabard heraldry: crimson chevron and gold star
      ctx.strokeStyle = '#a92f34';
      ctx.lineWidth = 0.02;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.03, -0.043); ctx.lineTo(0.02, 0); ctx.lineTo(-0.03, 0.043); ctx.stroke();
      starPath(ctx, 0.058, 0, 0.025, 4, 0.42, 0);
      ctx.fillStyle = trim;
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,30,10,0.6)';
      ctx.lineWidth = 0.009;
      ctx.stroke();

      // polished cuirass with ridge and rivets
      ellipsePath(ctx, 0.058, 0, 0.105, 0.118, 0);
      const cg = ctx.createLinearGradient(0.0, -0.11, 0.14, 0.1);
      cg.addColorStop(0, steelHi);
      cg.addColorStop(0.35, steelMid);
      cg.addColorStop(0.75, steelLo);
      cg.addColorStop(1, '#2f3447');
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.032;
      ctx.stroke();
      // breastplate ridge
      ctx.strokeStyle = 'rgba(255,255,255,0.58)';
      ctx.lineWidth = 0.018;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0.03, 0);
      ctx.quadraticCurveTo(0.09, -0.008, 0.145, 0);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(20,14,30,0.26)';
      ctx.lineWidth = 0.014;
      ctx.beginPath();
      ctx.moveTo(0.035, 0.03); ctx.quadraticCurveTo(0.09, 0.028, 0.142, 0.022);
      ctx.stroke();
      // gold trim along the collar
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.022;
      ctx.beginPath();
      ctx.arc(0.025, 0, 0.105, -1.02, 1.02);
      ctx.stroke();
      ctx.strokeStyle = trimHi;
      ctx.lineWidth = 0.009;
      ctx.beginPath();
      ctx.arc(0.02, 0, 0.105, -0.9, 0.9);
      ctx.stroke();
      // rivets
      for (const [rx, ry] of [[0.04, -0.075], [0.04, 0.075], [0.115, -0.048], [0.115, 0.048]]) {
        circle(ctx, rx, ry, 0.013);
        ctx.fillStyle = trimHi;
        ctx.fill();
        ctx.strokeStyle = 'rgba(40,20,10,0.65)';
        ctx.lineWidth = 0.009;
        ctx.stroke();
      }

      // belt with buckle and pouch
      ctx.strokeStyle = '#24151a';
      ctx.lineWidth = 0.046;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(-0.02, -0.135);
      ctx.quadraticCurveTo(-0.045, 0, -0.02, 0.135);
      ctx.stroke();
      rr(ctx, -0.065, -0.035, 0.078, 0.07, 0.016);
      ctx.fillStyle = trim;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.024;
      ctx.stroke();
      ctx.fillStyle = '#3a1820';
      rr(ctx, -0.052, -0.023, 0.052, 0.046, 0.01);
      ctx.fill();
      ctx.fillStyle = trimHi;
      circle(ctx, -0.039, 0, 0.012);
      ctx.fill();

      // layered pauldrons
      for (const s of [-1, 1]) {
        const py = s * 0.172;
        // lower plate
        circle(ctx, -0.004, py + s * 0.014, 0.083);
        ctx.fillStyle = steelLo;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.03;
        ctx.stroke();
        // upper dome
        circle(ctx, 0.002, py, 0.073);
        const sg = ctx.createRadialGradient(-0.024, py - 0.025, 0.01, 0.004, py, 0.09);
        sg.addColorStop(0, steelHi);
        sg.addColorStop(0.5, steelMid);
        sg.addColorStop(1, steelLo);
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.028;
        ctx.stroke();
        // pauldron trim and rivet
        ctx.strokeStyle = trim;
        ctx.lineWidth = 0.016;
        ctx.beginPath();
        ctx.arc(0.002, py, 0.058, s > 0 ? 0.15 : Math.PI - 0.15, s > 0 ? Math.PI - 0.15 : Math.PI + 0.15, s < 0);
        ctx.stroke();
        circle(ctx, 0.018, py - s * 0.012, 0.012);
        ctx.fillStyle = trimHi;
        ctx.fill();
        ctx.strokeStyle = 'rgba(40,20,10,0.55)';
        ctx.lineWidth = 0.008;
        ctx.stroke();
        if (elite && o.elite) {
          // gilded shoulder spike
          ctx.beginPath();
          ctx.moveTo(-0.055, py + s * 0.04);
          ctx.lineTo(-0.115, py + s * 0.095);
          ctx.lineTo(-0.02, py + s * 0.075);
          ctx.closePath();
          ctx.fillStyle = trim;
          ctx.fill();
          ctx.strokeStyle = OUTLINE;
          ctx.lineWidth = 0.018;
          ctx.stroke();
        }
      }

      // sword arm with gleaming blade
      ctx.save();
      ctx.translate(0.018, 0.205);
      ctx.rotate(-0.14 + Math.sin(walk * 2.0) * 0.12);
      // gauntlet
      circle(ctx, 0.02, 0, 0.05);
      ctx.fillStyle = steelMid;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.028;
      ctx.stroke();
      // grip
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.064;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.05, 0.006); ctx.lineTo(0.045, 0.008); ctx.stroke();
      ctx.strokeStyle = '#6b3d2a';
      ctx.lineWidth = 0.036;
      ctx.beginPath(); ctx.moveTo(-0.05, 0.006); ctx.lineTo(0.045, 0.008); ctx.stroke();
      // pommel
      circle(ctx, -0.064, 0.006, 0.027);
      ctx.fillStyle = trim;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.018;
      ctx.stroke();
      // crossguard
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.064;
      ctx.beginPath(); ctx.moveTo(0.045, -0.03); ctx.lineTo(0.05, 0.06); ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.038;
      ctx.beginPath(); ctx.moveTo(0.045, -0.03); ctx.lineTo(0.05, 0.06); ctx.stroke();
      ctx.strokeStyle = trimHi;
      ctx.lineWidth = 0.012;
      ctx.beginPath(); ctx.moveTo(0.043, -0.022); ctx.lineTo(0.047, 0.024); ctx.stroke();
      // blade
      ctx.beginPath();
      ctx.moveTo(0.05, -0.027);
      ctx.lineTo(0.365, -0.004);
      ctx.lineTo(0.39, 0.01);
      ctx.lineTo(0.362, 0.02);
      ctx.lineTo(0.052, 0.039);
      ctx.closePath();
      const bladeG = ctx.createLinearGradient(0.05, -0.03, 0.38, 0.035);
      bladeG.addColorStop(0, steelLo);
      bladeG.addColorStop(0.25, steelHi);
      bladeG.addColorStop(0.55, '#dbe3f2');
      bladeG.addColorStop(0.82, '#ffffff');
      bladeG.addColorStop(1, steelMid);
      ctx.fillStyle = bladeG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.026;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // fuller and edge light
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 0.013;
      ctx.beginPath(); ctx.moveTo(0.075, 0.004); ctx.lineTo(0.345, 0.009); ctx.stroke();
      ctx.strokeStyle = 'rgba(38,42,62,0.45)';
      ctx.lineWidth = 0.012;
      ctx.beginPath(); ctx.moveTo(0.075, 0.019); ctx.lineTo(0.345, 0.015); ctx.stroke();
      // travelling glint
      const gleam = (time * 1.15 + walk * 0.7) % 1;
      if (gleam > 0.15 && gleam < 0.85) {
        const gx = 0.09 + gleam * 0.25, gy = 0.006;
        starPath(ctx, gx, gy, 0.052 * Math.sin(gleam * Math.PI), 4, 0.28, 0.3);
        ctx.fillStyle = 'rgba(255,253,235,0.9)';
        ctx.fill();
      }
      ctx.restore();

      // round heraldic shield
      const shx = 0.032, shy = -0.202;
      circle(ctx, shx, shy, 0.122);
      ctx.fillStyle = '#241a22';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.034;
      ctx.stroke();
      // outer steel rim
      circle(ctx, shx, shy, 0.108);
      const rimG = ctx.createLinearGradient(shx - 0.1, shy - 0.1, shx + 0.1, shy + 0.1);
      rimG.addColorStop(0, steelHi);
      rimG.addColorStop(0.5, steelMid);
      rimG.addColorStop(1, steelLo);
      ctx.fillStyle = rimG;
      ctx.fill();
      ctx.strokeStyle = 'rgba(18,10,26,0.75)';
      ctx.lineWidth = 0.02;
      ctx.stroke();
      // shield face
      circle(ctx, shx, shy, 0.086);
      const faceG = ctx.createRadialGradient(shx - 0.025, shy - 0.03, 0.01, shx, shy, 0.095);
      faceG.addColorStop(0, elite ? '#a8454a' : '#87303a');
      faceG.addColorStop(0.65, '#571a26');
      faceG.addColorStop(1, '#2d0c16');
      ctx.fillStyle = faceG;
      ctx.fill();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.018;
      ctx.stroke();
      // shield heraldry: golden dragon wing / cross
      ctx.save();
      ctx.translate(shx, shy);
      ctx.rotate(-0.14);
      ctx.fillStyle = trim;
      ctx.strokeStyle = 'rgba(45,20,10,0.6)';
      ctx.lineWidth = 0.009;
      ctx.beginPath();
      ctx.moveTo(0, -0.05);
      ctx.quadraticCurveTo(0.048, -0.035, 0.036, 0.025);
      ctx.lineTo(0.008, 0.052);
      ctx.lineTo(-0.01, 0.014);
      ctx.lineTo(-0.04, 0.036);
      ctx.lineTo(-0.028, -0.018);
      ctx.quadraticCurveTo(-0.012, -0.04, 0, -0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5a1722';
      circle(ctx, 0.004, -0.004, 0.014);
      ctx.fill();
      ctx.restore();
      // shield boss and rivets
      circle(ctx, shx + 0.006, shy + 0.006, 0.022);
      const bossG = ctx.createRadialGradient(shx - 0.002, shy - 0.002, 0.002, shx + 0.006, shy + 0.006, 0.03);
      bossG.addColorStop(0, '#fffbe6');
      bossG.addColorStop(0.5, trim);
      bossG.addColorStop(1, '#8b5a22');
      ctx.fillStyle = bossG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.014;
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.35;
        circle(ctx, shx + Math.cos(a) * 0.097, shy + Math.sin(a) * 0.097, 0.011);
        ctx.fillStyle = trimHi;
        ctx.fill();
        ctx.strokeStyle = 'rgba(30,15,10,0.65)';
        ctx.lineWidth = 0.007;
        ctx.stroke();
      }
      // bright arc reflection on the rim
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 0.014;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(shx, shy, 0.108, Math.PI * 1.08, Math.PI * 1.52);
      ctx.stroke();

      // helmet with visor, plume and crest
      // plume flowing behind the helm
      ctx.beginPath();
      ctx.moveTo(0.085, -0.01);
      ctx.bezierCurveTo(0.055, -0.09, -0.015, -0.15 - flick, -0.095, -0.145 - flick * 1.5);
      ctx.bezierCurveTo(-0.045, -0.095 - flick, 0.005, -0.055, 0.045, 0.015);
      ctx.closePath();
      const plumeG = ctx.createLinearGradient(0.08, -0.04, -0.1, -0.14);
      plumeG.addColorStop(0, elite ? '#ffd36e' : '#d8493f');
      plumeG.addColorStop(0.55, elite ? '#e48a32' : '#a62d34');
      plumeG.addColorStop(1, elite ? '#ffe6a8' : '#691a27');
      ctx.fillStyle = plumeG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.028;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,238,190,0.48)';
      ctx.lineWidth = 0.012;
      ctx.beginPath();
      ctx.moveTo(0.07, -0.032);
      ctx.quadraticCurveTo(0.01, -0.1 - flick, -0.06, -0.13 - flick);
      ctx.stroke();

      // neck gorget
      ellipsePath(ctx, 0.08, 0, 0.085, 0.105, 0);
      ctx.fillStyle = steelLo;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.032;
      ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.016;
      ctx.beginPath();
      ctx.arc(0.078, 0, 0.082, Math.PI * 0.62, Math.PI * 1.38);
      ctx.stroke();

      // helm dome
      circle(ctx, 0.115, 0, 0.112);
      const hg = ctx.createRadialGradient(0.078, -0.04, 0.012, 0.115, 0, 0.125);
      hg.addColorStop(0, steelHi);
      hg.addColorStop(0.38, steelMid);
      hg.addColorStop(0.8, steelLo);
      hg.addColorStop(1, '#262b3c');
      ctx.fillStyle = hg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.stroke();
      // helmet crest ridge
      ctx.strokeStyle = 'rgba(255,255,255,0.62)';
      ctx.lineWidth = 0.018;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0.112, 0, 0.076, Math.PI * 1.08, Math.PI * 1.7);
      ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.016;
      ctx.beginPath();
      ctx.moveTo(0.045, 0);
      ctx.lineTo(0.175, 0);
      ctx.stroke();
      // visor / face slit
      ctx.fillStyle = '#16121d';
      rr(ctx, 0.158, -0.058, 0.038, 0.116, 0.018);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,224,172,0.35)';
      ctx.lineWidth = 0.01;
      ctx.stroke();
      // eye glints behind visor
      ctx.fillStyle = '#ffe7a8';
      circle(ctx, 0.178, -0.026, 0.009);
      ctx.fill();
      circle(ctx, 0.178, 0.026, 0.009);
      ctx.fill();
      // visor bars
      ctx.strokeStyle = steelLo;
      ctx.lineWidth = 0.012;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(0.182, i * 0.018 - 0.008); ctx.lineTo(0.188, i * 0.018 + 0.008); ctx.stroke();
      }
      // cheek guards
      for (const s of [-1, 1]) {
        ellipsePath(ctx, 0.125, s * 0.077, 0.054, 0.032, s * 0.28);
        ctx.fillStyle = s > 0 ? steelMid : steelLo;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.018;
        ctx.stroke();
      }
      // helm rivets
      for (const [hx2, hy2] of [[0.075, -0.08], [0.075, 0.08], [0.145, 0]]) {
        circle(ctx, hx2, hy2, 0.012);
        ctx.fillStyle = trimHi;
        ctx.fill();
        ctx.strokeStyle = 'rgba(35,20,10,0.65)';
        ctx.lineWidth = 0.008;
        ctx.stroke();
      }
      if (elite) {
        // gilded circlet with gem
        ctx.strokeStyle = trim;
        ctx.lineWidth = 0.022;
        ctx.beginPath();
        ctx.arc(0.112, 0, 0.094, Math.PI * 0.72, Math.PI * 1.28);
        ctx.stroke();
        ctx.strokeStyle = trimHi;
        ctx.lineWidth = 0.009;
        ctx.beginPath();
        ctx.arc(0.112, 0, 0.094, Math.PI * 0.82, Math.PI * 1.18);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0.094, -0.102);
        ctx.lineTo(0.114, -0.064);
        ctx.lineTo(0.134, -0.102);
        ctx.closePath();
        ctx.fillStyle = trim;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.016;
        ctx.stroke();
      }
    } else if (type === 'archer') {
      /* ---- ranger of the dark wood ---- */
      const elite = !!o.elite;
      const trim = elite ? '#ffe08a' : '#c99958';
      const strideA = Math.sin(walk * 2.0);
      const strideB = -strideA;

      // layered forest cloak
      ctx.beginPath();
      ctx.moveTo(-0.01, -0.14);
      ctx.bezierCurveTo(-0.14, -0.27 - flick, -0.29, -0.28 - flick * 1.4, -0.385, -0.14 - flick * 1.1);
      ctx.lineTo(-0.31, 0);
      ctx.lineTo(-0.385, 0.14 + flick * 1.1);
      ctx.bezierCurveTo(-0.29, 0.28 + flick * 1.4, -0.14, 0.27 + flick, -0.01, 0.14);
      ctx.closePath();
      const cloakG = ctx.createLinearGradient(0.0, -0.2, -0.36, 0.2);
      cloakG.addColorStop(0, '#4f8e6c');
      cloakG.addColorStop(0.38, '#2f664f');
      cloakG.addColorStop(0.8, '#1c4438');
      cloakG.addColorStop(1, '#102b27');
      ctx.fillStyle = cloakG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(9,28,23,0.45)';
      ctx.lineWidth = 0.024;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-0.03, -0.1 + i * 0.085);
        ctx.quadraticCurveTo(-0.17, -0.13 + i * 0.08 + flick * 0.5, -0.35, -0.12 + i * 0.08);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(220,245,205,0.22)';
      ctx.lineWidth = 0.016;
      ctx.beginPath();
      ctx.moveTo(-0.05, -0.128);
      ctx.quadraticCurveTo(-0.2, -0.225 - flick, -0.355, -0.132 - flick);
      ctx.stroke();
      ctx.restore();

      // boots and legs
      for (const s of [-1, 1]) {
        const stride = s > 0 ? strideA : strideB;
        ctx.save();
        ctx.translate(-0.025 + stride * 0.04, s * 0.1);
        ctx.rotate(stride * 0.16);
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.074;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-0.025, 0); ctx.lineTo(0.055, 0); ctx.stroke();
        ctx.strokeStyle = '#2e4d3b';
        ctx.lineWidth = 0.046;
        ctx.beginPath(); ctx.moveTo(-0.025, 0); ctx.lineTo(0.055, 0); ctx.stroke();
        ellipsePath(ctx, 0.078 + stride * 0.02, 0, 0.052, 0.04, 0);
        ctx.fillStyle = '#3d2b21';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.024;
        ctx.stroke();
        // leather boot cuff
        ctx.strokeStyle = trim;
        ctx.lineWidth = 0.016;
        ctx.beginPath(); ctx.moveTo(0.028, -0.03); ctx.lineTo(0.028, 0.03); ctx.stroke();
        ctx.restore();
      }

      // quiver on the back with fletched arrows
      ctx.save();
      ctx.translate(-0.115, -0.035);
      ctx.rotate(0.52);
      rr(ctx, -0.05, -0.16, 0.1, 0.29, 0.04);
      const qg = ctx.createLinearGradient(-0.05, -0.15, 0.05, 0.12);
      qg.addColorStop(0, '#a97446');
      qg.addColorStop(0.55, '#7c5338');
      qg.addColorStop(1, '#4e3021');
      ctx.fillStyle = qg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.03;
      ctx.stroke();
      // quiver stitching and rim
      ctx.strokeStyle = 'rgba(44,24,12,0.6)';
      ctx.lineWidth = 0.012;
      ctx.beginPath(); ctx.moveTo(-0.03, -0.1); ctx.lineTo(-0.03, 0.1); ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.018;
      ctx.beginPath(); ctx.moveTo(-0.045, -0.13); ctx.lineTo(0.045, -0.13); ctx.stroke();
      for (const ox of [-0.032, 0, 0.032]) {
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.028;
        ctx.beginPath(); ctx.moveTo(ox, -0.13); ctx.lineTo(ox - 0.018, -0.23); ctx.stroke();
        ctx.strokeStyle = '#e5d5aa';
        ctx.lineWidth = 0.015;
        ctx.beginPath(); ctx.moveTo(ox, -0.14); ctx.lineTo(ox - 0.018, -0.23); ctx.stroke();
        // arrowhead glint
        ctx.fillStyle = '#d9e1ea';
        ctx.beginPath(); ctx.moveTo(ox - 0.022, -0.225); ctx.lineTo(ox - 0.032, -0.25); ctx.lineTo(ox - 0.008, -0.236); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.01; ctx.stroke();
        // fletching
        ctx.fillStyle = '#cf453e';
        ctx.beginPath(); ctx.ellipse(ox - 0.012, -0.195, 0.02, 0.032, 0.45, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(40,10,14,0.6)'; ctx.lineWidth = 0.009; ctx.stroke();
      }
      ctx.restore();

      // tunic body
      ellipsePath(ctx, -0.005, 0, 0.158, 0.16, 0);
      const bg = ctx.createRadialGradient(-0.05, -0.055, 0.02, 0, 0, 0.2);
      bg.addColorStop(0, '#78bb90');
      bg.addColorStop(0.48, '#3f8262');
      bg.addColorStop(1, '#1a4034');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.stroke();
      // leather jerkin panel
      ctx.beginPath();
      ctx.moveTo(-0.085, -0.1);
      ctx.quadraticCurveTo(0.015, -0.13, 0.105, -0.065);
      ctx.lineTo(0.11, 0.065);
      ctx.quadraticCurveTo(0.015, 0.13, -0.085, 0.1);
      ctx.closePath();
      const jerkin = ctx.createLinearGradient(-0.08, -0.1, 0.1, 0.1);
      jerkin.addColorStop(0, '#9d704b');
      jerkin.addColorStop(0.5, '#765136');
      jerkin.addColorStop(1, '#4a2f22');
      ctx.fillStyle = jerkin;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.024;
      ctx.stroke();
      // lacing
      ctx.strokeStyle = '#e7c890';
      ctx.lineWidth = 0.014;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const lx = -0.015 + i * 0.035;
        ctx.beginPath();
        ctx.moveTo(lx, -0.026); ctx.lineTo(lx + 0.022, 0.026);
        ctx.moveTo(lx + 0.022, -0.026); ctx.lineTo(lx, 0.026);
        ctx.stroke();
      }
      // diagonal leather strap and buckle
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.05;
      ctx.beginPath(); ctx.moveTo(-0.085, -0.105); ctx.lineTo(0.095, 0.09); ctx.stroke();
      ctx.strokeStyle = '#b07a4d';
      ctx.lineWidth = 0.03;
      ctx.beginPath(); ctx.moveTo(-0.085, -0.105); ctx.lineTo(0.095, 0.09); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,224,170,0.28)';
      ctx.lineWidth = 0.01;
      ctx.beginPath(); ctx.moveTo(-0.078, -0.113); ctx.lineTo(0.086, 0.073); ctx.stroke();
      // belt & pouch
      ctx.strokeStyle = '#2e1c15';
      ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.moveTo(-0.02, -0.13); ctx.quadraticCurveTo(-0.043, 0, -0.02, 0.13); ctx.stroke();
      rr(ctx, 0.055, 0.064, 0.06, 0.052, 0.016);
      ctx.fillStyle = '#6d4a31';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.02;
      ctx.stroke();
      ctx.fillStyle = trim;
      circle(ctx, 0.085, 0.09, 0.011);
      ctx.fill();

      // hooded shoulders / leather mantle
      for (const s of [-1, 1]) {
        ellipsePath(ctx, -0.01, s * 0.157, 0.075, 0.062, s * 0.15);
        const sg = ctx.createRadialGradient(-0.025, s * 0.145, 0.01, -0.01, s * 0.16, 0.08);
        sg.addColorStop(0, '#b28454');
        sg.addColorStop(0.55, '#8d6040');
        sg.addColorStop(1, '#553522');
        ctx.fillStyle = sg;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.03;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,226,170,0.32)';
        ctx.lineWidth = 0.012;
        ctx.beginPath();
        ctx.arc(-0.01, s * 0.157, 0.052, s > 0 ? 1.4 : Math.PI - 1.4, s > 0 ? Math.PI - 0.2 : 0.2 + Math.PI, s < 0);
        ctx.stroke();
      }

      // recurve bow and nocked arrow
      ctx.save();
      ctx.translate(0.025, 0.19);
      ctx.rotate(-0.08 + Math.sin(walk * 2) * 0.055);
      // bow limbs
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.07;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.11, -0.205); ctx.quadraticCurveTo(0.13, -0.08, 0.145, 0); ctx.quadraticCurveTo(0.13, 0.08, -0.11, 0.205); ctx.stroke();
      const bowG = ctx.createLinearGradient(-0.1, -0.2, 0.15, 0.2);
      bowG.addColorStop(0, '#e2b06b');
      bowG.addColorStop(0.5, '#b67740');
      bowG.addColorStop(1, '#7a4a2b');
      ctx.strokeStyle = bowG;
      ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.moveTo(-0.11, -0.205); ctx.quadraticCurveTo(0.13, -0.08, 0.145, 0); ctx.quadraticCurveTo(0.13, 0.08, -0.11, 0.205); ctx.stroke();
      // limb tips and grip wraps
      for (const ey of [-0.205, 0.205]) {
        circle(ctx, -0.11, ey, 0.022);
        ctx.fillStyle = trim;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.014;
        ctx.stroke();
      }
      ctx.strokeStyle = '#2e1c15';
      ctx.lineWidth = 0.03;
      ctx.beginPath(); ctx.moveTo(0.135, -0.028); ctx.lineTo(0.135, 0.028); ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.012;
      ctx.beginPath(); ctx.moveTo(0.135, -0.03); ctx.lineTo(0.135, 0.03); ctx.stroke();
      // taut string
      ctx.strokeStyle = 'rgba(250,240,215,0.8)';
      ctx.lineWidth = 0.012;
      ctx.beginPath(); ctx.moveTo(-0.11, -0.205); ctx.lineTo(0.04, 0); ctx.lineTo(-0.11, 0.205); ctx.stroke();
      // nocked arrow
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.024;
      ctx.beginPath(); ctx.moveTo(0.04, 0); ctx.lineTo(0.25, 0); ctx.stroke();
      ctx.strokeStyle = '#e8d8b2';
      ctx.lineWidth = 0.012;
      ctx.beginPath(); ctx.moveTo(0.04, 0); ctx.lineTo(0.25, 0); ctx.stroke();
      ctx.fillStyle = '#dde4ee';
      ctx.beginPath(); ctx.moveTo(0.25, 0); ctx.lineTo(0.292, -0.022); ctx.lineTo(0.282, 0); ctx.lineTo(0.292, 0.022); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.012; ctx.stroke();
      ctx.fillStyle = '#cf453e';
      ctx.beginPath(); ctx.moveTo(0.045, 0); ctx.lineTo(0.018, -0.028); ctx.lineTo(0.072, -0.018); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(40,10,14,0.65)'; ctx.lineWidth = 0.009; ctx.stroke();
      ctx.restore();

      // layered hood with deep shadow and face
      ctx.beginPath();
      ctx.moveTo(0.085, -0.09);
      ctx.bezierCurveTo(0.01, -0.16 - flick * 0.4, -0.12, -0.14 - flick, -0.205, -0.095 - flick);
      ctx.quadraticCurveTo(-0.085, -0.03, -0.035, 0.02);
      ctx.quadraticCurveTo(-0.085, 0.07, -0.005, 0.1);
      ctx.closePath();
      const hoodG = ctx.createLinearGradient(0.05, -0.12, -0.2, 0.1);
      hoodG.addColorStop(0, '#508b6b');
      hoodG.addColorStop(0.45, '#2f664d');
      hoodG.addColorStop(1, '#173a31');
      ctx.fillStyle = hoodG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.034;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(214,244,218,0.26)';
      ctx.lineWidth = 0.014;
      ctx.beginPath();
      ctx.moveTo(0.06, -0.1);
      ctx.quadraticCurveTo(-0.05, -0.125 - flick * 0.4, -0.16, -0.098 - flick * 0.5);
      ctx.stroke();
      // feather tucked in the hood
      ctx.save();
      ctx.translate(-0.035, -0.115);
      ctx.rotate(-0.55 + Math.sin(time * 2 + walk) * 0.04);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(0.06, -0.045, 0.13, -0.04);
      ctx.quadraticCurveTo(0.08, 0.01, 0, 0);
      ctx.closePath();
      ctx.fillStyle = elite ? '#ffd47a' : '#c9a36a';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.016;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,245,210,0.5)';
      ctx.lineWidth = 0.008;
      ctx.beginPath(); ctx.moveTo(0.01, -0.008); ctx.lineTo(0.115, -0.038); ctx.stroke();
      ctx.restore();

      // hood interior and face
      circle(ctx, 0.105, 0, 0.112);
      const hg = ctx.createRadialGradient(0.075, -0.04, 0.01, 0.105, 0, 0.125);
      hg.addColorStop(0, '#6fb58d');
      hg.addColorStop(0.5, '#3a7b5c');
      hg.addColorStop(1, '#1b4637');
      ctx.fillStyle = hg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.stroke();
      // shadowed face opening
      ellipsePath(ctx, 0.148, 0, 0.063, 0.072, 0);
      ctx.fillStyle = '#17121f';
      ctx.fill();
      ctx.strokeStyle = 'rgba(9,26,22,0.7)';
      ctx.lineWidth = 0.02;
      ctx.stroke();
      // face plane
      ellipsePath(ctx, 0.158, 0, 0.043, 0.052, 0);
      const faceG = ctx.createLinearGradient(0.12, -0.05, 0.19, 0.05);
      faceG.addColorStop(0, '#f2c79d');
      faceG.addColorStop(0.65, '#d39b73');
      faceG.addColorStop(1, '#8a5a45');
      ctx.fillStyle = faceG;
      ctx.fill();
      // eyes with glint
      for (const s of [-1, 1]) {
        ellipsePath(ctx, 0.174, s * 0.022, 0.012, 0.008, 0);
        ctx.fillStyle = '#1b1320';
        ctx.fill();
        circle(ctx, 0.177, s * 0.022 - 0.002, 0.004);
        ctx.fillStyle = '#fff0c2';
        ctx.fill();
      }
      // scarf / cowl wrap at the neck
      ctx.beginPath();
      ctx.moveTo(0.035, -0.075);
      ctx.quadraticCurveTo(0.11, -0.055, 0.105, 0.0);
      ctx.quadraticCurveTo(0.11, 0.055, 0.035, 0.075);
      ctx.quadraticCurveTo(0.065, 0.0, 0.035, -0.075);
      ctx.closePath();
      ctx.fillStyle = elite ? '#b99052' : '#5d4530';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.028;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,232,185,0.26)';
      ctx.lineWidth = 0.012;
      ctx.beginPath();
      ctx.moveTo(0.05, -0.058);
      ctx.quadraticCurveTo(0.09, -0.03, 0.088, 0.02);
      ctx.stroke();
    } else if (type === 'crusader' || type === 'templar' || type === 'blackguard' || type === 'boss') {
      drawKnightVariant(ctx, o, type);
    } else {
      /* ---- arcane invoker ---- */
      const elite = !!o.elite;
      const trim = elite ? '#ffe08a' : '#e8c06a';

      // arcane sigil underfoot
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = 'rgba(122,226,255,0.42)';
      ctx.lineWidth = 0.016;
      ctx.setLineDash([0.05, 0.035]);
      ctx.lineDashOffset = -time * 0.25;
      circle(ctx, 0, 0, 0.25);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      // layered flowing robe tail
      ctx.beginPath();
      ctx.moveTo(-0.015, -0.15);
      ctx.bezierCurveTo(-0.15, -0.29 - flick, -0.32, -0.3 - flick * 1.4, -0.45, -0.15 - flick * 1.2);
      ctx.quadraticCurveTo(-0.36, -0.05 - flick * 0.3, -0.44, 0.02);
      ctx.quadraticCurveTo(-0.36, 0.09 + flick * 0.4, -0.45, 0.17 + flick * 1.2);
      ctx.bezierCurveTo(-0.32, 0.3 + flick * 1.4, -0.15, 0.29 + flick, -0.015, 0.15);
      ctx.closePath();
      const robeTail = ctx.createLinearGradient(0.0, -0.2, -0.4, 0.2);
      robeTail.addColorStop(0, '#6e4ad0');
      robeTail.addColorStop(0.35, '#442b8f');
      robeTail.addColorStop(0.78, '#281658');
      robeTail.addColorStop(1, '#150b34');
      ctx.fillStyle = robeTail;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // starry trim and layered folds on the robe tail
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(18,8,48,0.48)';
      ctx.lineWidth = 0.024;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-0.03, -0.1 + i * 0.085);
        ctx.quadraticCurveTo(-0.18, -0.13 + i * 0.08 + flick * 0.5, -0.38, -0.13 + i * 0.085);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,224,150,0.5)';
      ctx.lineWidth = 0.02;
      ctx.beginPath();
      ctx.moveTo(-0.05, -0.14);
      ctx.quadraticCurveTo(-0.21, -0.27 - flick, -0.4, -0.15 - flick);
      ctx.moveTo(-0.05, 0.14);
      ctx.quadraticCurveTo(-0.21, 0.27 + flick, -0.4, 0.15 + flick);
      ctx.stroke();
      // embroidered stars and moons
      const starSpots = [[-0.12, -0.075], [-0.23, 0.085], [-0.31, -0.035], [-0.185, -0.015], [-0.29, 0.11]];
      starSpots.forEach(([sx, sy], i) => {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,224,145,0.9)' : 'rgba(145,238,255,0.85)';
        starPath(ctx, sx, sy + flick * 0.2, 0.026 + (i % 2) * 0.008, 4, 0.4, 0.3 + i * 0.4);
        ctx.fill();
      });
      // crescent moon
      ctx.strokeStyle = 'rgba(237,220,255,0.6)';
      ctx.lineWidth = 0.016;
      ctx.beginPath();
      ctx.arc(-0.26, -0.075, 0.045, 0.4, Math.PI * 1.65);
      ctx.stroke();
      ctx.restore();

      // robe body
      ellipsePath(ctx, -0.01, 0, 0.172, 0.176, 0);
      const bg = ctx.createRadialGradient(-0.055, -0.065, 0.02, 0, 0, 0.215);
      bg.addColorStop(0, '#b69aff');
      bg.addColorStop(0.36, '#7250d4');
      bg.addColorStop(0.76, '#3a227f');
      bg.addColorStop(1, '#22114f');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.038;
      ctx.stroke();

      // robe overlay panels and gold trim
      ctx.beginPath();
      ctx.moveTo(-0.095, -0.11);
      ctx.quadraticCurveTo(0.015, -0.15, 0.12, -0.07);
      ctx.lineTo(0.12, 0.07);
      ctx.quadraticCurveTo(0.015, 0.15, -0.095, 0.11);
      ctx.closePath();
      const panelG = ctx.createLinearGradient(-0.09, -0.12, 0.11, 0.12);
      panelG.addColorStop(0, 'rgba(172,134,255,0.35)');
      panelG.addColorStop(0.5, 'rgba(54,32,122,0.24)');
      panelG.addColorStop(1, 'rgba(16,8,46,0.5)');
      ctx.fillStyle = panelG;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,217,145,0.55)';
      ctx.lineWidth = 0.018;
      ctx.stroke();
      // front sash and arcane amulet
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.046;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.055, -0.155); ctx.quadraticCurveTo(0.045, 0, -0.055, 0.155); ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.028;
      ctx.beginPath(); ctx.moveTo(-0.055, -0.155); ctx.quadraticCurveTo(0.045, 0, -0.055, 0.155); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,246,210,0.5)';
      ctx.lineWidth = 0.009;
      ctx.beginPath(); ctx.moveTo(-0.052, -0.145); ctx.quadraticCurveTo(0.042, 0, -0.052, 0.145); ctx.stroke();
      // glowing amulet
      const amX = 0.032, amY = 0.02;
      const amGlow = ctx.createRadialGradient(amX, amY, 0.005, amX, amY, 0.09);
      amGlow.addColorStop(0, 'rgba(135,240,255,0.85)');
      amGlow.addColorStop(0.45, 'rgba(85,180,255,0.25)');
      amGlow.addColorStop(1, 'rgba(85,180,255,0)');
      ctx.fillStyle = amGlow;
      circle(ctx, amX, amY, 0.09);
      ctx.fill();
      starPath(ctx, amX, amY, 0.044, 4, 0.42, time * 0.6 + walk * 0.2);
      const amG = ctx.createLinearGradient(amX - 0.04, amY - 0.04, amX + 0.04, amY + 0.04);
      amG.addColorStop(0, '#ffffff');
      amG.addColorStop(0.45, '#7fe9ff');
      amG.addColorStop(1, '#2b77dc');
      ctx.fillStyle = amG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.02;
      ctx.stroke();

      // belt / rope cord with tassel
      ctx.strokeStyle = '#2b1a19';
      ctx.lineWidth = 0.04;
      ctx.beginPath(); ctx.moveTo(-0.025, -0.14); ctx.quadraticCurveTo(-0.055, 0, -0.025, 0.14); ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.024;
      ctx.beginPath(); ctx.moveTo(-0.025, -0.14); ctx.quadraticCurveTo(-0.055, 0, -0.025, 0.14); ctx.stroke();
      ctx.fillStyle = trim;
      circle(ctx, -0.027, 0.01, 0.028);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.016;
      ctx.stroke();
      ctx.fillStyle = '#74ecff';
      circle(ctx, -0.027, 0.01, 0.013);
      ctx.fill();

      // wide sleeves
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.translate(-0.015, s * 0.17);
        ctx.rotate(s * 0.16);
        ellipsePath(ctx, 0, 0, 0.09, 0.062, 0);
        const sleeveG = ctx.createLinearGradient(-0.06, -0.04, 0.08, 0.05);
        sleeveG.addColorStop(0, '#8f6eee');
        sleeveG.addColorStop(0.55, '#5a3ab2');
        sleeveG.addColorStop(1, '#301a70');
        ctx.fillStyle = sleeveG;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.03;
        ctx.stroke();
        ctx.strokeStyle = trim;
        ctx.lineWidth = 0.016;
        ctx.beginPath();
        ctx.ellipse(0.035, 0, 0.038, 0.048, 0, -1.1, 1.1);
        ctx.stroke();
        ctx.restore();
      }
      // free hand with arcane spark
      circle(ctx, 0.075, 0.19, 0.034);
      ctx.fillStyle = '#e7bd98';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.022;
      ctx.stroke();
      ctx.fillStyle = 'rgba(148,240,255,0.9)';
      circle(ctx, 0.085, 0.205, 0.012);
      ctx.fill();

      // ornate staff with glowing orb and runes
      ctx.save();
      ctx.translate(-0.035, 0.2);
      ctx.rotate(-0.12 + Math.sin(walk * 2) * 0.04);
      // shaft
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.068;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.17, 0.035); ctx.lineTo(0.26, -0.012); ctx.stroke();
      const staffG = ctx.createLinearGradient(-0.16, 0, 0.26, 0);
      staffG.addColorStop(0, '#6c4228');
      staffG.addColorStop(0.45, '#b08050');
      staffG.addColorStop(0.75, '#7e5230');
      staffG.addColorStop(1, '#4e2d1c');
      ctx.strokeStyle = staffG;
      ctx.lineWidth = 0.038;
      ctx.beginPath(); ctx.moveTo(-0.17, 0.035); ctx.lineTo(0.26, -0.012); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,236,200,0.35)';
      ctx.lineWidth = 0.01;
      ctx.beginPath(); ctx.moveTo(-0.15, 0.028); ctx.lineTo(0.23, -0.014); ctx.stroke();
      // gold bindings along the shaft
      for (const bx of [-0.06, 0.07]) {
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.036;
        ctx.beginPath(); ctx.moveTo(bx, 0.018); ctx.lineTo(bx + 0.012, -0.008); ctx.stroke();
        ctx.strokeStyle = trim;
        ctx.lineWidth = 0.02;
        ctx.beginPath(); ctx.moveTo(bx, 0.018); ctx.lineTo(bx + 0.012, -0.008); ctx.stroke();
      }
      // crescent cradle
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.052;
      ctx.beginPath(); ctx.arc(0.31, -0.018, 0.085, -1.2, 1.45); ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.032;
      ctx.beginPath(); ctx.arc(0.31, -0.018, 0.085, -1.2, 1.45); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,249,214,0.6)';
      ctx.lineWidth = 0.01;
      ctx.beginPath(); ctx.arc(0.31, -0.018, 0.085, -0.95, 0.75); ctx.stroke();
      // orb halo
      const pulse = 0.92 + Math.sin(time * 5.5 + walk) * 0.12;
      const ox = 0.315, oy = -0.018;
      const halo = ctx.createRadialGradient(ox, oy, 0.01, ox, oy, 0.2 * pulse);
      halo.addColorStop(0, 'rgba(170,246,255,0.85)');
      halo.addColorStop(0.42, 'rgba(90,190,255,0.35)');
      halo.addColorStop(1, 'rgba(90,180,255,0)');
      ctx.fillStyle = halo;
      circle(ctx, ox, oy, 0.2 * pulse);
      ctx.fill();
      // orbiting rune arcs
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(time * 1.4 + walk);
      ctx.strokeStyle = 'rgba(170,246,255,0.55)';
      ctx.lineWidth = 0.012;
      ctx.setLineDash([0.035, 0.03]);
      circle(ctx, 0, 0, 0.115);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      // orb
      circle(ctx, ox, oy, 0.068);
      const og = ctx.createRadialGradient(ox - 0.02, oy - 0.022, 0.005, ox, oy, 0.078);
      og.addColorStop(0, '#ffffff');
      og.addColorStop(0.35, '#8deeff');
      og.addColorStop(0.78, '#2f88e9');
      og.addColorStop(1, '#153d99');
      ctx.fillStyle = og;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.028;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      circle(ctx, ox - 0.022, oy - 0.024, 0.016);
      ctx.fill();
      ctx.restore();

      // flowing white beard beneath the hat
      ctx.beginPath();
      ctx.moveTo(0.13, 0.02);
      ctx.bezierCurveTo(0.17, 0.035, 0.165, 0.095, 0.105, 0.125 + flick * 0.4);
      ctx.quadraticCurveTo(0.075, 0.075, 0.055, 0.07);
      ctx.quadraticCurveTo(0.065, 0.035, 0.08, 0.025);
      ctx.closePath();
      const beardG = ctx.createLinearGradient(0.12, 0.02, 0.11, 0.13);
      beardG.addColorStop(0, '#fbfdff');
      beardG.addColorStop(0.55, '#d3dcf3');
      beardG.addColorStop(1, '#8993bc');
      ctx.fillStyle = beardG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.026;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(72,82,128,0.42)';
      ctx.lineWidth = 0.012;
      ctx.beginPath(); ctx.moveTo(0.12, 0.045); ctx.quadraticCurveTo(0.132, 0.078, 0.108, 0.11); ctx.stroke();

      // shadowed face, nose and glowing eyes
      circle(ctx, 0.105, 0, 0.115);
      const faceG = ctx.createRadialGradient(0.085, -0.035, 0.01, 0.11, 0, 0.125);
      faceG.addColorStop(0, '#e7bd9a');
      faceG.addColorStop(0.55, '#b4836b');
      faceG.addColorStop(1, '#6c4a48');
      ctx.fillStyle = faceG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.03;
      ctx.stroke();
      // nose
      ellipsePath(ctx, 0.175, 0, 0.032, 0.025, 0);
      ctx.fillStyle = '#d9a886';
      ctx.fill();
      ctx.strokeStyle = 'rgba(32,16,28,0.48)';
      ctx.lineWidth = 0.014;
      ctx.stroke();
      // eyes glowing with arcane light
      for (const s of [-1, 1]) {
        const eg = ctx.createRadialGradient(0.15, s * 0.04, 0.004, 0.15, s * 0.04, 0.045);
        eg.addColorStop(0, 'rgba(170,246,255,0.95)');
        eg.addColorStop(0.5, 'rgba(100,210,255,0.4)');
        eg.addColorStop(1, 'rgba(100,200,255,0)');
        ctx.fillStyle = eg;
        circle(ctx, 0.15, s * 0.04, 0.045);
        ctx.fill();
        ellipsePath(ctx, 0.153, s * 0.04, 0.018, 0.012, 0);
        ctx.fillStyle = '#f2ffff';
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 0.012;
        ctx.stroke();
        circle(ctx, 0.155, s * 0.04, 0.005);
        ctx.fillStyle = '#1a4b88';
        ctx.fill();
        // bushy white eyebrow
        ctx.strokeStyle = 'rgba(240,248,255,0.9)';
        ctx.lineWidth = 0.018;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0.115, s * 0.06); ctx.quadraticCurveTo(0.15, s * 0.085, 0.185, s * 0.06); ctx.stroke();
      }

      // wide-brimmed wizard hat with constellation
      // brim shadow
      ellipsePath(ctx, 0.105, 0.015, 0.168, 0.168, 0);
      ctx.fillStyle = 'rgba(10,5,22,0.55)';
      ctx.fill();
      // brim
      circle(ctx, 0.105, 0, 0.158);
      const brimG = ctx.createRadialGradient(0.07, -0.05, 0.01, 0.105, 0, 0.17);
      brimG.addColorStop(0, '#bda2ff');
      brimG.addColorStop(0.4, '#7250d8');
      brimG.addColorStop(0.8, '#3e268e');
      brimG.addColorStop(1, '#231253');
      ctx.fillStyle = brimG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.036;
      ctx.stroke();
      // brim edge highlight
      ctx.strokeStyle = 'rgba(236,220,255,0.32)';
      ctx.lineWidth = 0.014;
      ctx.beginPath();
      ctx.arc(0.105, 0, 0.147, Math.PI * 1.05, Math.PI * 1.65);
      ctx.stroke();
      // hat crown
      circle(ctx, 0.105, 0, 0.102);
      const crownG = ctx.createRadialGradient(0.07, -0.05, 0.01, 0.105, 0, 0.12);
      crownG.addColorStop(0, '#cbb6ff');
      crownG.addColorStop(0.45, '#7e5ee6');
      crownG.addColorStop(1, '#352078');
      ctx.fillStyle = crownG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.032;
      ctx.stroke();
      // hat band
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.044;
      circle(ctx, 0.105, 0, 0.078);
      ctx.stroke();
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.028;
      circle(ctx, 0.105, 0, 0.078);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,249,214,0.55)';
      ctx.lineWidth = 0.009;
      ctx.beginPath();
      ctx.arc(0.105, 0, 0.081, Math.PI * 0.95, Math.PI * 1.55);
      ctx.stroke();
      // golden buckle at front
      rr(ctx, 0.172, -0.032, 0.042, 0.064, 0.012);
      ctx.fillStyle = trim;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.018;
      ctx.stroke();
      ctx.fillStyle = '#4a2a86';
      rr(ctx, 0.183, -0.018, 0.02, 0.036, 0.006);
      ctx.fill();
      // bent hat tip
      ctx.beginPath();
      ctx.moveTo(0.095, -0.088);
      ctx.quadraticCurveTo(0.19, -0.045, 0.24, 0.052);
      ctx.quadraticCurveTo(0.155, 0.035, 0.095, 0.085);
      ctx.closePath();
      const tipG = ctx.createLinearGradient(0.1, -0.08, 0.24, 0.06);
      tipG.addColorStop(0, '#a98bff');
      tipG.addColorStop(0.55, '#7250d8');
      tipG.addColorStop(1, '#3a2187');
      ctx.fillStyle = tipG;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.032;
      ctx.stroke();
      // stars on the crown and tip
      for (const [sx2, sy2, sr] of [[0.075, -0.055, 0.018], [0.19, 0.025, 0.015], [0.135, -0.02, 0.012]]) {
        ctx.fillStyle = 'rgba(255,235,163,0.92)';
        starPath(ctx, sx2, sy2, sr, 4, 0.35, 0.2);
        ctx.fill();
      }
      // glimmering tip star
      const tipPulse = 0.8 + 0.2 * Math.sin(time * 4.2 + walk);
      const tipGlow = ctx.createRadialGradient(0.24, 0.052, 0.005, 0.24, 0.052, 0.07 * tipPulse);
      tipGlow.addColorStop(0, 'rgba(255,245,190,0.9)');
      tipGlow.addColorStop(1, 'rgba(255,225,130,0)');
      ctx.fillStyle = tipGlow;
      circle(ctx, 0.24, 0.052, 0.07 * tipPulse);
      ctx.fill();
      circle(ctx, 0.24, 0.052, 0.024);
      ctx.fillStyle = '#ffe28a';
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 0.016;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      circle(ctx, 0.233, 0.045, 0.008);
      ctx.fill();
    }

    ctx.restore();

    // cold tint over the body
    if (o.slow) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      ellipsePath(ctx, x, y - 0.02, (o.boss ? 0.36 : 0.27) * S, (o.boss ? 0.38 : 0.29) * S, 0);
      ctx.fillStyle = '#8fe7ff';
      ctx.fill();
      ctx.restore();
    }

    // solid ice shell for Frost Nova victims
    if (o.frozen) {
      ctx.save();
      const bx = x, by = y - 0.02;
      const bw = (o.boss ? 0.43 : 0.33) * S, bh = (o.boss ? 0.5 : 0.4) * S;
      const shard = (ox, oy, w, h, rot) => {
        ctx.save();
        ctx.translate(bx + ox, by + oy);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.moveTo(0, -h); ctx.lineTo(w, 0); ctx.lineTo(0, h); ctx.lineTo(-w, 0); ctx.closePath();
        ctx.fillStyle = 'rgba(150,225,255,0.28)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(224,250,255,0.85)';
        ctx.lineWidth = 0.022;
        ctx.stroke();
        ctx.restore();
      };
      shard(0, 0.02, bw, bh, 0.05);
      shard(0.06 * S, 0.23 * S, 0.17 * S, 0.28 * S, -0.3);
      shard(-0.07 * S, 0.24 * S, 0.15 * S, 0.24 * S, 0.34);
      // sheen streak across the ice
      ctx.globalAlpha = 0.55;
      ctx.strokeStyle = '#f2fdff';
      ctx.lineWidth = 0.028;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 0.16 * S, by - 0.18 * S);
      ctx.lineTo(bx - 0.04 * S, by - 0.3 * S);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx + 0.11 * S, by - 0.05 * S);
      ctx.lineTo(bx + 0.17 * S, by - 0.14 * S);
      ctx.stroke();
      // frozen snowflake hovering above the head
      const sy = by - (o.boss ? 0.78 : 0.62) * S;
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#e6fbff';
      ctx.lineWidth = 0.026;
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI / 3 + time * 0.6;
        ctx.beginPath();
        ctx.moveTo(bx - Math.cos(a) * 0.1 * S, sy - Math.sin(a) * 0.1 * S);
        ctx.lineTo(bx + Math.cos(a) * 0.1 * S, sy + Math.sin(a) * 0.1 * S);
        ctx.stroke();
      }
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
      ellipsePath(ctx, x, y, (o.boss ? 0.34 : 0.26) * S, (o.boss ? 0.34 : 0.26) * S, 0);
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
    const boss = !!o.boss;
    const w = width * (boss ? 1.24 : o.elite ? 1.28 : 1) * (o.carried ? 1.14 : 1);
    const h = boss ? 0.115 : o.elite ? 0.086 : 0.068;
    const x0 = x - w / 2, y0 = y - h / 2;
    const p = Math.max(0, Math.min(1, pct));
    ctx.save();
    if (boss) {
      // boss nameplate
      const isKu = !!(global.I18n && global.I18n.isRTL());
      const bossLabel = (global.I18n && global.I18n.t('canvas.boss')) || 'THE GIANT KING';
      ctx.font = isKu
        ? '700 0.15px "Noto Sans Arabic", Tahoma, sans-serif'
        : '700 0.17px "Trebuchet MS", "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 0.045;
      ctx.strokeStyle = 'rgba(10,5,14,0.92)';
      if ('direction' in ctx) ctx.direction = isKu ? 'rtl' : 'ltr';
      ctx.strokeText(bossLabel, x, y0 - 0.165);
      ctx.fillStyle = '#ffe0a0';
      ctx.fillText(bossLabel, x, y0 - 0.165);
    }
    rr(ctx, x0 - (boss ? 0.032 : 0.022), y0 - (boss ? 0.032 : 0.022), w + (boss ? 0.064 : 0.044), h + (boss ? 0.064 : 0.044), h / 2 + (boss ? 0.032 : 0.022));
    ctx.fillStyle = boss ? 'rgba(14,6,12,0.94)' : 'rgba(8,5,14,0.86)';
    ctx.fill();
    ctx.strokeStyle = boss ? 'rgba(255,196,92,0.95)' : o.carried ? 'rgba(255,214,120,0.9)' : 'rgba(0,0,0,0.78)';
    ctx.lineWidth = boss ? 0.032 : o.carried ? 0.03 : 0.022;
    ctx.stroke();
    if (p > 0) {
      let col, top;
      if (boss) {
        col = p > 0.5 ? '#ff7a36' : p > 0.25 ? '#ff4b3e' : '#d2263c';
        top = p > 0.5 ? '#ffd27a' : p > 0.25 ? '#ff9d6e' : '#ff7a8e';
      } else {
        col = p > 0.55 ? '#5ee06a' : p > 0.28 ? '#ffc147' : '#ff5b55';
        top = p > 0.55 ? '#b4ffb0' : p > 0.28 ? '#ffe6a1' : '#ffb0aa';
      }
      const g = ctx.createLinearGradient(x0, y0, x0, y0 + h);
      g.addColorStop(0, top);
      g.addColorStop(0.45, col);
      g.addColorStop(1, col);
      rr(ctx, x0, y0, Math.max(h, w * p), h, h / 2);
      ctx.fillStyle = g;
      ctx.fill();
      if (boss) {
        // segment ticks across the boss health bar
        ctx.strokeStyle = 'rgba(28,10,12,0.55)';
        ctx.lineWidth = 0.012;
        for (let i = 1; i < 8; i++) {
          const tx = x0 + (w * i) / 8;
          ctx.beginPath(); ctx.moveTo(tx, y0 + 0.012); ctx.lineTo(tx, y0 + h - 0.012); ctx.stroke();
        }
      }
    }
    if (boss) {
      // royal crown left of the bar
      const cx = x0 - 0.13, cy = y;
      ctx.fillStyle = '#ffd25e';
      ctx.strokeStyle = '#1a0f0a';
      ctx.lineWidth = 0.024;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 0.075, cy + 0.06);
      ctx.lineTo(cx - 0.095, cy - 0.055);
      ctx.lineTo(cx - 0.03, cy - 0.005);
      ctx.lineTo(cx, cy - 0.085);
      ctx.lineTo(cx + 0.03, cy - 0.005);
      ctx.lineTo(cx + 0.095, cy - 0.055);
      ctx.lineTo(cx + 0.075, cy + 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      circle(ctx, cx, cy + 0.012, 0.018);
      ctx.fillStyle = '#ff6a3d'; ctx.fill();
    }
    if (o.elite && !boss) {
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

    // realistic soft ground shadow beneath the egg
    if (o.shadow !== false) {
      ctx.save();
      ellipsePath(ctx, s * 0.10, s * 0.52, s * 0.38, s * 0.13, 0);
      const eggShadow = ctx.createRadialGradient(s * 0.10, s * 0.52, s * 0.02, s * 0.10, s * 0.52, s * 0.38);
      eggShadow.addColorStop(0, 'rgba(0,0,0,0.48)');
      eggShadow.addColorStop(0.62, 'rgba(0,0,0,0.26)');
      eggShadow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = eggShadow;
      ctx.fill();
      ctx.restore();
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
    // licking side wisp
    const wisp = Math.sin(time * 8.2 + ph * 1.7);
    ctx.beginPath();
    ctx.moveTo(-0.055 * s, 0.045 * s);
    ctx.quadraticCurveTo(-0.16 * s, -0.04 * s, (-0.09 + wisp * 0.06) * s, (-0.2 - wisp * 0.025) * s);
    ctx.quadraticCurveTo(-0.02 * s, -0.09 * s, 0.02 * s, 0.035 * s);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,128,34,0.5)';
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
    // stray embers spiralling up from the brazier
    for (let i = 0; i < 4; i++) {
      const t = (time * (0.5 + i * 0.17) + ph * 1.3 + i * 0.29) % 1;
      const ex = (Math.sin(time * (3.2 + i * 0.4) + i * 2 + ph) * (0.1 + i * 0.025) + Math.sin(t * 5 + i) * 0.03) * s;
      const ey = -0.2 * s - t * (0.4 + i * 0.05) * s;
      ctx.globalAlpha = Math.sin(t * Math.PI) * 0.85;
      circle(ctx, ex, ey, (0.014 + (i % 2) * 0.007) * s);
      ctx.fillStyle = i % 2 ? '#ffb347' : '#ffe08a';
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

  /* =========================================================
     ENEMY BOOK PORTRAITS
     ========================================================= */
  const PORTRAIT_GLOWS = {
    peasant: ['rgba(255,214,130,0.5)', 'rgba(170,105,45,0.16)'],
    thief:   ['rgba(190,170,255,0.5)', 'rgba(78,52,140,0.18)'],
    hunter:  ['rgba(170,230,150,0.46)', 'rgba(58,105,58,0.16)'],
    mage:    ['rgba(150,190,255,0.52)', 'rgba(80,60,165,0.2)'],
    priest:  ['rgba(205,240,160,0.52)', 'rgba(90,135,70,0.16)']
  };

  function drawEnemyPortrait(canvas, type, opts) {
    if (!canvas) return;
    const o = opts || {};
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.54;
    const scale = Math.min(w, h) * (o.large ? 1.22 : 1.12);
    const glow = PORTRAIT_GLOWS[type] || PORTRAIT_GLOWS.peasant;

    // soft radial aura behind the figure
    ctx.save();
    const aura = ctx.createRadialGradient(cx, cy - h * 0.02, scale * 0.02, cx, cy, scale * 0.42);
    aura.addColorStop(0, glow[0]);
    aura.addColorStop(0.55, glow[1]);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, scale * 0.43, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    drawEnemy(ctx, {
      type: type,
      x: 0, y: 0, radius: 0.26,
      angle: -0.06,
      walk: type === 'thief' ? 1.25 : 1.05,
      time: 1.45,
      age: 1,
      elite: false, boss: false,
      stealth: false,
      waiting: false,
      healing: type === 'priest',
      slow: false, poison: false, frozen: false,
      hitFlash: 0,
      carryPalette: null
    });
    ctx.restore();
  }

  global.Units = {
    drawTower, drawTowerPortrait, drawEnemy, drawEnemyPortrait, drawHealthBar,
    drawEgg, drawBrokenEgg, drawProjectile, drawFlame,
    drawRangeRing, drawBuildTile, drawParticle, starPath
  };
})(window);
