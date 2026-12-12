// boom.js — the sonic boom shown when a Mach is completed.
// Drawn on a tiny canvas and scaled up, so every pixel is chunky. Click to skip.
(function () {
  'use strict';
  const E = window.E;
  const flyImg = new Image(); flyImg.src = E.hawkSrc('fly');

  E.boom = (level) => new Promise((resolve) => {
    if (E.$('.boom')) return resolve();
    const sc = Math.max(3, Math.round(window.innerWidth / 320)), W = Math.ceil(window.innerWidth / sc), H = Math.ceil(window.innerHeight / sc);
    const cv = document.createElement('canvas'); cv.className = 'boom'; cv.width = W; cv.height = H; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Mach ' + level);
    const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; document.body.appendChild(cv);
    const hs = W < 200 ? 1 : 2, fw = SPRITES.fly.w * hs, fh = SPRITES.fly.h * hs, hawk = document.createElement('canvas'); hawk.width = fw; hawk.height = fh;
    const hg = hawk.getContext('2d'); hg.imageSmoothingEnabled = false; hg.drawImage(flyImg, 0, 0, fw, fh);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const T = 2900, t0 = performance.now(), cx = Math.round(W * 0.42), cy = Math.round(H * 0.44), rnd = (i) => { const v = Math.sin(i * 127.1) * 43758.5453; return v - Math.floor(v); };
    let done = false; const end = () => { if (done) return; done = true; cv.remove(); resolve(); }; cv.addEventListener('click', end);
    function ring(rx, ry, col, dith) {
      g.fillStyle = col; const n = Math.max(40, Math.round((rx + ry) * 4));
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.round(cx + rx * Math.cos(a)), y = Math.round(cy + ry * Math.sin(a)); if (dith && ((x + y) & 1)) continue; g.fillRect(x, y, 1, 1); g.fillRect(x + 1, y, 1, 1); }
    }
    function arcade(txt, y, size) {
      g.font = size + 'px "Press Start 2P", monospace'; g.textBaseline = 'top'; const w = Math.round(g.measureText(txt).width), x = Math.round((W - w) / 2), k = Math.max(1, Math.round(size / 16));
      g.fillStyle = '#3a1200'; g.fillText(txt, x + 3 * k, y + 3 * k); g.fillStyle = '#8a2a00'; g.fillText(txt, x + 2 * k, y + 2 * k); g.fillText(txt, x + k, y + k);
      const gr = g.createLinearGradient(0, y, 0, y + size); [['#fff6c9', 0, 0.2], ['#ffd75e', 0.2, 0.44], ['#ffb000', 0.44, 0.64], ['#ff7b1c', 0.64, 0.84], ['#d24a0c', 0.84, 1]].forEach(([c, a, b]) => { gr.addColorStop(a, c); gr.addColorStop(b, c); });
      g.fillStyle = gr; g.fillText(txt, x, y);
    }
    function frame(now) {
      if (done) return; const t = reduce ? 0.8 : Math.min(1, (now - t0) / T), tb = 0.36;
      g.clearRect(0, 0, W, H); g.save();
      if (!reduce && t >= tb && t < tb + 0.14) g.translate(Math.round((rnd(now) - 0.5) * 4), Math.round((rnd(now + 9) - 0.5) * 4));
      if (!reduce && t < 0.66) { g.fillStyle = '#5a4519'; for (let i = 0; i < 22; i++) { const len = 8 + Math.round(rnd(i + 3) * 22), y = Math.round(rnd(i) * H), x = Math.round((((rnd(i + 40) * (W + 80) - t * W * 3.2) % (W + 80)) + W + 80) % (W + 80)) - 40; g.fillRect(x, y, len, 1); } }
      if (!reduce) for (let k = 0; k < 4; k++) { const age = t - tb - k * 0.035; if (age > 0 && age < 0.42) ring(4 + age * W * 0.46, 8 + age * H * 1.5, k % 2 ? '#ffb000' : '#ffd75e', age > 0.2); }
      if (!reduce) { const hx = t < tb ? -fw + (cx + fw) * (t / tb) : cx + (W + fw - cx) * Math.pow((t - tb) / 0.2, 2); if (hx < W + fw) g.drawImage(hawk, Math.round(hx - fw / 2), Math.round(cy - fh / 2 + (Math.floor(t * 30) % 2))); }
      if (!reduce && t >= tb && t < tb + 0.035) { g.fillStyle = 'rgba(255,246,201,.9)'; g.fillRect(-8, -8, W + 16, H + 16); }
      if (t > 0.5) {
        const big = W >= 280 ? 32 : W >= 170 ? 24 : 16, pop = t < 0.54 && !reduce ? 8 : 0; arcade('MACH ' + level, cy - big - 4 - pop / 2, big + pop);
        if (t > 0.6 && (t > 0.72 || Math.floor(t * 40) % 2 || reduce)) {
          const sub = E.s('boom_sub'); g.font = '8px "Press Start 2P", monospace'; g.textBaseline = 'top'; g.fillStyle = '#ecdcb4';
          const cut = sub.lastIndexOf(' ', Math.ceil(sub.length / 2) + 3), parts = g.measureText(sub).width > W - 8 ? [sub.slice(0, cut), sub.slice(cut + 1)] : [sub];
          parts.forEach((p, i) => g.fillText(p, Math.round((W - g.measureText(p).width) / 2), cy + 10 + i * 12));
        }
      }
      g.restore();
      if (reduce) { setTimeout(end, 1700); return; } if (t < 1) requestAnimationFrame(frame); else end();
    }
    const go = () => requestAnimationFrame(frame);
    if (document.fonts && document.fonts.load) document.fonts.load('16px "Press Start 2P"').then(go, go); else go();
  });
})();
