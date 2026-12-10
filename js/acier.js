// Fond acier brosse qui defile, comme un profile qui passe sur le banc d'usinage.
// La texture est calculee ici, une seule fois : chaque ligne de pixels a son propre grain (aucune tuile
// qui se repete en mosaique), et elle boucle sans raccord dans le sens du defilement.
(function () {
  const el = document.getElementById("acier");
  if (!el) return;
  const PERIODE = 2048; // largeur de la texture (px) : un tour complet du defilement
  const VITESSE = 22;   // px par seconde
  let url = null;

  function texture(sombre) {
    const H = Math.min(1600, Math.max(600, Math.round(screen.height || innerHeight)));
    const c = document.createElement("canvas"); c.width = PERIODE; c.height = H;
    const g = c.getContext("2d"), img = g.createImageData(PERIODE, H), d = img.data;
    const r = Math.random;
    // valeur de base par ligne, adoucie d'une ligne a l'autre (le « fil » du brossage)
    const base = new Float32Array(H); let v = r();
    for (let y = 0; y < H; y++) { v = v * .55 + r() * .45; base[y] = v; }
    // variations le long de la ligne : sinus a nombre entier de periodes => raccord parfait en boucle
    const ondes = [];
    for (let y = 0; y < H; y++) {
      const o = [];
      for (let k = 0; k < 3; k++) o.push([1 + Math.floor(r() * 24), r() * 6.283, r() * .35]);
      ondes.push(o);
    }
    const couleur = sombre ? 255 : 18, force = sombre ? 30 : 34;
    for (let y = 0; y < H; y++) {
      const b = base[y], o = ondes[y];
      for (let x = 0; x < PERIODE; x++) {
        const t = (x / PERIODE) * 6.283;
        let s = b + o[0][2] * Math.sin(o[0][0] * t + o[0][1]) + o[1][2] * Math.sin(o[1][0] * t + o[1][1]) + o[2][2] * Math.sin(o[2][0] * t + o[2][1]);
        s = Math.max(0, s + (r() - .5) * .25); // grain fin
        const i = (y * PERIODE + x) * 4;
        d[i] = d[i + 1] = d[i + 2] = couleur; d[i + 3] = Math.min(255, s * force);
      }
    }
    g.putImageData(img, 0, 0);
    return new Promise((ok) => c.toBlob((blob) => ok(URL.createObjectURL(blob)), "image/png"));
  }

  async function appliquer() {
    const sombre = document.documentElement.classList.contains("dark");
    const nouveau = await texture(sombre);
    el.style.backgroundImage = `url(${nouveau})`;
    if (url) URL.revokeObjectURL(url);
    url = nouveau;
  }
  el.style.setProperty("--periode", PERIODE + "px");
  el.style.setProperty("--duree", PERIODE / VITESSE + "s");
  // texture calculee quand le navigateur est libre, pour ne pas retarder l'affichage
  (window.requestIdleCallback || setTimeout)(appliquer);
  // changement de theme clair / sombre : nouvelle texture dans la bonne teinte
  new MutationObserver(appliquer).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
})();
