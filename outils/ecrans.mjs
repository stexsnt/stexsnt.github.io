/* Vérifie que les diaporamas remplissent l'écran, du portable au très grand écran.
   Usage : node ecrans.mjs dossier page.html [autre/page.html …]
   Pour chaque vue et chaque fenêtre :
     1. la diapositive va d'un bord à l'autre (aucune bande vide sur les côtés ou en bas) ;
     2. le texte grandit avec la fenêtre (aucune taille maximale qui le laisse minuscule) ;
     3. rien ne déborde de la diapositive.
   Une seule erreur arrête la publication. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname } from "node:path";
import { chromium } from "playwright";

const [racine, ...pages] = process.argv.slice(2);
const FENETRES = [[1366, 650], [1920, 950], [1920, 1080], [2560, 1300], [3840, 2050], [3440, 1300], [1600, 1150]];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json" };
const serveur = createServer(async (q, r) => {
  let f = decodeURIComponent(q.url.split(/[?#]/)[0]); if (f.endsWith("/")) f += "index.html";
  try { const d = await readFile(join(racine, f)); r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }); r.end(d); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const port = serveur.address().port, nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
let erreurs = 0, vues = 0;

const mesure = () => {
  const s = document.querySelector("section.on, .slide.on, section.slide.active"); if (!s) return null;
  const r = s.getBoundingClientRect(), nb = document.querySelector("nav, footer")?.getBoundingClientRect(), T = [];
  let echelle = 1; for (let e = s; e; e = e.parentElement) { const t = getComputedStyle(e).transform; if (t && t !== "none") echelle *= new DOMMatrix(t).a; }
  let g = r.left, d = r.right, b = r.bottom, qui = "";
  for (const e of s.querySelectorAll("h1,h2,h3,p,li,td,th,button,canvas,img")) {
    const q = e.getBoundingClientRect(); if (!q.width || !q.height || e.closest("svg,mjx-container,.katex,[hidden]")) continue;
    if (/^(P|LI|H\d)$/.test(e.tagName) && e.textContent.trim()) T.push(parseFloat(getComputedStyle(e).fontSize) * echelle);
    if (q.right > r.right + 3 || q.left < r.left - 3) qui = e.tagName + " " + e.textContent.trim().slice(0, 40);
  }
  T.sort((a, b) => a - b);
  return { largeur: [r.left, r.right], bas: r.bottom, barre: nb ? nb.top : innerHeight, texte: T[T.length >> 1] || 0, qui, haut: s.scrollHeight - s.clientHeight, libre: getComputedStyle(s).backgroundColor === "rgba(0, 0, 0, 0)" || !!s.closest("main.max-w-7xl") };
};

for (const page of pages) {
  const ref = [];
  for (const [w, h] of FENETRES) {
    const p = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: "reduce" });
    await p.goto(`http://localhost:${port}/${page}`); await p.waitForTimeout(900);
    const fautes = []; let avant = "", n = 0;
    for (; n < 60; n++) {
      await p.waitForTimeout(120); const id = await p.evaluate(() => document.querySelector("section.on, .slide.on, section.slide.active")?.outerHTML.slice(0, 400)); if (id === avant) break; avant = id;
      const m = await p.evaluate(mesure); if (!m) { fautes.push("aucune diapositive trouvée"); break; }
      const k = Math.min(w / 1366, h / 650); if (w === 1366) ref[n] = m;
      if (!m.libre && (m.largeur[0] > 2 || m.largeur[1] < w - 2)) fautes.push(`vue ${n + 1} : bandes vides, diapositive de ${Math.round(m.largeur[0])} à ${Math.round(m.largeur[1])} sur ${w}`);
      if (!m.libre && m.bas < m.barre - 3) fautes.push(`vue ${n + 1} : vide sous la diapositive (${Math.round(m.barre - m.bas)} px)`);
      if (ref[n] && ref[n].texte && m.texte < .88 * k * ref[n].texte) fautes.push(`vue ${n + 1} : texte trop petit, ${m.texte.toFixed(1)} px au lieu de ${(k * ref[n].texte).toFixed(1)}`);
      if (m.qui) fautes.push(`vue ${n + 1} : déborde sur le côté, ${m.qui}`);
      if (m.haut > 4 && !(ref[n] && ref[n].haut > 4)) fautes.push(`vue ${n + 1} : ${m.haut} px cachés en bas`);
      vues++; await p.keyboard.press("ArrowRight");
    }
    console.log(`${fautes.length ? "ÉCHEC" : "ok   "} ${page} ${w}×${h}, ${n} vues`); fautes.slice(0, 6).forEach(f => console.log("      " + f)); erreurs += fautes.length; await p.close();
  }
}
await nav.close(); serveur.close();
console.log(`${vues} vues contrôlées, ${erreurs} défaut(s)`); process.exit(erreurs ? 1 : 0);
