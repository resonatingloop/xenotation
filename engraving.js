// Engrave successive cross-sections of a warped torus, back to front.
(() => {
  const canvas = document.querySelector('.engraving');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const tau = Math.PI * 2;

  function project(u, v) {
    const twist = v + u * 2;
    const radius = 1.31 + (.39 + .09 * Math.cos(u * 3)) * Math.cos(twist);
    const x = radius * Math.cos(u);
    const y = radius * Math.sin(u);
    const z = .48 * Math.sin(twist) + .58 * Math.sin(2 * u + .32);
    const depth = .82 * y + .572 * z;
    const vertical = .572 * y - .82 * z;
    return [x * .965 - vertical * .262, x * .262 + vertical * .965, depth];
  }

  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * density);
    canvas.height = Math.round(h * density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    const scale = Math.min(w / 4.5, h / 3.45);
    ctx.translate(w * .51, h * .51);
    ctx.scale(scale, scale);
    ctx.lineWidth = .55 / scale;
    ctx.strokeStyle = '#665344';
    for (const angle of [-.22, .26]) {
      ctx.beginPath();
      ctx.setLineDash([2 / scale, 5 / scale]);
      ctx.ellipse(0, 0, 2.12, .74, angle, 0, tau);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const [x, y] of [[-1.85,-.68],[1.92,.32],[-1.19,1.08],[1.27,-1.03]]) {
      ctx.beginPath();
      ctx.moveTo(x - .045,y); ctx.lineTo(x + .045,y);
      ctx.moveTo(x,y - .045); ctx.lineTo(x,y + .045);
      ctx.stroke();
    }
    const facets = [];
    const slices = 116, sides = 28;
    const rings = Array.from({length: slices}, (_, i) =>
      Array.from({length: sides}, (_, j) => project(tau * i / slices, tau * j / sides)));
    for (let i = 0; i < slices; i++) {
      for (let j = 0; j < sides; j++) {
        const next = (i + 1) % slices, side = (j + 1) % sides;
        const points = [rings[i][j], rings[i][side], rings[next][side], rings[next][j]];
        const [a, b, c] = points;
        const edge = b.map((v, k) => v - a[k]);
        const tangent = c.map((v, k) => v - b[k]);
        const nx = edge[1]*tangent[2] - edge[2]*tangent[1];
        const ny = edge[2]*tangent[0] - edge[0]*tangent[2];
        const nz = edge[0]*tangent[1] - edge[1]*tangent[0];
        if (nz < 0) continue;
        const light = Math.max(0, (-.52*nx - .58*ny + .48*nz) / Math.hypot(nx, ny, nz));
        facets.push({points, light, depth: points.reduce((sum, p) => sum + p[2], 0), cross: j % 4 === 0});
      }
    }
    facets.sort((a,b) => a.depth - b.depth);
    for (const {points, light, cross} of facets) {
      const [a,b,c,d] = points;
      const color = (base, span) => Math.round(base + light * span);
      ctx.beginPath();
      ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.lineTo(c[0],c[1]); ctx.lineTo(d[0],d[1]);
      ctx.closePath();
      ctx.fillStyle = 'rgb(' + [color(32,47),color(29,17),color(25,7)].join(',') + ')';
      ctx.fill();
      ctx.lineWidth = .85 / scale;
      ctx.strokeStyle = 'rgb(' + [color(88,158),color(59,113),color(44,79)].join(',') + ')';
      ctx.beginPath();
      ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke();
      if (cross) {
        ctx.globalAlpha = .44;
        ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(d[0],d[1]); ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }
  }
  new ResizeObserver(draw).observe(canvas);
})();
