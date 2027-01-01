/* Le cadenas à lettres de Sésame, pour le portail. Fichier fabriqué à partir de js/cadenas.js du site Sésame :
   pour le changer, modifier le site puis refaire ce fichier. */
const Cadenas = (() => {
  const AB = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], PAS = .46;
  const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rgb = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }, mel = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t), css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const IVOIRE = rgb("#F6EEDB"), OMBRE = rgb("#1B1408"), OR = rgb("#F2B93B"), ENCRE = rgb("#0E2A33");
  const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
  /* La lumière tombe d'un peu plus haut que l'axe. */
  const lum = t => Math.max(0, Math.cos(t + .32));
  function laiton(c, x, y, w, R, { creux = 0, molette = false } = {}) {
    const g = c.createLinearGradient(0, y - R, 0, y + R); [[0, "#3B2708"], [.1, "#7A5516"], [.27, "#E3B458"], [.36, "#FFF0BE"], [.45, "#E0AC48"], [.66, "#9A6A1C"], [.86, "#5B3B0C"], [1, "#291A04"]].forEach(([k, v]) => g.addColorStop(k, v));
    c.fillStyle = g; c.fillRect(x, y - R + creux, w, 2 * (R - creux));
    if (molette) { c.save(); c.beginPath(); c.rect(x, y - R + creux, w, 2 * (R - creux)); c.clip(); for (let t = -1.5; t <= 1.5; t += .085) { const yy = y + Math.sin(t) * (R - creux); c.fillStyle = `rgba(30,18,2,${.5 * Math.cos(t) + .12})`; c.fillRect(x, yy, w, Math.max(.6, .034 * R * Math.cos(t))); c.fillStyle = `rgba(255,240,190,${.28 * lum(t)})`; c.fillRect(x, yy + Math.max(.6, .034 * R * Math.cos(t)), w, Math.max(.4, .016 * R * Math.cos(t))); } c.restore(); }
    c.fillStyle = "rgba(20,12,0,.45)"; c.fillRect(x, y - R + creux, Math.max(.7, w * .04), 2 * (R - creux)); c.fillRect(x + w - Math.max(.7, w * .04), y - R + creux, Math.max(.7, w * .04), 2 * (R - creux));
  }
  /* Une roue : ses facettes tournent ; « pos » est l'indice (à virgule pendant le mouvement) de la lettre au centre. */
  function roue(c, x, y, w, R, pos, signes, or, PAS) {
    const n = signes.length, k0 = Math.round(pos), b = w * .09; laiton(c, x, y, w, R * 1.045, { molette: true });
    const X = x + b, W = w - 2 * b; c.save(); c.beginPath(); c.rect(X, y - R, W, 2 * R); c.clip(); c.fillStyle = "#1B1408"; c.fillRect(X, y - R, W, 2 * R);
    for (const d of [-4, 4, -3, 3, -2, 2, -1, 1, 0]) { const k = k0 + d, t = (k - pos) * PAS, a0 = Math.max(-Math.PI / 2, t - PAS / 2 + .012), a1 = Math.min(Math.PI / 2, t + PAS / 2 - .012); if (a1 <= a0) continue;
      const y0 = y + Math.sin(a0) * R, y1 = y + Math.sin(a1) * R, L = lum(t), centre = Math.abs(t) < PAS / 2, base = or && centre ? OR : IVOIRE;
      const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, css(mel(OMBRE, base, Math.min(1, .1 + .98 * lum(a0) ** .8)))); g.addColorStop(1, css(mel(OMBRE, base, Math.min(1, .1 + .9 * lum(a1) ** .8)))); c.fillStyle = g; c.fillRect(X, y0, W, y1 - y0);
      c.fillStyle = `rgba(255,255,255,${.5 * L * L})`; c.fillRect(X, y0, W, Math.max(.6, R * .012));
      const s = signes[((k % n) + n) % n], h = 2 * R * Math.sin(PAS / 2); if (s) { const taille = Math.min(h * 1.02, W * (String(s).length > 1 ? 1.02 : 1.4)); c.save(); c.translate(x + w / 2, y + Math.sin(t) * R); c.scale(1, Math.max(.05, Math.cos(t))); c.font = `800 ${taille}px "Big Shoulders", "Arial Narrow", sans-serif`; c.textAlign = "center"; c.textBaseline = "alphabetic"; const by = taille * .36; c.fillStyle = `rgba(255,255,255,${.75 * L})`; c.fillText(s, 0, by + Math.max(.6, taille * .022)); c.fillStyle = css(mel(OMBRE, ENCRE, .75), .28 + .72 * L); c.fillText(s, 0, by); c.restore(); } }
    const o = c.createLinearGradient(X, 0, X + W, 0); o.addColorStop(0, "rgba(30,18,0,.5)"); o.addColorStop(.1, "rgba(30,18,0,0)"); o.addColorStop(.9, "rgba(30,18,0,0)"); o.addColorStop(1, "rgba(30,18,0,.42)"); c.fillStyle = o; c.fillRect(X, y - R, W, 2 * R); c.restore();
  }
  /* Les deux fils de laiton qui encadrent la ligne de lecture, et ses repères. */
  function ligne(c, x0, x1, y, R, PAS) { const d = R * Math.sin(PAS / 2) * 1.02, e = Math.max(2, R * .035); for (const s of [-1, 1]) { const yy = y + s * d; c.fillStyle = "rgba(20,12,0,.45)"; c.fillRect(x0, yy - e / 2 + e * .7, x1 - x0, e); const g = c.createLinearGradient(0, yy - e / 2, 0, yy + e / 2); g.addColorStop(0, "#FFF0BE"); g.addColorStop(.5, "#DCA640"); g.addColorStop(1, "#7A5516"); c.fillStyle = g; c.fillRect(x0, yy - e / 2, x1 - x0, e); } }
  function toile(cv, W, H) { const d = Math.min(2, window.devicePixelRatio || 1); if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } const c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); return c; }

  /* Un cadenas vivant : poser(rangées) déclare les roues, qui tournent jusqu'à leur lettre.
     rangée = liste de { but, signes, or } ou null (une bague pleine, pour l'espace). */
  function creer(cv, opt = {}) {
    let rangees = [], etats = [], anim = 0, geo = []; const pas0 = opt.pas || PAS;
    const mesurer = () => { const W = cv.clientWidth, H = cv.clientHeight, m = opt.marge ? opt.marge(W) : [0, 0], hr = H / Math.max(1, rangees.length); geo = rangees.map((r, j) => { const u = r.reduce((s, x) => s + (x ? 1 : .5), 0), l = Math.min(opt.max || 1e9, (W - m[0] - m[1]) / (u || 1)), tot = l * u, x0 = opt.cale ? m[0] : (W - tot) / 2, ht = opt.haut ? opt.haut(l) : 0, R = Math.min((hr - ht) * .46, l * (opt.rapport || 1.38)); let x = x0; return { y: hr * j + ht + (hr - ht) * .47, R, l, x0, x1: x0 + tot, W, roues: r.map(q => { const w = l * (q ? 1 : .5), o = { x, w }; x += w; return o; }) }; }); return { W, H }; };
    const dessiner = () => { if (!cv.isConnected || !cv.clientWidth) return; const { W, H } = mesurer(), c = toile(cv, W, H);
      geo.forEach((g, j) => { const { y, R, x0, x1 } = g, plein = opt.plein !== false, a = plein ? 0 : x0 - R * .22, b = plein ? W : x1 + R * .22;
        const o = c.createRadialGradient((a + b) / 2, 0, 0, (a + b) / 2, 0, (b - a) / 2); o.addColorStop(0, "rgba(0,0,0,.5)"); o.addColorStop(.8, "rgba(0,0,0,.35)"); o.addColorStop(1, "rgba(0,0,0,0)"); c.save(); c.translate(0, y + R * 1.03); c.scale(1, .0001 + R * .12 / ((b - a) / 2)); c.fillStyle = o; c.fillRect(a, -(b - a) / 2, b - a, b - a); c.restore();
        laiton(c, a, y, x0 - a, R * 1.045, {}); laiton(c, x1, y, b - x1, R * 1.045, {}); if (plein) for (const [u, v] of [[x0 - R * .12, R * .05], [x1 + R * .07, R * .05]]) { c.fillStyle = "rgba(30,18,0,.6)"; c.fillRect(u, y - R * 1.04, v, R * 2.08); }
        rangees[j].forEach((q, k) => { const r = g.roues[k]; if (q) roue(c, r.x, y, r.w, R, etats[j][k].p, q.signes || AB, q.or && Math.abs(etats[j][k].p - Math.round(etats[j][k].but)) < .02, pas0); else laiton(c, r.x, y, r.w, R * 1.045, {}); });
        ligne(c, x0, x1, y, R, pas0); if (opt.dessus) opt.dessus(c, g, j); }); };
    const tourner = () => { cancelAnimationFrame(anim); if (calme()) { etats.flat().forEach(e => { if (e) e.p = e.but; }); return dessiner(); } let t0 = performance.now();
      const pas = t => { let bouge = false; etats.forEach(r => r.forEach((e, k) => { if (!e || e.p === e.but) return; const u = Math.min(1, Math.max(0, (t - t0 - k * (opt.decalage ?? 28)) / (opt.duree || 620))), f = u >= 1 ? 1 : 1 + 2.1 * (u - 1) ** 3 + 1.1 * (u - 1) ** 2; if (u >= 1) { e.p = e.but; } else { e.p = e.de + (e.but - e.de) * f; bouge = true; } })); dessiner(); if (bouge && cv.isConnected) anim = requestAnimationFrame(pas); }; anim = requestAnimationFrame(pas); };
    return { dessiner, tour(i) { const e = etats[0][i], q = rangees[0][i]; if (e) e.p = e.but - (q.signes || AB).length; },
      poser(R, sec) { const avant = etats; rangees = R; etats = R.map((r, j) => r.map((q, k) => { if (!q) return null; const n = (q.signes || AB).length, a = avant[j] && avant[j][k], p = a ? a.p : q.depart ?? q.but; let d = ((q.but - p) % n + n) % n; if (d > n / 2) d -= n; if (p <= q.but - n) d = q.but - p; return { p: sec ? q.but : p, de: p, but: sec ? q.but : p + d }; })); sec ? dessiner() : tourner(); } };
  }
  return { creer, AB, PAS, hash };
})();

