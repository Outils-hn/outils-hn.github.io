// Fond de l'Accueil : de temps en temps, un « point de soudure » (éclair + gerbe d'étincelles) s'allume quelque part et s'éteint.
// Discret, sans effet sur la page (le canvas laisse passer les clics) ; coupé si « réduire les animations » est demandé ou si l'onglet est caché.
const cv = document.getElementById("soudure");
if (cv && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const ctx = cv.getContext("2d");
  let L = 0, H = 0, etincelles = [], eclairs = [], anim = false, minuterie = 0;
  const dessus = () => document.documentElement.classList.contains("dark");
  function taille() { const d = Math.min(devicePixelRatio || 1, 1.5); L = innerWidth; H = innerHeight; cv.width = L * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); }
  addEventListener("resize", taille); taille();
  const al = (a, b) => a + Math.random() * (b - a);
  function point() {
    const x = al(L * .05, L * .95), y = al(H * .08, H * .75), t = performance.now();
    eclairs.push({ x, y, t, r: al(50, 110), duree: al(380, 620) });
    const n = Math.round(al(7, 14));
    for (let i = 0; i < n; i++) { const a = al(0, Math.PI * 2), v = al(1.2, 4.2); etincelles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, t, duree: al(450, 950), l: al(6, 16) }); }
    if (!anim) { anim = true; requestAnimationFrame(image); }
  }
  function image(now) {
    ctx.clearRect(0, 0, L, H);
    const sombre = dessus();
    ctx.globalCompositeOperation = sombre ? "lighter" : "source-over";
    eclairs = eclairs.filter((e) => now - e.t < e.duree);
    for (const e of eclairs) {
      const k = (now - e.t) / e.duree, a = (k < .12 ? k / .12 : Math.pow(1 - k, 2)) * (sombre ? 1 : .55);
      const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r);
      g.addColorStop(0, `rgba(255,${sombre ? 244 : 170},${sombre ? 225 : 110},${a})`); g.addColorStop(.12, `rgba(255,170,90,${a * .8})`); g.addColorStop(1, "rgba(255,120,40,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 7); ctx.fill();
    }
    etincelles = etincelles.filter((s) => now - s.t < s.duree);
    ctx.lineCap = "round";
    for (const s of etincelles) {
      const k = (now - s.t) / s.duree, f = 1 - k, px = s.x, py = s.y;
      s.x += s.vx; s.y += s.vy; s.vy += .06; s.vx *= .985;
      ctx.strokeStyle = `rgba(255,${Math.round(150 + 90 * f)},${Math.round(60 + 80 * f)},${f * (sombre ? 1 : .8)})`; ctx.lineWidth = 1.4 * f + .4;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - s.vx * s.l * .5, py - s.vy * s.l * .5); ctx.stroke();
    }
    if (eclairs.length || etincelles.length) requestAnimationFrame(image); else { anim = false; ctx.clearRect(0, 0, L, H); }
  }
  function suite(delai) { clearTimeout(minuterie); minuterie = setTimeout(() => { if (!document.hidden) { point(); if (Math.random() < .3) setTimeout(point, al(120, 350)); } suite(al(1500, 4200)); }, delai); }
  // (2.62) plus d'etincelles de fond : remplacees par les lueurs sur l'acier brosse (styles.css) ; on garde le point de soudure au clic

  // Au clic : un petit point de soudure sous le curseur (anneau qui s'ouvre + gerbe d'etincelles), au-dessus de la page
  const cc = document.createElement("canvas");
  cc.id = "soudureClic"; cc.setAttribute("aria-hidden", "true");
  document.body.appendChild(cc);
  const c2 = cc.getContext("2d");
  let pts = [], gerbe = [], anim2 = false;
  function taille2() { const d = Math.min(devicePixelRatio || 1, 2); cc.width = innerWidth * d; cc.height = innerHeight * d; c2.setTransform(d, 0, 0, d, 0, 0); }
  addEventListener("resize", taille2); taille2();
  addEventListener("pointerdown", (ev) => {
    if (ev.button !== 0 || ev.pointerType === "touch") return;
    const x = ev.clientX, y = ev.clientY, t = performance.now();
    pts.push({ x, y, t });
    const n = Math.round(al(8, 12));
    for (let i = 0; i < n; i++) { const a = al(0, Math.PI * 2), v = al(1.6, 3.6); gerbe.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .8, t, duree: al(300, 560), l: al(4, 9) }); }
    if (!anim2) { anim2 = true; requestAnimationFrame(image2); }
  }, { passive: true });
  function image2(now) {
    c2.clearRect(0, 0, innerWidth, innerHeight);
    const sombre = dessus();
    c2.globalCompositeOperation = sombre ? "lighter" : "source-over";
    pts = pts.filter((p) => now - p.t < 420);
    for (const p of pts) {
      const k = (now - p.t) / 420, f = 1 - k;
      // eclair bref au centre
      const g = c2.createRadialGradient(p.x, p.y, 0, p.x, p.y, 26);
      g.addColorStop(0, `rgba(255,${sombre ? 240 : 190},${sombre ? 215 : 130},${Math.pow(f, 3) * (sombre ? .9 : .6)})`); g.addColorStop(1, "rgba(255,120,40,0)");
      c2.fillStyle = g; c2.beginPath(); c2.arc(p.x, p.y, 26, 0, 7); c2.fill();
      // anneau qui s'ouvre
      c2.strokeStyle = `rgba(255,${sombre ? 154 : 110},${sombre ? 87 : 40},${f * .85})`; c2.lineWidth = 1.6 * f + .3;
      c2.beginPath(); c2.arc(p.x, p.y, 6 + 22 * (1 - Math.pow(f, 2)), 0, 7); c2.stroke();
    }
    gerbe = gerbe.filter((s) => now - s.t < s.duree);
    c2.lineCap = "round";
    for (const s of gerbe) {
      const k = (now - s.t) / s.duree, f = 1 - k, px = s.x, py = s.y;
      s.x += s.vx; s.y += s.vy; s.vy += .08; s.vx *= .98;
      c2.strokeStyle = `rgba(255,${Math.round(150 + 90 * f)},${Math.round(60 + 80 * f)},${f * (sombre ? 1 : .85)})`; c2.lineWidth = 1.2 * f + .3;
      c2.beginPath(); c2.moveTo(px, py); c2.lineTo(px - s.vx * s.l * .5, py - s.vy * s.l * .5); c2.stroke();
    }
    if (pts.length || gerbe.length) requestAnimationFrame(image2); else { anim2 = false; c2.clearRect(0, 0, innerWidth, innerHeight); }
  }
}
