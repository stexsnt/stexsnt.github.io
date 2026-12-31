/* Portail : six essais interactifs, un par site. Aucune dépendance. */
(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const fr = (x, d) => x.toFixed(d).replace(".", ",");
  const signe = n => (n >= 0 ? "+" + n : "−" + Math.abs(n));

  /* ---------- Thème clair ou sombre ---------- */
  (function theme() {
    const b = $("btn-theme"), racine = document.documentElement;
    if (!b) return;
    const maj = () => {
      const sombre = racine.dataset.theme === "sombre", texte = sombre ? "Passer au thème clair" : "Passer au thème sombre";
      b.setAttribute("aria-pressed", sombre); b.setAttribute("aria-label", texte); b.title = texte;
    };
    b.addEventListener("click", () => {
      racine.dataset.theme = racine.dataset.theme === "sombre" ? "clair" : "sombre";
      try { localStorage.setItem("portail.theme", racine.dataset.theme); } catch (e) { /* stockage indisponible */ }
      maj();
    });
    maj();
  })();

  /* ---------- Barre de navigation : un filet apparaît dès qu'on fait défiler ---------- */
  /* Menu du haut : il mène aux sections de la page et signale celle qu'on est en train de lire. */
  (function sectionsDuMenu() {
    const liens = [...document.querySelectorAll(".menu a[href^='#'], .m-court[href^='#']")];
    const cibles = [...new Set(liens.map(a => a.getAttribute("href").slice(1)))].map(id => document.getElementById(id)).filter(Boolean);
    if (!cibles.length || !("IntersectionObserver" in window)) return;
    const visibles = new Map();
    const marquer = () => {
      let actif = null;
      for (const el of cibles) if (visibles.get(el)) { actif = el.id; break; }
      liens.forEach(a => { if (a.getAttribute("href") === "#" + actif) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    };
    const obs = new IntersectionObserver(es => { es.forEach(e => visibles.set(e.target, e.isIntersecting)); marquer(); }, { rootMargin: "-35% 0px -60% 0px" });
    cibles.forEach(el => obs.observe(el));
  })();

  (function barre() {
    const barre = $("barre");
    if (!barre) return;
    const maj = () => barre.classList.toggle("decollee", window.scrollY > 8);
    window.addEventListener("scroll", maj, { passive: true });
    maj();
    // Hauteur réelle de la barre (elle passe sur deux lignes sur téléphone) : sert à caler
    // l'arrivée sur les sections claires, sans laisser voir la bande précédente.
    const hauteur = () => document.documentElement.style.setProperty("--barre-reelle", barre.getBoundingClientRect().height + "px");
    window.addEventListener("resize", hauteur, { passive: true });
    hauteur();
  })();

  /* ---------- Diaporamas : chaque figure s'anime à son entrée à l'écran, puis à chaque survol ---------- */
  (function diaporamas() {
    const cartes = document.querySelectorAll(".diapo");
    if (!cartes.length) return;
    const jouer = carte => { carte.classList.remove("joue"); void carte.offsetWidth; carte.classList.add("joue"); };
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(entrees => entrees.forEach(e => {
        if (e.isIntersecting) { jouer(e.target); obs.unobserve(e.target); }
      }), { threshold: 0.45 });
      cartes.forEach(c => obs.observe(c));
    } else cartes.forEach(c => c.classList.add("joue"));
    cartes.forEach(c => {
      let attente = false;
      const rejouer = () => { if (attente) return; attente = true; jouer(c); setTimeout(() => { attente = false; }, 1800); };
      c.addEventListener("mouseenter", rejouer);
      c.querySelector("a").addEventListener("focus", rejouer);
    });
  })();

  /* ---------- Mue : une boucle for écrit la peau du serpent (dessin : serpent.js, copié du site Mue) ---------- */
  (function mue() {
    const curseur = $("mue-n"), code = $("mue-n-code"), sortie = $("mue-sortie"), cv = $("mue-serpent");
    if (!curseur) return;
    const sombre = () => document.documentElement.dataset.theme === "sombre";
    function dessiner() {
      const W = cv.parentElement.clientWidth, H = cv.clientHeight; if (!W || typeof Serpent === "undefined") return;
      const petit = W < 900, R = petit ? 19 : Math.min(46, 22 + W * .0085), om = petit ? 1.3 : 1.36, M = 2 * Math.PI * om * 1.16 * R, c = Serpent.toile(cv, W, H), ombre = sombre() ? "rgba(0,0,0,.34)" : "rgba(38,18,63,.18)";
      const cadre = cv.getBoundingClientRect(), d = document.querySelector(".demo-mue").getBoundingClientRect(), g = document.querySelector(".site-mue .site-texte").getBoundingClientRect();
      const xt = petit ? W - R * 3.2 : Math.min(W - R * 2.4, d.right - cadre.left - R * 1.7), gauche = petit ? 24 : g.left - cadre.left, corps = [];
      let x = xt - R * .8, y = 0, haut = 0;
      for (let s = 0; x > gauche && s < 9000; s += 2) { const t = om * Math.sin(2 * Math.PI * s / M); corps.push([x, y]); x -= 2 * Math.cos(t); y -= 2 * Math.sin(t); if (s < M / 2) haut = Math.max(haut, -y); }
      const bas = H - R * 1.75, yb = bas - haut / 2, h0 = Math.max(R * 3.2, bas - haut - R * (petit ? .3 : .9)); corps.forEach(p => { p[1] += bas; });
      const cou = Serpent.lisser([[xt - R * .1, h0], [xt + R * .95, h0 + R * 1.1], [xt + R * 1.35, (h0 + bas) / 2], [xt + R * .95, bas - R * .85], [xt + R * .1, bas - R * .1], [xt - R * .8, bas]], 3).map(p => [p.x, p.y]);
      const l = Serpent.echantillonner([...cou.slice(0, -1), ...corps], 2), n = 2 * curseur.value;
      const branche = () => { c.fillStyle = sombre() ? "#6A4A8C" : "#6B4391"; c.fillRect(0, yb - R * .55, W, R * 1.1); c.fillStyle = sombre() ? "#4A2F6B" : "#4B2A6E"; c.fillRect(0, yb + R * .16, W, R * .4); };
      branche(); Serpent.corps(c, l, { R, ombre, peau: t => Math.floor(Math.min(.9999, t) * n) % 2 ? "jaune" : "vert" });
      for (let k = 1, v = 0; k < l.length; k++) if ((l[k].y - yb) * (l[k - 1].y - yb) <= 0 && l[k].s > R * 6 && l[k].x < l[0].x - R && v++ % 2 === 0) { const w = Serpent.largeur(l[k].s, l.total, R) * 1.55 + 4; c.save(); c.beginPath(); c.rect(l[k].x - w, yb - R, 2 * w, 2 * R); c.clip(); branche(); c.restore(); }
      Serpent.tete(c, l[4].x, l[4].y + R * .32, Math.atan2(-l[3].ty, -l[3].tx), R * .92, "vert");
    }
    const maj = () => {
      const n = +curseur.value; code.textContent = n;
      sortie.textContent = `${2 * n} lignes affichées : ${n} fois « vert » et ${n} fois « jaune ». Chaque ligne fait un anneau du serpent.`;
      dessiner();
    };
    let att = 0; const plusTard = () => { cancelAnimationFrame(att); att = requestAnimationFrame(dessiner); };
    curseur.addEventListener("input", maj); window.addEventListener("resize", plusTard);
    new MutationObserver(plusTard).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if (document.fonts) document.fonts.ready.then(plusTard);
    maj();
  })();

  /* ---------- Synapse : un neurone à seuil ---------- */
  (function synapse() {
    const w1 = $("syn-w1"), w2 = $("syn-w2"), b = $("syn-b");
    if (!w1) return;
    const table = $("syn-table"), verdict = $("syn-verdict");
    const cas = [[0, 0], [0, 1], [1, 0], [1, 1]];
    const trait = (ligne, w) => {
      ligne.style.strokeWidth = (Math.abs(w) * 1.6 + 0.8).toFixed(1);
      ligne.dataset.signe = w > 0 ? "plus" : w < 0 ? "moins" : "nul";
    };
    const maj = () => {
      const a = +w1.value, c = +w2.value, d = +b.value;
      $("syn-w1-v").textContent = a; $("syn-w2-v").textContent = c; $("syn-b-v").textContent = String(d).replace("-", "−");
      $("syn-b-fig").textContent = String(d).replace("-", "−");
      trait($("syn-l1"), a); trait($("syn-l2"), c);
      const sorties = cas.map(([x1, x2]) => { const s = a * x1 + c * x2; return { x1, x2, s, y: s > d ? 1 : 0 }; });
      table.innerHTML = sorties.map(r =>
        `<tr class="${r.y ? "actif" : ""}"><td>${r.x1}</td><td>${r.x2}</td><td>${signe(r.s).replace("+", "")}</td><td><b>${r.y}</b></td></tr>`).join("");
      const motif = sorties.map(r => r.y).join("");
      verdict.dataset.etat = motif === "0001" ? "reussi" : "";
      verdict.textContent =
        motif === "0001" ? "Réussi : ton neurone calcule un « et ». Dans un système d'IA, personne ne règle ces nombres à la main : ils sont ajustés pendant l'entraînement."
        : motif === "0111" ? "Il s'active dès qu'une entrée vaut 1 : c'est un « ou ». Essaie de monter le seuil."
        : motif === "0000" ? "Il ne s'active jamais. La somme doit dépasser le seuil dans le dernier cas."
        : motif === "1111" ? "Il s'active toujours, même sans rien en entrée. Regarde le seuil."
        : "La sortie vaut 1 quand la somme dépasse le seuil. Seule la dernière ligne doit s'activer.";
    };
    [w1, w2, b].forEach(c => c.addEventListener("input", maj));
    maj();
  })();

  /* ---------- Périple : Archimède encadre pi ---------- */
  (function periple() {
    const curseur = $("per-n"), fig = $("per-fig");
    if (!curseur) return;
    const COTES = [6, 12, 24, 48, 96], C = 140, R = 104;
    const poly = (n, r) => Array.from({ length: n }, (_, k) => {
      const t = -Math.PI / 2 + (2 * Math.PI * k) / n;
      return (C + r * Math.cos(t)).toFixed(2) + "," + (C + r * Math.sin(t)).toFixed(2);
    }).join(" ");
    const maj = () => {
      const n = COTES[+curseur.value];
      $("per-n-v").textContent = n;
      fig.innerHTML =
        `<polygon class="dehors" points="${poly(n, R / Math.cos(Math.PI / n))}"/>` +
        `<polygon class="dedans" points="${poly(n, R)}"/>` +
        `<circle class="cercle" cx="${C}" cy="${C}" r="${R}"/>` +
        `<line class="diametre" x1="${C - R}" y1="${C}" x2="${C + R}" y2="${C}"/>` +
        `<circle class="centre" cx="${C}" cy="${C}" r="3"/>`;
      // Un encadrement s'arrondit vers l'extérieur : par défaut à gauche, par excès à droite.
      const bas = fr(Math.floor(n * Math.sin(Math.PI / n) * 1e4 + 1e-7) / 1e4, 4);
      const haut = fr(Math.ceil(n * Math.tan(Math.PI / n) * 1e4 - 1e-7) / 1e4, 4);
      let k = 0;
      while (k < bas.length && bas[k] === haut[k]) k++;
      const marque = s => `<b>${s.slice(0, k)}</b>${s.slice(k)}`;
      $("per-enc").innerHTML = `${marque(bas)} <span>&lt;</span> <i>π</i> <span>&lt;</span> ${marque(haut)}`;
    };
    curseur.addEventListener("input", maj);
    maj();
  })();

  /* ---------- Sésame : le chiffre de César ---------- */
  (function sesame() {
    const msg = $("ses-msg"), cle = $("ses-cle"), sortie = $("ses-sortie");
    if (!msg) return;
    const net = t => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z ]/g, "");
    const maj = () => {
      const propre = net(msg.value);
      if (propre !== msg.value) { const p = msg.selectionStart; msg.value = propre; try { msg.setSelectionRange(p, p); } catch (e) {} }
      const k = +cle.value;
      $("ses-cle-v").textContent = k;
      sortie.textContent = propre.replace(/[A-Z]/g, c => String.fromCharCode((c.charCodeAt(0) - 65 + k) % 26 + 65)) || " ";
    };
    msg.addEventListener("input", maj);
    cle.addEventListener("input", maj);
    maj();
  })();
  /* ---------- Tremplin : une question flash, avec un retour ciblé pour chaque erreur classique ---------- */
  (function tremplin() {
    const enonce = $("tre-enonce"), choix = $("tre-choix"), retour = $("tre-retour"), suite = $("tre-suite"),
      cap = $("tre-cap"), num = $("tre-num"), cases = document.querySelectorAll("#tre-cases i");
    if (!enonce) return;
    const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
    const melange = t => { for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
    const frac = (n, d) => `<span class="frac" role="img" aria-label="${n} sur ${d}"><span>${n}</span><span>${d}</span></span>`;
    const pc = x => Number.isInteger(x) ? String(x) : fr(x, 2).replace(/0+$/, "").replace(/,$/, "");
    // Chaque générateur rend : capacité, énoncé, propositions [texte, juste ?, explication].
    const modeles = [
      () => { const a = hasard(2, 7);
        return { cap: "Calcul littéral", q: `Développe (x + ${a})<sup>2</sup>.`, r: [
          [`x<sup>2</sup> + ${2 * a}x + ${a * a}`, true, `Oui. (a + b)<sup>2</sup> = a<sup>2</sup> + 2ab + b<sup>2</sup> : le double produit vaut 2 × x × ${a} = ${2 * a}x.`],
          [`x<sup>2</sup> + ${a * a}`, false, `Tu as mis chaque terme au carré. Or (x + ${a})<sup>2</sup> = (x + ${a})(x + ${a}) : il manque le double produit <b>2 × x × ${a} = ${2 * a}x</b>.`],
          [`x<sup>2</sup> + ${a}x + ${a * a}`, false, `Presque. Le terme du milieu est le <b>double</b> produit : 2 × x × ${a} = ${2 * a}x, et non ${a}x.`],
          [`2x + ${2 * a}`, false, `Le carré n'est pas le double : (x + ${a})<sup>2</sup> = (x + ${a}) × (x + ${a}), et non 2 × (x + ${a}).`]] }; },
      () => { const [b, d] = [[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [2, 7], [3, 7]][hasard(0, 6)];
        return { cap: "Fractions", q: `Calcule ${frac(1, b)} + ${frac(1, d)}.`, r: [
          [frac(b + d, b * d), true, `Oui. Au même dénominateur ${b * d} : ${frac(d, b * d)} + ${frac(b, b * d)} = ${frac(b + d, b * d)}.`],
          [frac(2, b + d), false, `On n'additionne pas les dénominateurs entre eux. Il faut d'abord <b>réduire au même dénominateur</b> : ${b * d}.`],
          [frac(1, b + d), false, `${frac(1, b + d)} est plus petit que ${frac(1, b)} : impossible pour une somme de nombres positifs. Réduis d'abord au même dénominateur, ${b * d}.`],
          [frac(2, b * d), false, `Le dénominateur ${b * d} est le bon, mais les numérateurs doivent être multipliés eux aussi : ${frac(1, b)} = ${frac(d, b * d)} et ${frac(1, d)} = ${frac(b, b * d)}.`]] }; },
      () => { const t = [10, 20, 30, 50][hasard(0, 3)], c1 = 1 + t / 100, c2 = 1 - t / 100, p = t * t / 100,
          calc = `${fr(c1, 1)} × ${fr(c2, 1)} = ${pc(c1 * c2)}`;
        return { cap: "Évolutions", q: `Un prix augmente de ${t} %, puis baisse de ${t} %. Au total, il…`, r: [
          [`baisse de ${pc(p)} %`, true, `Oui. On multiplie les coefficients : ${calc}, soit une baisse de ${pc(p)} %.`],
          ["ne change pas", false, `Les deux ${t} % ne portent pas sur la même valeur : la baisse s'applique au prix déjà augmenté. Multiplie les coefficients : ${calc}.`],
          [`augmente de ${pc(p)} %`, false, `Le sens est inversé : ${calc}, un coefficient <b>inférieur à 1</b>, donc le prix baisse.`],
          [`baisse de ${2 * t} %`, false, `Les pourcentages ne s'ajoutent pas. On multiplie les coefficients : ${calc}.`]] }; },
      () => { const a = hasard(2, 6); let b = hasard(2, 6); if (b === a) b = a === 6 ? 2 : a + 1;
        return { cap: "Puissances", q: `Écris 10<sup>${a}</sup> × 10<sup>${b}</sup> sous la forme d'une puissance de 10.`, r: [
          [`10<sup>${a + b}</sup>`, true, `Oui. 10<sup>${a}</sup> × 10<sup>${b}</sup> = 10<sup>${a} + ${b}</sup> = 10<sup>${a + b}</sup> : on ajoute les exposants.`],
          [`10<sup>${a * b}</sup>`, false, `Pour un produit de puissances de même base, on <b>ajoute</b> les exposants : 10<sup>${a} + ${b}</sup>. On les multiplie pour une puissance de puissance, (10<sup>${a}</sup>)<sup>${b}</sup>.`],
          [`100<sup>${a + b}</sup>`, false, `L'exposant est bon, mais la base reste 10 : on ne multiplie pas les bases entre elles.`],
          [`20<sup>${a + b}</sup>`, false, `L'exposant est bon, mais la base reste 10 : 10<sup>${a}</sup> × 10<sup>${b}</sup> = 10<sup>${a + b}</sup>.`]] }; }
    ];
    // Espaces insécables autour des opérateurs : une égalité ne se coupe pas en fin de ligne.
    const insec = h => h.replace(/ ([×+=−]) /g, "\u00a0$1\u00a0");
    let rang = 0, n = 0, boites = 0;
    const majBoites = (vient) => cases.forEach((c, i) => { c.classList.toggle("plein", i < boites); c.classList.toggle("vient", i === vient); });
    function poser() {
      const m = modeles[rang++ % modeles.length]();
      n++; cap.textContent = m.cap; num.textContent = "Question " + n;
      enonce.innerHTML = insec(m.q);
      choix.innerHTML = "";
      retour.removeAttribute("data-etat");
      retour.textContent = "Choisis une réponse : si elle est fausse, tu sauras pourquoi.";
      suite.disabled = true;
      melange(m.r.slice()).forEach(([texte, juste, pourquoi]) => {
        const b = document.createElement("button");
        b.type = "button"; b.innerHTML = insec(texte);
        b.addEventListener("click", () => {
          choix.querySelectorAll("button").forEach(x => { x.disabled = true; if (x !== b && !x.dataset.juste) x.classList.add("eteint"); });
          const bonne = choix.querySelector("[data-juste]");
          bonne.classList.add("bon");
          if (!juste) b.classList.add("faux");
          retour.dataset.etat = juste ? "bon" : "faux";
          retour.innerHTML = insec(pourquoi);
          const avant = boites;
          boites = juste ? Math.min(5, boites + 1) : Math.max(0, boites - 1);
          majBoites(juste && boites > avant ? boites - 1 : -1);
          suite.disabled = false; suite.focus({ preventScroll: true });
        });
        if (juste) b.dataset.juste = "1";
        choix.appendChild(b);
      });
    }
    suite.addEventListener("click", poser);
    poser();
  })();

  /* ---------- Envol : on répète la touche cos, la suite se referme sur la solution de cos x = x ---------- */
  (function envol() {
    const u = $("env-u"), k = $("env-k"), fig = $("env-fig");
    if (!u) return;
    const X = v => 22 + v * 186, Y = v => 216 - v * 186, pt = (x, y) => X(x).toFixed(1) + " " + Y(y).toFixed(1);
    const courbe = "M" + Array.from({ length: 51 }, (_, i) => pt(i * 0.03, Math.cos(i * 0.03))).join("L");
    const maj = () => {
      const n = +k.value; let x = +u.value, d = "M" + pt(x, 0);
      for (let i = 0; i < n; i++) { const y = Math.cos(x); d += "L" + pt(x, y) + "L" + pt(y, y); x = y; }
      fig.innerHTML = `<line class="axe" x1="${X(0)}" y1="${Y(0)}" x2="314" y2="${Y(0)}"/><line class="axe" x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="8"/>` +
        `<line class="diag" x1="${X(0)}" y1="${Y(0)}" x2="${X(1.1)}" y2="${Y(1.1)}"/><path class="cos" d="${courbe}"/>` +
        (n ? `<path class="spirale" d="${d}"/>` : "") + `<circle class="pt" cx="${X(+u.value)}" cy="${Y(0)}" r="4.5"/>` + (n ? `<circle class="pt" cx="${X(x)}" cy="${Y(x)}" r="4.5"/>` : "") +
        `<text class="t-diag" x="${X(1.1) + 6}" y="${Y(1.1) + 10}">y = x</text><text x="${X(1.28)}" y="${Y(0.5)}">y = cos x</text>`;
      $("env-u-v").textContent = fr(+u.value, 1); $("env-k-v").textContent = n;
      $("env-valeur").innerHTML = n ? `Affichage : <b>${fr(x, 5)}</b>` : `Affichage : <b>${fr(x, 1)}</b>`;
      fig.setAttribute("aria-label", `Courbe du cosinus et droite y = x. Après ${n} appuis à partir de ${fr(+u.value, 1)}, on obtient ${fr(x, 5)}.`);
    };
    u.addEventListener("input", maj); k.addEventListener("input", maj); maj();
  })();
})();
