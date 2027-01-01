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

  function starPath(c, x, y, r, points, inner, rot) {
    const n = points || 4, inn = inner == null ? 0.45 : inner, off = rot || 0;
    c.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const rr2 = i % 2 === 0 ? r : r * inn;
      const a = off + (i * Math.PI) / n - Math.PI / 2;
      const px = x + Math.cos(a) * rr2, py = y + Math.sin(a) * rr2;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath();
  }

  /* ---------------- floor ---------------- */
  function drawFloorTile(c, col, row, layout) {
    const x = col * U, y = row * U;
    const a = h2(col, row, 1), b = h2(col, row, 2), d = h2(col, row, 3), e = h2(col, row, 4);
    const hue = 242 + (b - 0.5) * 30;
    const sat = 15 + b * 11;
    const light = 11.0 + a * 5.0;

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

    // chiselled borders with a beveled stone rim
    c.strokeStyle = 'rgba(4,2,10,0.62)';
    c.lineWidth = 2.6;
    rr(c, x + 4.5, y + 4.5, U - 9, U - 9, 8);
    c.stroke();
    c.strokeStyle = 'rgba(214,196,255,0.11)';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x + 12, y + 6.8);
    c.lineTo(x + U - 14, y + 6.8);
    c.stroke();
    c.strokeStyle = 'rgba(0,0,0,0.28)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x + 12, y + U - 6.8);
    c.lineTo(x + U - 14, y + U - 6.8);
    c.stroke();
    // inner inset face gives each slab depth
    c.strokeStyle = 'rgba(255,240,255,0.035)';
    c.lineWidth = 1.2;
    rr(c, x + 15.5, y + 15.5, U - 31, U - 31, 6);
    c.stroke();
    // chipped corners on rougher stones
    if (d > 0.72) {
      const cx = e > 0.5 ? x + U - 6 : x + 6;
      const cy = a > 0.5 ? y + U - 6 : y + 6;
      c.fillStyle = 'rgba(5,3,12,0.55)';
      c.beginPath();
      c.moveTo(cx + (e > 0.5 ? -13 : 13), cy + (a > 0.5 ? -2 : 2));
      c.lineTo(cx + (e > 0.5 ? -2 : 2), cy + (a > 0.5 ? -2 : 2));
      c.lineTo(cx + (e > 0.5 ? -2 : 2), cy + (a > 0.5 ? -13 : 13));
      c.closePath();
      c.fill();
    }

    // stone grain and speckle
    for (let i = 0; i < 10; i++) {
      const px = x + 11 + h2(col * 3 + i, row, 5) * (U - 22);
      const py = y + 11 + h2(col, row * 3 + i, 6) * (U - 22);
      const pr = 0.7 + h2(i, col + row, 7) * 2.1;
      c.fillStyle = i % 3 === 0 ? 'rgba(255,236,255,0.085)' : i % 3 === 1 ? 'rgba(0,0,0,0.24)' : 'rgba(150,135,200,0.07)';
      circle(c, px, py, pr);
      c.fill();
    }
    // faint mineral veins
    if (b > 0.55) {
      c.strokeStyle = 'rgba(180,165,235,0.06)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(x + 16, y + 24 + e * 26);
      c.quadraticCurveTo(x + 40, y + 18 + a * 30, x + U - 18, y + 30 + d * 24);
      c.stroke();
    }

    // cracks
    if (d > 0.58) {
      const sx = x + 18 + e * 48, sy = y + 14 + a * 34;
      const ang = h2(col, row, 8) * Math.PI * 2;
      c.strokeStyle = 'rgba(2,1,7,0.56)';
      c.lineWidth = 1.8;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(sx, sy);
      let px = sx, py = sy, pa = ang;
      for (let i = 0; i < 4; i++) {
        pa += (h2(col + i, row, 9) - 0.5) * 1.15;
        px += Math.cos(pa) * (8 + h2(i, col, row + 3) * 11);
        py += Math.sin(pa) * (8 + h2(i, row, col + 3) * 11);
        c.lineTo(px, py);
      }
      c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.055)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(sx + 1, sy + 1);
      c.lineTo(px + 1, py + 1);
      c.stroke();
      // tiny moss or glow trapped in the fissure
      c.strokeStyle = d > 0.8 ? 'rgba(120,220,200,0.09)' : 'rgba(120,160,110,0.08)';
      c.lineWidth = 2.4;
      c.beginPath();
      c.moveTo(sx, sy);
      c.quadraticCurveTo((sx + px) / 2, (sy + py) / 2 + 3, px, py);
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
        c.fillStyle = `rgba(80,138,108,${0.09 + h2(i, col, row) * 0.1})`;
        circle(c, mx + ox, my + oy, 3 + h2(i, row, col) * 6);
        c.fill();
        c.fillStyle = `rgba(140,210,160,${0.05 + h2(i + 4, col, row) * 0.05})`;
        circle(c, mx + ox - 1.5, my + oy - 1.5, 1.2 + h2(i, row + 2, col) * 2);
        c.fill();
      }
    }

    // carved rune tiles where dragons may be summoned
    if (layout.buildable.has(col + ',' + row)) {
      const cx = x + U / 2, cy = y + U / 2;
      const runeGlow = c.createRadialGradient(cx, cy, 2, cx, cy, 43);
      runeGlow.addColorStop(0, 'rgba(255,196,116,0.14)');
      runeGlow.addColorStop(0.45, 'rgba(146,114,255,0.075)');
      runeGlow.addColorStop(1, 'rgba(90,60,180,0)');
      c.fillStyle = runeGlow;
      c.fillRect(x + 6, y + 6, U - 12, U - 12);
      // outer circular sigil
      c.strokeStyle = 'rgba(224,198,255,0.25)';
      c.lineWidth = 2;
      circle(c, cx, cy, 23);
      c.stroke();
      c.strokeStyle = 'rgba(255,196,116,0.2)';
      c.lineWidth = 1.2;
      c.setLineDash([4, 5]);
      circle(c, cx, cy, 27);
      c.stroke();
      c.setLineDash([]);
      // diamond rune
      c.strokeStyle = 'rgba(255,205,132,0.34)';
      c.lineWidth = 1.8;
      c.beginPath();
      c.moveTo(cx, cy - 12); c.lineTo(cx + 10, cy); c.lineTo(cx, cy + 12); c.lineTo(cx - 10, cy); c.closePath();
      c.stroke();
      c.strokeStyle = 'rgba(210,188,255,0.25)';
      c.lineWidth = 1.3;
      c.beginPath();
      c.moveTo(cx, cy - 6); c.lineTo(cx + 5, cy); c.lineTo(cx, cy + 6); c.lineTo(cx - 5, cy); c.closePath();
      c.stroke();
      // central ember and cardinal ticks
      const core = c.createRadialGradient(cx, cy, 0, cx, cy, 8);
      core.addColorStop(0, 'rgba(255,238,190,0.85)');
      core.addColorStop(0.45, 'rgba(255,170,90,0.4)');
      core.addColorStop(1, 'rgba(255,140,70,0)');
      c.fillStyle = core;
      circle(c, cx, cy, 8);
      c.fill();
      c.strokeStyle = 'rgba(255,213,156,0.35)';
      c.lineWidth = 1.6;
      c.lineCap = 'round';
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2 + Math.PI / 4;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
        c.lineTo(cx + Math.cos(a) * 30, cy + Math.sin(a) * 30);
        c.stroke();
      }
      // tiny corner studs and moon dots
      c.fillStyle = 'rgba(236,210,255,0.28)';
      [[-25, -25], [25, -25], [-25, 25], [25, 25]].forEach(([dx, dy]) => {
        circle(c, cx + dx, cy + dy, 2.2);
        c.fill();
        c.strokeStyle = 'rgba(12,7,22,0.7)';
        c.lineWidth = 1;
        c.stroke();
      });
    }
    c.restore();
  }

  /* ---------------- lava fissures ---------------- */
  function buildLavaCracks(layout) {
    const cols = layout.cols, rows = layout.rows;
    const blocked = layout.pathCellSet;
    const decorKeys = new Set(layout.decor.map(d => d.c + ',' + d.r));
    const freeCell = (cc, rr) => {
      if (cc < 0 || rr < 0 || cc >= cols || rr >= rows) return false;
      const k = cc + ',' + rr;
      if (blocked.has(k) || layout.buildable.has(k) || decorKeys.has(k)) return false;
      const nx = (cc + 0.5 - layout.nest.x) / layout.nest.rx;
      const ny = (rr + 0.5 - layout.nest.y) / layout.nest.ry;
      if (nx * nx + ny * ny < 1.3) return false;
      if (Math.abs(cc + 0.5 - layout.gate.x) + Math.abs(rr + 0.5 - layout.gate.y) < 2.2) return false;
      return true;
    };
    const freePoint = (x, y) => freeCell(Math.floor(x), Math.floor(y));
    const cands = [];
    for (let r = 1; r < rows - 1; r++) {
      for (let c = 1; c < cols - 1; c++) {
        if (!freeCell(c, r)) continue;
        cands.push({ c, r, h: h2(c, r, 301) });
      }
    }
    cands.sort((a, b) => a.h - b.h);
    const limit = layout.key === 'mobile' ? 4 : 6;
    const cracks = [];
    for (const cand of cands) {
      if (cracks.length >= limit) break;
      if (cracks.some(cr => Math.abs(cr.c - cand.c) + Math.abs(cr.r - cand.r) < 3)) continue;
      let x = cand.c + 0.5 + (h2(cand.c, cand.r, 302) - 0.5) * 0.24;
      let y = cand.r + 0.5 + (h2(cand.c, cand.r, 303) - 0.5) * 0.24;
      if (!freePoint(x, y)) { x = cand.c + 0.5; y = cand.r + 0.5; }
      const pts = [[x, y]];
      let ang = h2(cand.c, cand.r, 304) * Math.PI * 2;
      const segs = 4 + Math.floor(h2(cand.c, cand.r, 305) * 3);
      for (let i = 0; i < segs; i++) {
        ang += (h2(cand.c + i, cand.r, 306) - 0.5) * 1.45;
        const len = 0.24 + h2(cand.c + i, cand.r, 307) * 0.26;
        let nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
        nx = Math.max(0.28, Math.min(cols - 0.28, nx));
        ny = Math.max(0.28, Math.min(rows - 0.28, ny));
        if (!freePoint(nx, ny) || !freePoint((x + nx) / 2, (y + ny) / 2)) {
          ang += Math.PI * (0.55 + h2(cand.c + i, cand.r, 309) * 0.5);
          nx = x + Math.cos(ang) * len * 0.7;
          ny = y + Math.sin(ang) * len * 0.7;
          nx = Math.max(0.28, Math.min(cols - 0.28, nx));
          ny = Math.max(0.28, Math.min(rows - 0.28, ny));
          if (!freePoint(nx, ny) || !freePoint((x + nx) / 2, (y + ny) / 2)) break;
        }
        if (Math.hypot(nx - x, ny - y) < 0.1) break;
        x = nx; y = ny;
        pts.push([x, y]);
      }
      if (pts.length < 3) continue;
      cracks.push({
        c: cand.c, r: cand.r, pts,
        seed: cand.h,
        width: 0.048 + h2(cand.c, cand.r, 308) * 0.026
      });
    }
    return cracks;
  }

  function drawLavaCracksBase(c, cracks) {
    if (!cracks || !cracks.length) return;
    c.save();
    c.lineJoin = 'round';
    c.lineCap = 'round';
    for (const cr of cracks) {
      const pts = cr.pts.map(([x, y]) => [x * U, y * U]);
      const w = cr.width * U;
      // scorched rock border
      strokePolyline(c, pts, w * 3.1, 'rgba(4,1,7,0.88)');
      strokePolyline(c, pts, w * 2.15, '#1b080d');
      // cooled slag rim
      strokePolyline(c, pts, w * 1.45, 'rgba(74,20,18,0.86)');
      // molten heart
      strokePolyline(c, pts, w * 0.82, 'rgba(150,35,14,0.95)');
      strokePolyline(c, pts, w * 0.42, 'rgba(255,108,30,0.72)');
      // warm glow pools at joints
      for (let i = 1; i < pts.length; i++) {
        const pr = w * (3.1 + h2(i, cr.c, 311) * 1.8);
        const px = pts[i][0], py = pts[i][1];
        const g = c.createRadialGradient(px, py, 1, px, py, pr);
        g.addColorStop(0, 'rgba(255,130,45,0.2)');
        g.addColorStop(0.55, 'rgba(255,90,25,0.07)');
        g.addColorStop(1, 'rgba(255,70,20,0)');
        c.fillStyle = g;
        circle(c, px, py, pr);
        c.fill();
      }
      // glowing fissure flecks and chipped stones along the crack
      for (let i = 0; i < pts.length - 1; i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
        const ang = Math.atan2(by - ay, bx - ax);
        const px = (ax + bx) / 2, py = (ay + by) / 2;
        for (const side of [-1, 1]) {
          const hx = px + Math.cos(ang + Math.PI / 2) * side * w * 2.3;
          const hy = py + Math.sin(ang + Math.PI / 2) * side * w * 2.3;
          ellipsePath(c, hx, hy, w * 0.85, w * 0.55, ang + side * 0.5);
          c.fillStyle = side > 0 ? 'rgba(48,34,58,0.9)' : 'rgba(24,14,32,0.9)';
          c.fill();
          c.strokeStyle = 'rgba(4,2,8,0.8)';
          c.lineWidth = 1.4;
          c.stroke();
          if (h2(i, cr.c + side, 312) > 0.5) {
            c.fillStyle = 'rgba(255,150,70,0.35)';
            circle(c, hx - w * 0.3 * side, hy - w * 0.2, w * 0.28);
            c.fill();
          }
        }
        // white-hot core flecks
        if (h2(i, cr.c, 313) > 0.35) {
          const f = 0.3 + h2(i, cr.r, 314) * 0.45;
          const fx = ax + (bx - ax) * f, fy = ay + (by - ay) * f;
          c.fillStyle = 'rgba(255,205,120,0.78)';
          circle(c, fx, fy, w * 0.26);
          c.fill();
        }
      }
    }
    c.restore();
  }

  // Animated overlay drawn each frame in tile-world coordinates.
  function drawLavaCracks(c, cracks, time) {
    if (!cracks || !cracks.length) return;
    const t = time || 0;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineJoin = 'round';
    c.lineCap = 'round';
    for (let ci = 0; ci < cracks.length; ci++) {
      const cr = cracks[ci];
      const pulse = 0.5 + 0.5 * Math.sin(t * 2.1 + cr.seed * 11.3);
      const pulse2 = 0.5 + 0.5 * Math.sin(t * 4.3 + cr.seed * 17.1);
      // breathing heat haze
      c.beginPath();
      c.moveTo(cr.pts[0][0], cr.pts[0][1]);
      for (let i = 1; i < cr.pts.length; i++) c.lineTo(cr.pts[i][0], cr.pts[i][1]);
      c.strokeStyle = `rgba(255,84,22,${0.07 + pulse * 0.09})`;
      c.lineWidth = cr.width * 4.2;
      c.stroke();
      // shimmering molten core
      c.strokeStyle = `rgba(255,152,56,${0.38 + pulse2 * 0.34})`;
      c.lineWidth = cr.width * (0.6 + pulse * 0.28);
      c.stroke();
      c.strokeStyle = `rgba(255,232,160,${0.16 + pulse * 0.22})`;
      c.lineWidth = cr.width * 0.26;
      c.stroke();
      // pulsing bright points at joints
      for (let i = 1; i < cr.pts.length; i++) {
        const ph = 0.5 + 0.5 * Math.sin(t * 3.1 + i * 1.7 + cr.seed * 9);
        const r = 0.035 + ph * 0.035;
        c.fillStyle = `rgba(255,${150 + Math.floor(ph * 55)},70,${0.28 + ph * 0.38})`;
        circle(c, cr.pts[i][0], cr.pts[i][1], r);
        c.fill();
      }
      // drifting embers rising from the fissure
      for (let k = 0; k < 4; k++) {
        const cycle = (t * (0.26 + k * 0.045) + cr.seed * 5.2 + k * 0.31) % 1;
        const segIdx = Math.floor(h2(ci, k, 901) * (cr.pts.length - 1));
        const a = cr.pts[segIdx], b = cr.pts[segIdx + 1] || a;
        const f = h2(ci, k, 902);
        const ex = a[0] + (b[0] - a[0]) * f + Math.sin(t * 1.6 + k * 2.1 + ci * 1.3) * 0.07;
        const ey = a[1] + (b[1] - a[1]) * f - cycle * 0.46;
        const alpha = Math.sin(Math.min(1, cycle) * Math.PI) * (0.5 + 0.35 * pulse2);
        c.fillStyle = k % 2 === 0 ? `rgba(255,214,120,${alpha})` : `rgba(255,128,48,${alpha})`;
        circle(c, ex, ey, 0.015 + (1 - cycle) * 0.012);
        c.fill();
      }
    }
    c.restore();
  }

  /* ---------------- animated nest aura ---------------- */
  function drawNestAura(c, layout, time) {
    const n = layout.nest;
    const t = time || 0;
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.9);
    c.save();
    c.globalCompositeOperation = 'lighter';
    // warm breathing halo
    const halo = c.createRadialGradient(n.x, n.y, 0.3, n.x, n.y, n.rx * 1.42);
    halo.addColorStop(0, `rgba(255,196,100,${0.13 + pulse * 0.07})`);
    halo.addColorStop(0.48, `rgba(255,132,52,${0.075 + pulse * 0.04})`);
    halo.addColorStop(1, 'rgba(255,90,30,0)');
    c.fillStyle = halo;
    ellipsePath(c, n.x, n.y, n.rx * 1.42, n.ry * 1.42, 0);
    c.fill();
    // slow orbit rune ring
    c.save();
    c.translate(n.x, n.y);
    c.scale(1, n.ry / n.rx);
    c.rotate(t * 0.11);
    c.strokeStyle = `rgba(255,220,150,${0.24 + pulse * 0.16})`;
    c.lineWidth = 0.026;
    c.setLineDash([0.17, 0.21]);
    c.lineDashOffset = -t * 0.22;
    circle(c, 0, 0, n.rx * 0.74);
    c.stroke();
    c.setLineDash([]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.24;
      c.save();
      c.translate(Math.cos(a) * n.rx * 0.84, Math.sin(a) * n.rx * 0.84);
      c.rotate(a + Math.PI / 4 + t * 0.45);
      c.fillStyle = `rgba(255,232,164,${0.32 + pulse * 0.3})`;
      c.fillRect(-0.042, -0.042, 0.084, 0.084);
      c.strokeStyle = 'rgba(70,32,8,0.55)';
      c.lineWidth = 0.012;
      c.strokeRect(-0.042, -0.042, 0.084, 0.084);
      c.restore();
    }
    c.restore();
    // drifting golden motes and twinkles around the nest
    for (let i = 0; i < 18; i++) {
      const ph = h2(i, 501, 502);
      const cyc = (t * (0.12 + ph * 0.1) + ph) % 1;
      const ang = h2(i, 505, 506) * Math.PI * 2 + t * 0.12;
      const rad = n.rx * (0.52 + h2(i, 507, 508) * 0.62);
      const ex = n.x + Math.cos(ang) * rad;
      const ey = n.y + Math.sin(ang) * rad * (n.ry / n.rx) - cyc * 0.56;
      const al = Math.sin(cyc * Math.PI) * (0.3 + ph * 0.5);
      c.fillStyle = i % 3 === 0 ? `rgba(255,238,176,${al})` : `rgba(255,172,82,${al})`;
      circle(c, ex, ey, 0.016 + ph * 0.02);
      c.fill();
      if (i % 4 === 0) {
        c.strokeStyle = `rgba(255,244,200,${al * 0.8})`;
        c.lineWidth = 0.012;
        c.beginPath();
        c.moveTo(ex - 0.055, ey); c.lineTo(ex + 0.055, ey);
        c.moveTo(ex, ey - 0.055); c.lineTo(ex, ey + 0.055);
        c.stroke();
      }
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

    // stepped stone causeway with a deep shadowed rim
    strokePolyline(c, pts, 1.5 * U, 'rgba(0,0,0,0.5)');
    strokePolyline(c, pts, 1.36 * U, '#08050f');
    strokePolyline(c, pts, 1.24 * U, '#15101f');
    strokePolyline(c, pts, 1.17 * U, '#3b304f');
    // curb top highlights: a slim gradient line
    const curbGrad = c.createLinearGradient(0, 0, layout.cols * U, layout.rows * U);
    curbGrad.addColorStop(0, 'rgba(214,188,255,0.32)');
    curbGrad.addColorStop(0.5, 'rgba(190,165,225,0.09)');
    curbGrad.addColorStop(1, 'rgba(214,188,255,0.24)');
    strokePolyline(c, pts, 1.11 * U, curbGrad);
    strokePolyline(c, pts, 1.04 * U, '#14101f');
    // inner bevel lip catching torchlight
    strokePolyline(c, pts, 0.99 * U, 'rgba(170,145,215,0.16)');
    const fillGrad = c.createLinearGradient(0, 0, layout.cols * U, layout.rows * U);
    fillGrad.addColorStop(0, '#665777');
    fillGrad.addColorStop(0.25, '#584a6d');
    fillGrad.addColorStop(0.52, '#4c405f');
    fillGrad.addColorStop(0.78, '#44385a');
    fillGrad.addColorStop(1, '#392e4c');
    strokePolyline(c, pts, 0.94 * U, fillGrad);
    // road center soft light + edge shade to sell depth
    const roadShade = c.createLinearGradient(0, 0, 0, layout.rows * U);
    roadShade.addColorStop(0, 'rgba(255,224,190,0.06)');
    roadShade.addColorStop(0.5, 'rgba(0,0,0,0)');
    roadShade.addColorStop(1, 'rgba(0,0,0,0.2)');
    strokePolyline(c, pts, 0.88 * U, roadShade);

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
        const cg = c.createLinearGradient(-10, -5, 10, 5);
        cg.addColorStop(0, `hsl(${250 + hv * 20},${14 + hv * 9}%,${29 + hv * 11}%)`);
        cg.addColorStop(0.55, `hsl(${248 + hv * 18},${13 + hv * 8}%,${24 + hv * 10}%)`);
        cg.addColorStop(1, `hsl(${246 + hv * 18},${13 + hv * 8}%,${17 + hv * 8}%)`);
        c.fillStyle = cg;
        c.fill();
        c.strokeStyle = 'rgba(5,3,12,0.66)';
        c.lineWidth = 2;
        c.stroke();
        c.fillStyle = 'rgba(255,232,255,0.13)';
        rr(c, -8.2, -3.9, 13, 2.2, 1.1);
        c.fill();
        c.fillStyle = 'rgba(0,0,0,0.2)';
        rr(c, -4, 1.4, 11, 2, 1);
        c.fill();
        if (hv > 0.75) {
          c.strokeStyle = 'rgba(8,4,16,0.6)';
          c.lineWidth = 1;
          c.beginPath(); c.moveTo(-2, -4); c.lineTo(1, 0); c.lineTo(-1, 4); c.stroke();
        }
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
        const L = 28 + hv * 16;
        const H = 247 + h2(seed, 5, 35) * 26;
        rr(c, -len / 2, -wid / 2, len, wid, 4.5);
        const stoneG = c.createLinearGradient(-len / 2, -wid / 2, len / 2, wid / 2);
        stoneG.addColorStop(0, `hsl(${H},${13 + hv * 12}%,${L + 7}%)`);
        stoneG.addColorStop(0.5, `hsl(${H},${11 + hv * 11}%,${L}%)`);
        stoneG.addColorStop(1, `hsl(${H - 3},${10 + hv * 10}%,${L - 7}%)`);
        c.fillStyle = stoneG;
        c.fill();
        // bevel highlight, worn corner and shade
        c.fillStyle = 'rgba(255,238,255,0.12)';
        rr(c, -len / 2 + 2.5, -wid / 2 + 2.2, len - 6, 3.0, 1.5);
        c.fill();
        c.fillStyle = 'rgba(10,6,20,0.14)';
        rr(c, -len / 2 + 2.5, wid / 2 - 4.8, len - 6, 2.6, 1.3);
        c.fill();
        c.strokeStyle = 'rgba(10,6,20,0.42)';
        c.lineWidth = 1.4;
        rr(c, -len / 2, -wid / 2, len, wid, 4.5);
        c.stroke();
        if (hv > 0.76) {
          c.strokeStyle = 'rgba(8,4,18,0.48)';
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(-len * 0.22, -wid * 0.1);
          c.lineTo(-len * 0.05, wid * 0.05);
          c.lineTo(len * 0.12, -wid * 0.04);
          c.lineTo(len * 0.26, wid * 0.12);
          c.stroke();
        }
        c.restore();
      }
      rowIdx++;
    }

    // ---- moss and worn pebbles tucked along the road edges ----
    for (let s = 0.6; s < totalPx - 0.6; s += 1.35) {
      const side = h2(Math.floor(s * 12), 7, 81) > 0.5 ? 1 : -1;
      const p = layout.pointAt(s, side * (0.44 + h2(Math.floor(s * 9), 3, 82) * 0.05));
      const px = p.x * U, py = p.y * U;
      if (px < 12 || py < 12 || px > layout.cols * U - 12 || py > layout.rows * U - 12) continue;
      const hv = h2(Math.floor(s * 15), 5, 83);
      c.save();
      c.translate(px, py);
      c.rotate(p.angle);
      if (hv > 0.58) {
        c.fillStyle = `rgba(72,118,92,${0.12 + hv * 0.1})`;
        ellipsePath(c, 0, 0, 6 + hv * 5, 2.6 + hv * 2, 0);
        c.fill();
      } else {
        c.fillStyle = 'rgba(0,0,0,0.32)';
        ellipsePath(c, 1, 1, 4.5, 1.6, 0);
        c.fill();
      }
      c.restore();
    }

    // ---- glowing direction sigils ----
    for (let s = 1.65; s < totalPx - 1.2; s += 2.45) {
      const p = layout.pointAt(s, 0);
      c.save();
      c.translate(p.x * U, p.y * U);
      c.rotate(p.angle);
      c.strokeStyle = 'rgba(255,205,126,0.24)';
      c.lineWidth = 2.8;
      c.lineCap = 'round';
      c.lineJoin = 'round';
      for (let k = 0; k < 2; k++) {
        c.beginPath();
        c.moveTo(-8 + k * 9, -7);
        c.lineTo(k * 9 + 1, 0);
        c.lineTo(-8 + k * 9, 7);
        c.stroke();
      }
      c.strokeStyle = 'rgba(255,238,196,0.18)';
      c.lineWidth = 1.1;
      c.beginPath();
      c.moveTo(-7, 0); c.lineTo(10, 0);
      c.stroke();
      c.restore();
    }

    // subtle luminous road dust
    for (let i = 0; i < 90; i++) {
      const s = 0.2 + h2(i, 13, 91) * (totalPx - 0.4);
      const lat = (h2(i, 14, 92) - 0.5) * 0.86;
      const p = layout.pointAt(s, lat);
      c.fillStyle = i % 3 === 0 ? 'rgba(255,226,172,0.16)' : 'rgba(214,196,255,0.09)';
      circle(c, p.x * U, p.y * U, 0.8 + h2(i, 15, 93) * 1.5);
      c.fill();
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
    const mist = c.createRadialGradient(gx - 6, gy, 2, gx - 6, gy, 68);
    mist.addColorStop(0, 'rgba(174,116,255,0.5)');
    mist.addColorStop(0.45, 'rgba(102,64,194,0.22)');
    mist.addColorStop(1, 'rgba(50,20,100,0)');
    c.fillStyle = mist;
    ellipsePath(c, gx - 6, gy, 68, 68, 0);
    c.fill();

    // carved stone arch framing the portal
    c.strokeStyle = '#0a0612';
    c.lineWidth = 10;
    rr(c, -20, gy - 55, 78, 110, 26);
    c.stroke();
    c.strokeStyle = '#4a3d63';
    c.lineWidth = 6;
    rr(c, -20, gy - 55, 78, 110, 26);
    c.stroke();
    c.strokeStyle = 'rgba(220,196,255,0.23)';
    c.lineWidth = 1.8;
    rr(c, -22, gy - 57, 80, 114, 28);
    c.stroke();
    // arch keystone runes
    c.fillStyle = 'rgba(255,203,124,0.5)';
    for (let i = -1; i <= 1; i++) {
      starPath(c, gx + 19, gy + i * 24, 4.5, 4, 0.36, 0.3);
      c.fill();
    }
    // hanging chains
    c.strokeStyle = 'rgba(8,5,14,0.8)';
    c.lineWidth = 3;
    c.setLineDash([5, 3]);
    c.beginPath(); c.moveTo(gx - 30, gy - 48); c.lineTo(gx - 30, gy - 14); c.stroke();
    c.beginPath(); c.moveTo(gx - 30, gy + 14); c.lineTo(gx - 30, gy + 48); c.stroke();
    c.setLineDash([]);

    // stone steps
    const stepG = c.createLinearGradient(-20, 0, 34, 0);
    stepG.addColorStop(0, 'rgba(206,186,238,0.28)');
    stepG.addColorStop(1, 'rgba(110,92,148,0.1)');
    c.strokeStyle = stepG;
    c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      rr(c, -18 + i * 10, gy - 42 + i * 1.5, 9, 84 - i * 3, 5);
      c.stroke();
    }
    // glowing threshold seam
    c.strokeStyle = 'rgba(172,126,255,0.35)';
    c.lineWidth = 2.2;
    c.beginPath(); c.moveTo(4, gy - 34); c.lineTo(4, gy + 34); c.stroke();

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
    c.fillStyle = 'rgba(8,5,14,0.82)';
    rr(c, -32, -10, 64, 20, 6);
    c.fill();
    c.strokeStyle = 'rgba(255,205,130,0.42)';
    c.lineWidth = 1.5;
    c.stroke();
    c.strokeStyle = 'rgba(255,205,130,0.16)';
    c.lineWidth = 1;
    rr(c, -28, -6.5, 56, 13, 4);
    c.stroke();
    c.fillStyle = 'rgba(255,224,170,0.88)';
    c.font = '700 11px Cinzel, Georgia, serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('ENTRANCE', 0, 0.5);
    c.restore();

    // warning banner beneath the gate
    c.save();
    c.translate(gx + 2, gy + 62);
    c.fillStyle = 'rgba(30,10,20,0.78)';
    c.beginPath();
    c.moveTo(-23, -9); c.lineTo(23, -9); c.lineTo(23, 8); c.lineTo(6, 12); c.lineTo(-23, 8); c.closePath();
    c.fill();
    c.strokeStyle = 'rgba(255,178,110,0.38)';
    c.lineWidth = 1.4;
    c.stroke();
    c.fillStyle = 'rgba(255,206,138,0.8)';
    c.beginPath();
    c.moveTo(0, -6); c.lineTo(7, 0); c.lineTo(0, 6); c.lineTo(-7, 0); c.closePath();
    c.fill();
    c.fillStyle = '#2a1018';
    c.beginPath(); c.arc(0, 0, 2, 0, Math.PI * 2); c.fill();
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
      c.strokeStyle = 'rgba(255,196,130,0.24)';
      c.lineWidth = 2.4;
      c.beginPath();
      c.ellipse(0, 0, sw * 0.7, sh * 0.58, 0, Math.PI * 1.05, Math.PI * 1.85);
      c.stroke();
      c.strokeStyle = 'rgba(0,0,0,0.28)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(0, 0, sw * 0.62, sh * 0.5, 0, Math.PI * 0.1, Math.PI * 0.85);
      c.stroke();
      if (hv > 0.62) {
        c.fillStyle = 'rgba(255,180,112,0.16)';
        circle(c, -sw * 0.26, -sh * 0.24, sw * 0.14);
        c.fill();
      }
      c.restore();
    }

    // ambient warm pool around the nest rim
    const nestPool = c.createRadialGradient(nx, ny, rx * 0.35, nx, ny, rx * 1.42);
    nestPool.addColorStop(0, 'rgba(255,164,72,0.24)');
    nestPool.addColorStop(0.55, 'rgba(255,124,48,0.1)');
    nestPool.addColorStop(1, 'rgba(255,100,30,0)');
    c.fillStyle = nestPool;
    ellipsePath(c, nx, ny, rx * 1.42, ry * 1.42, 0);
    c.fill();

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
    c.strokeStyle = 'rgba(255,214,144,0.38)';
    c.lineWidth = 3.2;
    c.setLineDash([6, 12]);
    c.lineDashOffset = 2;
    circle(c, 0, 0, rx * 0.7);
    c.stroke();
    c.setLineDash([]);
    c.strokeStyle = 'rgba(255,206,130,0.2)';
    c.lineWidth = 2;
    circle(c, 0, 0, rx * 0.61);
    c.stroke();
    // tiny rune diamonds spaced between the coins
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.18;
      c.save();
      c.translate(Math.cos(a) * rx * 0.7, Math.sin(a) * rx * 0.7);
      c.rotate(a + Math.PI / 4);
      c.fillStyle = 'rgba(255,220,150,0.5)';
      c.fillRect(-3, -3, 6, 6);
      c.strokeStyle = 'rgba(70,34,10,0.65)';
      c.lineWidth = 1;
      c.strokeRect(-3, -3, 6, 6);
      c.restore();
    }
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
    // last layer of ember motes and golden sparkles over the hoard
    for (let i = 0; i < 26; i++) {
      const a = h2(i, 121, 111) * Math.PI * 2;
      const rad = 0.2 + h2(i, 122, 112) * 0.66;
      const sx = nx + Math.cos(a) * rx * rad, sy = ny + Math.sin(a) * ry * rad;
      const tw = 0.35 + h2(i, 123, 113) * 0.55;
      c.fillStyle = `rgba(255,230,160,${tw})`;
      circle(c, sx, sy, 1.1 + h2(i, 124, 114) * 1.8);
      c.fill();
      if (i % 5 === 0) {
        c.strokeStyle = `rgba(255,244,202,${0.5 * tw})`;
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(sx - 4, sy); c.lineTo(sx + 4, sy);
        c.moveTo(sx, sy - 4); c.lineTo(sx, sy + 4);
        c.stroke();
      }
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
      c.fillStyle = '#140a0b';
      c.fill();
      // glowing coals with hot core
      const coalGlow = c.createRadialGradient(x, y, 1, x, y, 14);
      coalGlow.addColorStop(0, 'rgba(255,228,132,0.82)');
      coalGlow.addColorStop(0.45, 'rgba(255,128,36,0.62)');
      coalGlow.addColorStop(1, 'rgba(255,80,20,0)');
      c.fillStyle = coalGlow;
      ellipsePath(c, x, y, 15, 13, 0);
      c.fill();
      for (let i = 0; i < 7; i++) {
        const a = i * 0.91 + hv * 4;
        circle(c, x + Math.cos(a) * 6, y + Math.sin(a) * 5, 3.1 + (i % 2) * 0.8);
        c.fillStyle = i % 3 === 0 ? '#fff0a8' : i % 2 ? '#ff9a2e' : '#ffd45a';
        c.fill();
      }
      ellipsePath(c, x, y, 9, 7.5, 0);
      c.fillStyle = 'rgba(255,120,30,0.4)';
      c.fill();
      // metal rim highlights
      c.strokeStyle = 'rgba(255,196,130,0.3)';
      c.lineWidth = 2;
      c.beginPath();
      c.ellipse(x, y, 18, 16, 0, Math.PI * 1.05, Math.PI * 1.8);
      c.stroke();
      // carved rune on the rim
      c.fillStyle = 'rgba(255,210,140,0.55)';
      starPath(c, x + 19, y + 5, 3.4, 4, 0.4, 0.2);
      c.fill();
      torches.push({ x: d.x, y: d.y, size: 0.9, phase: hv * 7 });
    } else if (d.type === 'crystal') {
      const teal = hv < 0.5;
      const cols = teal ? ['#8ff7ff', '#37d8df', '#1f8fa9', '#b9fff2'] : ['#d9b8ff', '#9a6bff', '#5b3cc4', '#f0dcff'];
      const glow = teal ? 'rgba(80,230,235,0.20)' : 'rgba(156,110,255,0.22)';
      const halo = c.createRadialGradient(x, y, 2, x, y, 52);
      halo.addColorStop(0, glow);
      halo.addColorStop(0.55, teal ? 'rgba(50,190,205,0.08)' : 'rgba(130,90,230,0.09)');
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = halo;
      c.fillRect(x - 56, y - 56, 112, 112);
      c.fillStyle = 'rgba(0,0,0,0.5)';
      ellipsePath(c, x + 3, y + 15, 30, 13, 0);
      c.fill();
      // reflected crystal glow on the floor
      c.fillStyle = teal ? 'rgba(84,220,230,0.12)' : 'rgba(150,106,255,0.12)';
      ellipsePath(c, x + 1, y + 17, 22, 8, 0);
      c.fill();
      // stone shard base
      for (let k = 0; k < 4; k++) {
        const ba = k * 1.6 + hv;
        ellipsePath(c, x + Math.cos(ba) * 17, y + 12 + Math.sin(ba) * 5, 7, 4, ba);
        c.fillStyle = `hsl(250,13%,${16 + k * 3}%)`;
        c.fill();
        c.strokeStyle = '#090610'; c.lineWidth = 1.6; c.stroke();
      }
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
        c.strokeStyle = 'rgba(255,255,255,0.58)';
        c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(-sw * 0.16, -sh * 0.38); c.lineTo(-sw * 0.25, -sh * 0.04); c.lineTo(-sw * 0.12, sh * 0.18); c.stroke();
        // inner facet line and glint
        c.strokeStyle = 'rgba(255,255,255,0.25)';
        c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(sw * 0.08, -sh * 0.46); c.lineTo(sw * 0.16, -sh * 0.02); c.lineTo(sw * 0.05, sh * 0.25); c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.6)';
        starPath(c, -sw * 0.1, -sh * 0.16, 3.2, 4, 0.25, 0.4);
        c.fill();
        c.restore();
      });
      // floating sparkles around crystal cluster
      for (let k = 0; k < 4; k++) {
        const sa = k * 1.7 + hv * 7;
        const sx = x + Math.cos(sa) * (20 + hv * 16);
        const sy = y - 6 + Math.sin(sa) * (16 + hv * 12);
        c.fillStyle = teal ? 'rgba(190,254,255,0.8)' : 'rgba(235,216,255,0.8)';
        starPath(c, sx, sy, 2.6 + (k % 2), 4, 0.25, sa);
        c.fill();
      }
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
        // glowing spores drifting above the caps
        const halo2 = c.createRadialGradient(px, py - 6 * s, 1, px, py - 6 * s, 15 * s);
        halo2.addColorStop(0, col.startsWith('#') ? col + '44' : 'rgba(150,240,220,0.25)');
        halo2.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = halo2;
        circle(c, px, py - 6 * s, 15 * s);
        c.fill();
        if (i % 2 === 0) {
          c.fillStyle = 'rgba(220,255,240,0.55)';
          circle(c, px - 13 * s, py - 15 * s, 1.3 * s);
          c.fill();
          circle(c, px + 12 * s, py - 19 * s, 1 * s);
          c.fill();
        }
      }
    }
    c.restore();
  }

  function drawAmbientLighting(c, layout) {
    const W = layout.cols * U, H = layout.rows * U;
    c.save();
    c.globalCompositeOperation = 'lighter';
    const glow = (x, y, radius, r, g, b, a) => {
      const gr = c.createRadialGradient(x, y, 2, x, y, radius);
      gr.addColorStop(0, `rgba(${r},${g},${b},${a})`);
      gr.addColorStop(0.5, `rgba(${r},${g},${b},${a * 0.32})`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      c.fillStyle = gr;
      circle(c, x, y, radius);
      c.fill();
    };
    // gate portal aura
    glow(layout.gate.x * U + 12, layout.gate.y * U, 125, 132, 78, 255, 0.2);
    // nest hoard warmth
    glow(layout.nest.x * U, layout.nest.y * U, layout.nest.rx * U * 1.5, 255, 146, 58, 0.16);
    // decor lights
    for (const d of layout.decor) {
      const x = d.x * U, y = d.y * U;
      if (d.type === 'brazier') glow(x, y, 105, 255, 126, 46, 0.2);
      else if (d.type === 'crystal') {
        if ((d.h || 0.5) < 0.5) glow(x, y, 86, 70, 224, 230, 0.15);
        else glow(x, y, 86, 156, 104, 255, 0.15);
      } else if (d.type === 'mushroom') glow(x, y, 72, 94, 218, 204, 0.09);
    }
    // tiny drifting dust motes caught in the light
    for (let i = 0; i < 70; i++) {
      const x = 20 + h2(i, 131, 121) * (W - 40);
      const y = 20 + h2(i, 132, 122) * (H - 40);
      const a = 0.05 + h2(i, 133, 123) * 0.1;
      c.fillStyle = i % 3 === 0 ? `rgba(255,214,150,${a})` : `rgba(196,178,255,${a * 0.8})`;
      circle(c, x, y, 0.8 + h2(i, 134, 124) * 1.6);
      c.fill();
    }
    c.restore();
  }

  function drawBoardBorder(c, W, H) {
    c.save();
    // deep outer wall drop shadow
    c.strokeStyle = 'rgba(0,0,0,0.55)';
    c.lineWidth = 22;
    rr(c, 11, 11, W - 22, H - 22, 28);
    c.stroke();
    c.strokeStyle = '#07050d';
    c.lineWidth = 14;
    rr(c, 7, 7, W - 14, H - 14, 24);
    c.stroke();
    // metal inlay frame
    const fg = c.createLinearGradient(0, 0, W, H);
    fg.addColorStop(0, 'rgba(214,182,255,0.24)');
    fg.addColorStop(0.5, 'rgba(130,104,175,0.12)');
    fg.addColorStop(1, 'rgba(255,196,126,0.18)');
    c.strokeStyle = fg;
    c.lineWidth = 2.2;
    rr(c, 14, 14, W - 28, H - 28, 20);
    c.stroke();
    c.strokeStyle = 'rgba(190,160,230,0.09)';
    c.lineWidth = 1;
    rr(c, 19, 19, W - 38, H - 38, 17);
    c.stroke();
    // corner brackets and rivets
    const corners = [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]];
    for (const [cx, cy, sx, sy] of corners) {
      c.strokeStyle = 'rgba(10,6,18,0.9)';
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(cx + sx * 8, cy + sy * 44);
      c.lineTo(cx + sx * 8, cy + sy * 24);
      c.quadraticCurveTo(cx + sx * 8, cy + sy * 8, cx + sx * 24, cy + sy * 8);
      c.lineTo(cx + sx * 44, cy + sy * 8);
      c.stroke();
      c.strokeStyle = 'rgba(204,174,245,0.34)';
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(cx + sx * 8, cy + sy * 44);
      c.lineTo(cx + sx * 8, cy + sy * 24);
      c.quadraticCurveTo(cx + sx * 8, cy + sy * 8, cx + sx * 24, cy + sy * 8);
      c.lineTo(cx + sx * 44, cy + sy * 8);
      c.stroke();
      c.fillStyle = '#f2cc8c';
      circle(c, cx + sx * 13, cy + sy * 13, 3.4);
      c.fill();
      c.strokeStyle = '#1a1022';
      c.lineWidth = 1.4;
      c.stroke();
    }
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

    // glowing lava fissures in the dungeon floor (drawn under path, props & nest)
    const lavaCracks = buildLavaCracks(layout);
    drawLavaCracksBase(c, lavaCracks);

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
    drawAmbientLighting(c, layout);
    drawBoardBorder(c, W, H);
    return { canvas: cv, torches, lavaCracks };
  }

  global.Art = {
    U, buildBoard, drawLavaCracks, drawNestAura, rr, ellipsePath, circle, h2, hexA,
    // re-exported for unit art
    _drawFloorTile: drawFloorTile
  };
})(window);