const CadenasMessage = (() => {
  const num = l => l.charCodeAt(0) - 65, nettoyer = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase(); let majs = [], att = 0;
  window.addEventListener("resize", () => { cancelAnimationFrame(att); att = requestAnimationFrame(() => majs.forEach(f => f())); });
  if (document.fonts && document.fonts.load) document.fonts.load('800 30px "Big Shoulders"').then(() => majs.forEach(f => f()), () => {});
  const suivre = (cv, maj) => { majs.push(maj); requestAnimationFrame(maj); };
  function message(cv, champ, curseur, surCle) {
    const marge = W => { const m = W < 900 ? 14 : Math.max(W * .035, 40); return [m, m]; };
    const k = Cadenas.creer(cv, { marge, max: 150, haut: l => l * .46, rapport: 1.34, decalage: 22, dessus: (c, g, j) => { const cl = lignes[j]; if (g.l < 20) return; c.font = `700 ${Math.min(26, g.l * .34)}px "IBM Plex Mono", monospace`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = "#B9CBCB"; g.roues.forEach((r, i) => { if (cl[i] && cl[i] !== " ") c.fillText(cl[i], r.x + r.w / 2, g.y - g.R * 1.045 - Math.max(6, g.l * .1)); }); } });
    let lignes = [[]];
    const couper = (t, W) => { const max = Math.max(6, Math.floor((W - 28) / (W < 900 ? 36 : 46))), r = []; let l = ""; for (const mot of (t || " ").split(" ")) { let m = mot; while (m.length > max) { if (l) r.push(l); l = ""; r.push(m.slice(0, max)); m = m.slice(max); } if ((l + " " + m).trim().length > max) { r.push(l); l = m; } else l = (l + " " + m).trim(); } if (l || !r.length) r.push(l); return r; };
    const maj = sec => { const t = nettoyer(champ.value).replace(/[^A-Z ]/g, " ").replace(/ +/g, " ").trim(), cle = +curseur.value, W = cv.parentElement.clientWidth; lignes = couper(t || "SESAME", W).map(l => [...l]);
      const l = Math.min(150, ...lignes.map(r => (W - 2 * marge(W)[0]) / r.reduce((s, x) => s + (x === " " ? .5 : 1), 0))), H = l * 1.34 * 2 / .92 * 1.0 + l * .46; cv.style.height = Math.round(H * lignes.length) + "px"; k.poser(lignes.map(r => r.map(x => x === " " ? null : { but: num(x) + cle, depart: num(x) })), sec === true); };
    let d = null; cv.addEventListener("pointerdown", e => { if (e.pointerType === "touch") return; d = { y: e.clientY, c: +curseur.value }; cv.setPointerCapture(e.pointerId); }); cv.addEventListener("pointermove", e => { if (!d) return; const n = ((d.c + Math.round((d.y - e.clientY) / 30)) % 26 + 26) % 26; if (n !== +curseur.value) { curseur.value = n; surCle(); } }); ["pointerup", "pointercancel"].forEach(x => cv.addEventListener(x, () => { d = null; }));
    suivre(cv, () => maj(true)); return () => maj();
  }
  return message;
})();
