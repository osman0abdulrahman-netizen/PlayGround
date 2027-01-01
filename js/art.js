/* Lair Defense — static dungeon board art (floor, path, nest, gate, decor) */
(function (global) {
  'use strict';

  const U = 100; // offscreen pixels per tile

  /* ---------------- generic helpers ---------------- */
  function rr(ctx, x, y, w, h, r) {
    const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function ellipsePath(ctx, x, y, rx, ry, rot) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.0001, rx), Math.max(0.0001, ry), rot || 0, 0, Math.PI * 2);
  }

  function circle(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(0.0001, r), 0, Math.PI * 2);
  }

  function h2(a, b, c) {
    const v = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453123;
    return v - Math.floor(v);
  }

  function hexA(hex, a) {
    const n = parseInt(hex.replace('#', ''), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return `rgba(${r},${g},${b},${a})`;
  }

  /* ---------------- floor ---------------- */
  function drawFloorTile(c, col, row, layout) {
    const x = col * U, y = row * U;
    const a = h2(col, row, 1), b = h2(col, row, 2), d = h2(col, row, 3), e = h2(col, row, 4);
    const hue = 243 + (b - 0.5) * 24;
    const sat = 14 + b * 9;
    const light = 10.2 + a * 4.4;

    c.save();
    rr(c, x + 3, y + 3, U - 6, U - 6, 10);
    c.fillStyle = `hsl(${hue},${sat}%,${light}%)`;
    c.fill();
    c.clip();

    // soft directional light on every slab
    const g = c.createLinearGradient(x, y, x + U, y + U);
    g.addColorStop(0, 'rgba(255,240,255,0.065)');
    g.addColorStop(0.42, 'rgba(255,255,255,0.005)');
    g.addColorStop(1, 'rgba(0,0,0,0.26)');
    c.fillStyle = g;
    c.fillRect(x, y, U, U);

    // chiselled borders
    c.strokeStyle = 'rgba(4,2,10,0.5)';
    c.lineWidth = 2;
    rr(c, x + 4.5, y + 4.5, U - 9, U - 9, 8);
    c.stroke();
    c.strokeStyle = 'rgba(190,175,255,0.07)';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(x + 12, y + 6.5);
    c.lineTo(x + U - 14, y + 6.5);
    c.stroke();

    // stone speckle
    for (let i = 0; i < 5; i++) {
      const px = x + 12 + h2(col * 3 + i, row, 5) * (U - 24);
      const py = y + 12 + h2(col, row * 3 + i, 6) * (U - 24);
      const pr = 0.8 + h2(i, col + row, 7) * 1.8;
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.22)';
      circle(c, px, py, pr);
      c.fill();
    }

    // cracks
    if (d > 0.58) {
      const sx = x + 18 + e * 48, sy = y + 14 + a * 34;
      const ang = h2(col, row, 8) * Math.PI * 2;
      c.strokeStyle = 'rgba(2,1,7,0.42)';
      c.lineWidth = 1.5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(sx, sy);
      let px = sx, py = sy, pa = ang;
      for (let i = 0; i < 3; i++) {
        pa += (h2(col + i, row, 9) - 0.5) * 1.1;
        px += Math.cos(pa) * (9 + h2(i, col, row + 3) * 10);
        py += Math.sin(pa) * (9 + h2(i, row, col + 3) * 10);
        c.lineTo(px, py);
      }
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.035)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(sx + 1, sy + 1);
      c.lineTo(px + 1, py + 1);
      c.stroke();
    }

    // faint moss in the damp corners
    if (d < 0.2) {
      const corner = a > 0.5 ? 1 : 0;
      const mx = corner ? x + U - 8 : x + 8;
      const my = b > 0.5 ? y + U - 8 : y + 8;
      for (let i = 0; i < 6; i++) {
        const ox = (h2(col + i, row, 11) - 0.5) * 34;
        const oy = (h2(col, row + i, 12) - 0.5) * 34;
        c.fillStyle = `rgba(86,128,102,${0.07 + h2(i, col, row) * 0.08})`;
        circle(c, mx + ox, my + oy, 3 + h2(i, row, col) * 5);
        c.fill();
      }
    }

    // carved rune marks on tiles where dragons may be summoned
    if (layout.buildable.has(col + ',' + row)) {
      const cx = x + U / 2, cy = y + U / 2;
      c.strokeStyle = 'rgba(210,188,255,0.105)';
      c.lineWidth = 1.7;
      circle(c, cx, cy, 16);
      c.stroke();
      c.beginPath();
      c.moveTo(cx, cy - 9); c.lineTo(cx + 8, cy); c.lineTo(cx, cy + 9); c.lineTo(cx - 8, cy); c.closePath();
      c.stroke();
      c.fillStyle = 'rgba(255,219,165,0.16)';
      circle(c, cx, cy, 2.1);
      c.fill();
      // tiny corner studs
      c.fillStyle = 'rgba(210,188,255,0.12)';
      [[-22, -22], [22, -22], [-22, 22], [22, 22]].forEach(([dx, dy]) => {
        circle(c, cx + dx, cy + dy, 1.5);
        c.fill();
      });
    }
    c.restore();
  }

  /* ---------------- path ---------------- */
  function strokePolyline(c, pts, width, style) {
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.lineWidth = width;
    c.strokeStyle = style;
    c.stroke();
  }

  function drawPath(c, layout) {
    const pts = layout.smooth.map(p => [p.x * U, p.y * U]);
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';

    strokePolyline(c, pts, 1.42 * U, 'rgba(0,0,0,0.55)');
    strokePolyline(c, pts, 1.26 * U, '#110d1b');
    strokePolyline(c, pts, 1.16 * U, '#3d3350');
    // curb top highlights: a slim gradient line
    const curbGrad = c.createLinearGradient(0, 0, layout.cols * U, layout.rows * U);
    curbGrad.addColorStop(0, 'rgba(190,165,225,0.22)');
    curbGrad.addColorStop(0.5, 'rgba(190,165,225,0.05)');
    curbGrad.addColorStop(1, 'rgba(190,165,225,0.16)');
    strokePolyline(c, pts, 1.1 * U, curbGrad);
    strokePolyline(c, pts, 1.02 * U, '#171222');
    const fillGrad = c.createLinearGradient(0, 0, layout.cols * U, layout.rows * U);
    fillGrad.addColorStop(0, '#5b4d6c');
    fillGrad.addColorStop(0.48, '#4b3f5d');
    fillGrad.addColorStop(1, '#3c324e');
    strokePolyline(c, pts, 0.95 * U, fillGrad);

    // ---- curb stones along both edges ----
    const totalPx = layout.total;
    let ci = 0;
    for (let s = 0.08; s < totalPx - 0.04; s += 0.25) {
      for (const side of [-1, 1]) {
        const p = layout.pointAt(s, side * 0.555);
        const px = p.x * U, py = p.y * U;
        if (px < 6 || py < 6 || px > layout.cols * U - 6 || py > layout.rows * U - 6) continue;
        const hv = h2(ci, side + 2, 21);
        c.save();
        c.translate(px, py);
        c.rotate(p.angle);
        rr(c, -10.5, -5.2, 21, 10.4, 4);
        c.fillStyle = `hsl(${250 + hv * 18},${13 + hv * 8}%,${23 + hv * 11}%)`;
        c.fill();
        c.strokeStyle = 'rgba(5,3,12,0.55)';
        c.lineWidth = 2;
        c.stroke();
        c.fillStyle = 'rgba(255,235,255,0.08)';
        rr(c, -8, -3.7, 13, 2.4, 1.2);
        c.fill();
        c.restore();
        ci++;
      }
    }

    // ---- cobblestones inside the road ----
    const lanes = [-0.255, 0, 0.255];
    let rowIdx = 0;
    for (let s = 0.12; s < totalPx - 0.08; s += 0.195) {
      for (let li = 0; li < lanes.length; li++) {
        const seed = rowIdx * 13 + li * 7;
        const stagger = (li % 2 === 0 ? 1 : -1) * 0.028 + (h2(rowIdx, li, 31) - 0.5) * 0.03;
        const p = layout.pointAt(s + stagger, lanes[li] + (h2(rowIdx, li, 32) - 0.5) * 0.015);
        const px = p.x * U, py = p.y * U;
        const hv = h2(seed, 3, 33);
        const len = (0.158 + hv * 0.034) * U;
        const wid = (0.19 + h2(seed, 4, 34) * 0.018) * U;
        c.save();
        c.translate(px, py);
        c.rotate(p.angle);
        // soft shadow under stone
        c.fillStyle = 'rgba(6,3,14,0.42)';
        rr(c, -len / 2 + 1.5, -wid / 2 + 2.5, len, wid, 4.5);
        c.fill();
        const L = 29 + hv * 13;
        const H = 246 + h2(seed, 5, 35) * 22;
        rr(c, -len / 2, -wid / 2, len, wid, 4.5);
        c.fillStyle = `hsl(${H},${10 + hv * 10}%,${L}%)`;
        c.fill();
        // bevel highlight + shade
        c.fillStyle = 'rgba(255,240,255,0.085)';
        rr(c, -len / 2 + 2.5, -wid / 2 + 2.5, len - 6, 3.2, 1.6);
        c.fill();
        c.strokeStyle = 'rgba(10,6,20,0.35)';
        c.lineWidth = 1.4;
        rr(c, -len / 2, -wid / 2, len, wid, 4.5);
        c.stroke();
        c.restore();
      }
      rowIdx++;
    }

    // ---- whisper-quiet direction chevrons ----
    for (let s = 1.65; s < totalPx - 1.2; s += 2.45) {
      const p = layout.pointAt(s, 0);
      c.save();
      c.translate(p.x * U, p.y * U);
      c.rotate(p.angle);
      c.strokeStyle = 'rgba(255,214,150,0.17)';
      c.lineWidth = 2.6;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (let k = 0; k < 2; k++) {
        c.beginPath();
        c.moveTo(-8 + k * 9, -7);
        c.lineTo(k * 9 + 1, 0);
        c.lineTo(-8 + k * 9, 7);
        c.stroke();
      }
      c.restore();
    }

    c.restore();
  }

  /* ---------------- entrance gate ---------------- */
  function drawGate(c, layout, torches) {
    const gx = layout.gate.x * U, gy = layout.gate.y * U;
    c.save();

    // the dark mouth of the gate
    const mouth = c.createLinearGradient(0, gy - 48, 0, gy + 48);
    mouth.addColorStop(0, '#05030a');
    mouth.addColorStop(0.5, '#1a0d31');
    mouth.addColorStop(1, '#05030a');
    rr(c, -14, gy - 48, 66, 96, 22);
    c.fillStyle = mouth;
    c.fill();

    // earthen purple mist seeping out
    const mist = c.createRadialGradient(gx - 6, gy, 2, gx - 6, gy, 56);
    mist.addColorStop(0, 'rgba(148,92,255,0.4)');
    mist.addColorStop(0.55, 'rgba(88,52,170,0.16)');
    mist.addColorStop(1, 'rgba(50,20,100,0)');
    c.fillStyle = mist;
    ellipsePath(c, gx - 6, gy, 56, 56, 0);
    c.fill();

    // stone steps
    c.strokeStyle = 'rgba(190,170,225,0.22)';
    c.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      rr(c, -16 + i * 12, gy - 40 + i * 2, 10, 80 - i * 4, 5);
      c.stroke();
    }

    // iron grate seen from above
    c.save();
    rr(c, gx - 32, gy - 41, 38, 82, 8);
    c.fillStyle = 'rgba(8,5,16,0.62)';
    c.fill();
    c.strokeStyle = '#0b0812';
    c.lineWidth = 8;
    rr(c, gx - 32, gy - 41, 38, 82, 8);
    c.stroke();
    c.strokeStyle = '#6d647f';
    c.lineWidth = 3.4;
    rr(c, gx - 32, gy - 41, 38, 82, 8);
    c.stroke();
    for (let i = 0; i < 3; i++) {
      const bx = gx - 26 + i * 13;
      c.strokeStyle = '#0b0812';
      c.lineWidth = 7;
      c.beginPath(); c.moveTo(bx, gy - 37); c.lineTo(bx, gy + 37); c.stroke();
      c.strokeStyle = '#756b88';
      c.lineWidth = 2.8;
      c.beginPath(); c.moveTo(bx, gy - 37); c.lineTo(bx, gy + 37); c.stroke();
    }
    for (const by of [gy - 26, gy, gy + 26]) {
      c.strokeStyle = '#0b0812';
      c.lineWidth = 7;
      c.beginPath(); c.moveTo(gx - 28, by); c.lineTo(gx + 2, by); c.stroke();
      c.strokeStyle = '#6b627e';
      c.lineWidth = 2.8;
      c.beginPath(); c.moveTo(gx - 28, by); c.lineTo(gx + 2, by); c.stroke();
    }
    c.restore();

    // flanking gate towers
    const towers = [[gx - 6, gy - 68], [gx - 6, gy + 68]];
    towers.forEach(([tx, ty], idx) => {
      c.fillStyle = 'rgba(0,0,0,0.5)';
      ellipsePath(c, tx + 3, ty + 4, 29, 26, 0);
      c.fill();
      // battlement studs
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.2;
        c.fillStyle = `hsl(250,12%,${20 + (i % 2) * 5}%)`;
        circle(c, tx + Math.cos(a) * 24, ty + Math.sin(a) * 24, 6.5);
        c.fill();
        c.strokeStyle = '#0a0711';
        c.lineWidth = 2;
        c.stroke();
      }
      const tg = c.createRadialGradient(tx - 7, ty - 8, 2, tx, ty, 23);
      tg.addColorStop(0, '#63557c');
      tg.addColorStop(0.45, '#3c3352');
      tg.addColorStop(1, '#1c172b');
      circle(c, tx, ty, 22);
      c.fillStyle = tg;
      c.fill();
      c.strokeStyle = '#0b0713';
      c.lineWidth = 3.5;
      c.stroke();
      // brick seams
      c.strokeStyle = 'rgba(8,5,16,0.55)';
      c.lineWidth = 1.8;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI;
        c.beginPath();
        c.moveTo(tx + Math.cos(a) * 20, ty + Math.sin(a) * 20);
        c.lineTo(tx - Math.cos(a) * 20, ty - Math.sin(a) * 20);
        c.stroke();
      }
      circle(c, tx, ty, 11);
      c.fillStyle = idx === 0 ? '#2a1b34' : '#231a32';
      c.fill();
      c.strokeStyle = 'rgba(255,205,130,0.25)';
      c.lineWidth = 2;
      c.stroke();
      // little red pennant
      c.fillStyle = idx === 0 ? '#c4433f' : '#c4433f';
      c.beginPath();
      c.moveTo(tx + 8, ty + (idx === 0 ? 2 : -2));
      c.lineTo(tx + 36, ty + (idx === 0 ? 5 : -5));
      c.lineTo(tx + 30, ty + (idx === 0 ? 14 : -6));
      c.lineTo(tx + 36, ty + (idx === 0 ? 22 : -9));
      c.lineTo(tx + 8, ty + (idx === 0 ? 16 : -12));
      c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(30,8,12,0.7)';
      c.lineWidth = 2;
      c.stroke();
      torches.push({ x: (tx - 6) / U, y: (ty - 4) / U, size: 0.74, phase: idx * 2.1 });
    });

    // little plaque
    c.save();
    c.translate(gx + 2, gy - 55);
    c.fillStyle = 'rgba(8,5,14,0.72)';
    rr(c, -30, -9, 60, 18, 6);
    c.fill();
    c.strokeStyle = 'rgba(255,205,130,0.28)';
    c.lineWidth = 1.4;
    c.stroke();
    c.fillStyle = 'rgba(255,220,160,0.78)';
    c.font = '700 11px Cinzel, Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('ENTRANCE', 0, 0.5);
    c.restore();

    c.restore();
  }

  /* ---------------- dragon nest base ---------------- */
  function drawNestBase(c, layout) {
    const nx = layout.nest.x * U, ny = layout.nest.y * U;
    const rx = layout.nest.rx * U, ry = layout.nest.ry * U;
    c.save();

    // deep shadow underneath
    c.fillStyle = 'rgba(0,0,0,0.58)';
    ellipsePath(c, nx + 4, ny + 7, rx * 1.14, ry * 1.14, 0);
    c.fill();

    // outer rim rocks
    const rockCount = 28;
    for (let i = 0; i < rockCount; i++) {
      const a = (i / rockCount) * Math.PI * 2 + 0.08;
      const hv = h2(i, 17, 41);
      const rxp = nx + Math.cos(a) * rx * 0.98 + (hv - 0.5) * 6;
      const ryp = ny + Math.sin(a) * ry * 0.98 + (h2(i, 18, 42) - 0.5) * 6;
      const sw = (0.115 + hv * 0.075) * U;
      const sh = sw * 0.72;
      c.save();
      c.translate(rxp, ryp);
      c.rotate(a + Math.PI / 2 + (hv - 0.5) * 0.5);
      ellipsePath(c, 2, 3, sw, sh, 0);
      c.fillStyle = 'rgba(0,0,0,0.5)';
      c.fill();
      ellipsePath(c, 0, 0, sw, sh, 0);
      c.fillStyle = `hsl(${246 + hv * 22},${12 + hv * 9}%,${16 + hv * 11}%)`;
      c.fill();
      c.strokeStyle = '#090610';
      c.lineWidth = 3;
      c.stroke();
      c.strokeStyle = 'rgba(255,196,130,0.13)';
      c.lineWidth = 2.4;
      c.beginPath();
      c.ellipse(0, 0, sw * 0.7, sh * 0.58, 0, Math.PI * 1.05, Math.PI * 1.85);
      c.stroke();
      c.restore();
    }

    // inner woven bowl
    const inner = c.createRadialGradient(nx - rx * 0.1, ny - ry * 0.1, 8, nx, ny, rx * 0.95);
    inner.addColorStop(0, '#684224');
    inner.addColorStop(0.42, '#3d2522');
    inner.addColorStop(0.8, '#231621');
    inner.addColorStop(1, '#140e18');
    ellipsePath(c, nx, ny, rx * 0.92, ry * 0.92, 0);
    c.fillStyle = inner;
    c.fill();
    c.strokeStyle = 'rgba(8,5,12,0.8)';
    c.lineWidth = 7;
    c.stroke();

    // straw + twigs inside (clipped)
    c.save();
    ellipsePath(c, nx, ny, rx * 0.89, ry * 0.89, 0);
    c.clip();
    for (let i = 0; i < 92; i++) {
      const a0 = h2(i, 21, 51) * Math.PI * 2;
      const rad = 0.28 + h2(i, 22, 52) * 0.68;
      const ax = nx + Math.cos(a0) * rx * rad;
      const ay = ny + Math.sin(a0) * ry * rad;
      const dir = a0 + Math.PI / 2 + (h2(i, 23, 53) - 0.5) * 1.5;
      const len = (0.18 + h2(i, 24, 54) * 0.34) * U;
      const bend = (h2(i, 25, 55) - 0.5) * 26;
      const ex = ax + Math.cos(dir) * len, ey = ay + Math.sin(dir) * len;
      const mx = (ax + ex) / 2 - Math.sin(dir) * bend;
      const my = (ay + ey) / 2 + Math.cos(dir) * bend;
      c.strokeStyle = `hsla(${28 + h2(i, 26, 56) * 14},${38 + h2(i, 27, 57) * 22}%,${24 + h2(i, 28, 58) * 28}%,${0.34 + h2(i, 29, 59) * 0.38})`;
      c.lineWidth = 1.4 + h2(i, 30, 60) * 2.4;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(ax, ay);
      c.quadraticCurveTo(mx, my, ex, ey);
      c.stroke();
    }
    // warm lamp light in the centre
    const warm = c.createRadialGradient(nx - 12, ny - 14, 4, nx, ny, rx * 0.72);
    warm.addColorStop(0, 'rgba(255,196,96,0.25)');
    warm.addColorStop(0.55, 'rgba(255,150,60,0.08)');
    warm.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = warm;
    c.fillRect(nx - rx, ny - ry, rx * 2, ry * 2);
    c.restore();

    // rune ring woven under the gold
    c.save();
    c.translate(nx, ny);
    c.scale(1, ry / rx);
    c.strokeStyle = 'rgba(255,206,130,0.24)';
    c.lineWidth = 2.6;
    c.setLineDash([4, 11]);
    c.lineDashOffset = 2;
    circle(c, 0, 0, rx * 0.69);
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = 'rgba(255,206,130,0.13)';
    c.lineWidth = 1.4;
    circle(c, 0, 0, rx * 0.6);
    c.stroke();
    c.restore();

    // gold coins, tiny gems & shells tucked in the straw
    const coinSpots = [];
    for (let i = 0; i < 44; i++) {
      const a = h2(i, 71, 61) * Math.PI * 2;
      const rad = 0.5 + h2(i, 72, 62) * 0.4;
      const cx = nx + Math.cos(a) * rx * rad;
      const cy = ny + Math.sin(a) * ry * rad;
      coinSpots.push([cx, cy, h2(i, 73, 63)]);
    }
    coinSpots.forEach(([cx, cy, hv], i) => {
      c.save();
      c.translate(cx, cy);
      c.rotate(hv * Math.PI);
      ellipsePath(c, 0.8, 1.3, 6.4, 4, 0);
      c.fillStyle = 'rgba(30,14,6,0.55)';
      c.fill();
      ellipsePath(c, 0, 0, 6.2, 3.9, 0);
      const gg = c.createLinearGradient(-6, -4, 6, 4);
      gg.addColorStop(0, '#fff0a8');
      gg.addColorStop(0.5, '#ffc548');
      gg.addColorStop(1, '#b76a1e');
      c.fillStyle = gg;
      c.fill();
      c.strokeStyle = 'rgba(84,42,10,0.65)';
      c.lineWidth = 1.2;
      c.stroke();
      if (i % 3 === 0) {
        c.strokeStyle = 'rgba(255,250,210,0.8)';
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(-3, -1); c.lineTo(2, -1.6); c.stroke();
      }
      c.restore();
    });
    const gemCols = ['#ff6b9e', '#5ed8ff', '#b487ff', '#8ce86a', '#ffd257'];
    for (let i = 0; i < 12; i++) {
      const a = h2(i, 81, 71) * Math.PI * 2;
      const rad = 0.52 + h2(i, 82, 72) * 0.38;
      const gx2 = nx + Math.cos(a) * rx * rad, gy2 = ny + Math.sin(a) * ry * rad;
      const gs = 4.5 + h2(i, 83, 73) * 3;
      c.save();
      c.translate(gx2, gy2);
      c.rotate(h2(i, 84, 74) * 3);
      c.fillStyle = gemCols[i % gemCols.length];
      c.beginPath();
      c.moveTo(0, -gs); c.lineTo(gs * 0.8, 0); c.lineTo(0, gs); c.lineTo(-gs * 0.8, 0); c.closePath();
      c.fill();
      c.strokeStyle = 'rgba(20,8,30,0.6)';
      c.lineWidth = 1.2;
      c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.55)';
      c.beginPath(); c.moveTo(-1.5, -gs * 0.55); c.lineTo(1, -gs * 0.1); c.lineTo(-2.5, 0); c.closePath(); c.fill();
      c.restore();
    }

    // a few big rocks in front for depth (lower rim)
    for (let i = 0; i < 5; i++) {
      const a = 0.35 + i * 0.55 + h2(i, 91, 81) * 0.15;
      const rxp = nx + Math.cos(a) * rx * 0.99, ryp = ny + Math.sin(a) * ry * 0.99;
      const sw = (0.13 + h2(i, 92, 82) * 0.05) * U;
      c.save();
      c.translate(rxp, ryp);
      c.rotate(a + Math.PI / 2);
      ellipsePath(c, 1, 2, sw, sw * 0.7, 0);
      c.fillStyle = 'rgba(0,0,0,0.5)';
      c.fill();
      ellipsePath(c, 0, 0, sw, sw * 0.7, 0);
      c.fillStyle = `hsl(${248 + i * 3},14%,${19 + i * 2}%)`;
      c.fill();
      c.strokeStyle = '#090610';
      c.lineWidth = 3;
      c.stroke();
      c.strokeStyle = 'rgba(255,200,130,0.14)';
      c.lineWidth = 2.2;
      c.beginPath();
      c.ellipse(0, 0, sw * 0.72, sw * 0.48, 0, Math.PI * 1.05, Math.PI * 1.8);
      c.stroke();
      c.restore();
    }
    c.restore();
  }

  /* ---------------- decorative props on unbuildable tiles ---------------- */
  function drawDecorBase(c, d, torches) {
    const x = d.x * U, y = d.y * U;
    const hv = d.h || 0.5;
    c.save();
    if (d.type === 'brazier') {
      c.fillStyle = 'rgba(0,0,0,0.5)';
      ellipsePath(c, x + 3, y + 6, 28, 22, 0);
      c.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        c.fillStyle = `hsl(248,13%,${17 + (i % 2) * 5}%)`;
        circle(c, x + Math.cos(a) * 23, y + Math.sin(a) * 20, 7.5);
        c.fill();
        c.strokeStyle = '#090610';
        c.lineWidth = 2.2;
        c.stroke();
      }
      const pg = c.createRadialGradient(x - 6, y - 7, 2, x, y, 20);
      pg.addColorStop(0, '#51465f');
      pg.addColorStop(1, '#211b30');
      ellipsePath(c, x, y, 19, 17, 0);
      c.fillStyle = pg;
      c.fill();
      c.strokeStyle = '#0a0711';
      c.lineWidth = 3;
      c.stroke();
      ellipsePath(c, x, y, 13, 11.5, 0);
      c.fillStyle = '#170d0e';
      c.fill();
      for (let i = 0; i < 5; i++) {
        const a = i * 1.3 + hv * 4;
        circle(c, x + Math.cos(a) * 6, y + Math.sin(a) * 5, 3.6);
        c.fillStyle = i % 2 ? '#ff9a2e' : '#ffd45a';
        c.fill();
      }
      ellipsePath(c, x, y, 9, 7.5, 0);
      c.fillStyle = 'rgba(255,120,30,0.35)';
      c.fill();
      torches.push({ x: d.x, y: d.y, size: 0.85, phase: hv * 7 });
    } else if (d.type === 'crystal') {
      const teal = hv < 0.5;
      const cols = teal ? ['#8ff7ff', '#37d8df', '#1f8fa9', '#b9fff2'] : ['#d9b8ff', '#9a6bff', '#5b3cc4', '#f0dcff'];
      const glow = teal ? 'rgba(80,230,235,0.20)' : 'rgba(156,110,255,0.22)';
      const halo = c.createRadialGradient(x, y, 2, x, y, 46);
      halo.addColorStop(0, glow);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = halo;
      c.fillRect(x - 50, y - 50, 100, 100);
      c.fillStyle = 'rgba(0,0,0,0.45)';
      ellipsePath(c, x + 3, y + 14, 27, 12, 0);
      c.fill();
      const shards = [
        [-16, 6, -5, 22, 14],
        [10, 8, 8, 24, 17],
        [-2, -6, 0, 31, 19],
        [20, 4, 20, 19, 11],
        [-23, 10, -24, 15, 9]
      ];
      shards.forEach(([ox, oy, rot, hgt, wid], i) => {
        c.save();
        c.translate(x + ox, y + oy);
        c.rotate(rot * Math.PI / 180);
        const sh = hgt * 1.5, sw = wid * 0.9;
        c.beginPath();
        c.moveTo(0, -sh * 0.58);
        c.lineTo(sw * 0.5, -sh * 0.08);
        c.lineTo(sw * 0.28, sh * 0.42);
        c.lineTo(-sw * 0.28, sh * 0.42);
        c.lineTo(-sw * 0.5, -sh * 0.08);
        c.closePath();
        const grad = c.createLinearGradient(-sw * 0.4, -sh * 0.5, sw * 0.4, sh * 0.4);
        grad.addColorStop(0, cols[3]);
        grad.addColorStop(0.35, cols[0]);
        grad.addColorStop(0.7, cols[1]);
        grad.addColorStop(1, cols[2]);
        c.fillStyle = grad;
        c.fill();
        c.strokeStyle = 'rgba(8,6,20,0.8)';
        c.lineWidth = 2.6;
        c.lineJoin = 'round';
        c.stroke();
        c.strokeStyle = 'rgba(255,255,255,0.48)';
        c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-sw * 0.16, -sh * 0.38); c.lineTo(-sw * 0.25, -sh * 0.04); c.lineTo(-sw * 0.12, sh * 0.18); c.stroke();
        c.restore();
      });
    } else if (d.type === 'rubble' || d.type === 'bones') {
      c.fillStyle = 'rgba(0,0,0,0.4)';
      ellipsePath(c, x + 2, y + 8, 30, 17, 0);
      c.fill();
      // scattered pebbles
      for (let i = 0; i < 5; i++) {
        const px = x + (h2(i, 101, 91) - 0.5) * 46, py = y + (h2(i, 102, 92) - 0.5) * 32;
        const pr = 5 + h2(i, 103, 93) * 6;
        ellipsePath(c, px, py, pr, pr * 0.7, h2(i, 104, 94) * 3);
        c.fillStyle = `hsl(246,12%,${18 + h2(i, 105, 95) * 10}%)`;
        c.fill();
        c.strokeStyle = '#09060f';
        c.lineWidth = 2;
        c.stroke();
      }
      if (d.type === 'bones') {
        // crossed bones
        const drawBone = (rot) => {
          c.save();
          c.translate(x, y);
          c.rotate(rot);
          c.strokeStyle = '#0c0813';
          c.lineWidth = 9;
          c.lineCap = 'round';
          c.beginPath(); c.moveTo(-22, 0); c.lineTo(22, 0); c.stroke();
          c.strokeStyle = '#d7c9b4';
          c.lineWidth = 5;
          c.beginPath(); c.moveTo(-22, 0); c.lineTo(22, 0); c.stroke();
          [[-22, -4], [-22, 4], [22, -4], [22, 4]].forEach(([bx, by]) => {
            circle(c, bx, by, 5.2);
            c.fillStyle = '#0c0813'; c.fill();
            circle(c, bx, by, 3.5);
            c.fillStyle = '#ddcfb8'; c.fill();
          });
          c.restore();
        };
        drawBone(0.55); drawBone(-0.62);
        // little skull
        c.save();
        c.translate(x + 8, y - 10);
        c.rotate(0.25);
        ellipsePath(c, 0, 0, 12, 13, 0);
        c.fillStyle = '#0c0813'; c.fill();
        ellipsePath(c, 0, 0, 9.6, 10.6, 0);
        c.fillStyle = '#e2d4bd'; c.fill();
        rr(c, -5, 6, 10, 8, 3);
        c.fillStyle = '#d8c9b0'; c.fill();
        circle(c, -3.8, -1.2, 2.9); c.fillStyle = '#231528'; c.fill();
        circle(c, 3.8, -1.2, 2.9); c.fill();
        c.strokeStyle = '#4d3e48'; c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(-2.2, 8); c.lineTo(-2.2, 12); c.moveTo(0, 8); c.lineTo(0, 12.5); c.moveTo(2.2, 8); c.lineTo(2.2, 12); c.stroke();
        c.restore();
      }
    } else if (d.type === 'mushroom') {
      const halo = c.createRadialGradient(x, y, 2, x, y, 42);
      halo.addColorStop(0, 'rgba(96,220,205,0.13)');
      halo.addColorStop(1, 'rgba(96,220,205,0)');
      c.fillStyle = halo;
      c.fillRect(x - 45, y - 45, 90, 90);
      const caps = ['#58d8d0', '#a177ff', '#ff7fb3', '#6fe0a3', '#6aa9ff'];
      for (let i = 0; i < 8; i++) {
        const px = x + (h2(i, 111, 101) - 0.5) * 42 + 28 * Math.sin(i * 1.7);
        const py = y + (h2(i, 112, 102) - 0.5) * 30;
        const s = 0.7 + h2(i, 113, 103) * 0.65;
        const col = caps[i % caps.length];
        c.fillStyle = 'rgba(0,0,0,0.35)';
        ellipsePath(c, px + 1, py + 9 * s, 10 * s, 4 * s, 0);
        c.fill();
        rr(c, px - 3 * s, py - 1, 6 * s, 12 * s, 3 * s);
        c.fillStyle = '#c8c0d8';
        c.fill();
        ellipsePath(c, px, py - 2, 11 * s, 8 * s, 0);
        c.fillStyle = col;
        c.fill();
        c.strokeStyle = 'rgba(12,8,24,0.7)';
        c.lineWidth = 2;
        c.stroke();
        circle(c, px - 3.5 * s, py - 4 * s, 2 * s);
        c.fillStyle = 'rgba(255,255,255,0.55)';
        c.fill();
        circle(c, px + 4 * s, py - 1.5 * s, 1.4 * s);
        c.fill();
      }
    }
    c.restore();
  }

  function drawBoardBorder(c, W, H) {
    c.save();
    c.strokeStyle = '#07050d';
    c.lineWidth = 14;
    rr(c, 7, 7, W - 14, H - 14, 24);
    c.stroke();
    c.strokeStyle = 'rgba(190,160,230,0.11)';
    c.lineWidth = 2;
    rr(c, 14, 14, W - 28, H - 28, 20);
    c.stroke();
    c.restore();
  }

  /* ---------------- build whole static board ---------------- */
  function buildBoard(layout) {
    const W = layout.cols * U, H = layout.rows * U;
    const cv = document.createElement('canvas');
    cv.width = W;
    cv.height = H;
    const c = cv.getContext('2d');
    c.fillStyle = '#07050d';
    c.fillRect(0, 0, W, H);

    for (let r = 0; r < layout.rows; r++) {
      for (let col = 0; col < layout.cols; col++) drawFloorTile(c, col, r, layout);
    }

    // soft ambient darkening toward the edges
    const vig = c.createRadialGradient(W * 0.48, H * 0.45, Math.min(W, H) * 0.2, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.44)');
    c.fillStyle = vig;
    c.fillRect(0, 0, W, H);

    drawPath(c, layout);
    drawNestBase(c, layout);
    const torches = [];
    drawGate(c, layout, torches);
    for (const d of layout.decor) drawDecorBase(c, d, torches);
    drawBoardBorder(c, W, H);
    return { canvas: cv, torches };
  }

  global.Art = {
    U, buildBoard, rr, ellipsePath, circle, h2, hexA,
    // re-exported for unit art
    _drawFloorTile: drawFloorTile
  };
})(window);
