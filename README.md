# Portail stexsnt.github.io

Page d'accueil commune aux six sites, du lycée à la prépa :

| Site | Sujet | Adresse |
|---|---|---|
| Mue | Python, de la Seconde à la Terminale | https://stexsnt.github.io/python-lycee/ |
| Synapse | Les données et l'intelligence artificielle en seconde (projet de programme 2027) | https://stexsnt.github.io/synapse/2027/ |
| Périple | L'histoire des mathématiques | https://stexsnt.github.io/periple/ |
| Sésame | La cryptographie, de César au quantique | https://stexsnt.github.io/sesame/ |
| Tremplin | La remédiation en mathématiques et la préparation du bac, de l'épreuve anticipée de première à l'épreuve finale de terminale, et du Grand oral | https://stexsnt.github.io/tremplin/ |
| Envol | Les maths de première année de prépa scientifique : fiches de cours, exercices, colles blanches | https://stexsnt.github.io/envol/ |

Le dépôt héberge aussi quatre diaporamas interactifs : `/nombre-derive/`, `/exponentielle/`, `/recurrence/` et `/riemann-rsa/`.
L'accueil renvoie aussi vers deux diaporamas publiés dans leurs propres dépôts :
[`stexsnt/approximation`](https://github.com/stexsnt/approximation) et [`stexsnt/produitscalaire`](https://github.com/stexsnt/produitscalaire),
et vers le diaporama sur l'histoire des nombres complexes, publié avec Tremplin (`stexsnt/tremplin`, dossier `diaporamas/complexes/`).

## Organisation

Tout le site est dans `public/`, en fichiers statiques, sans dépendance :

- `index.html` : la page d'accueil. Une barre fixe en haut (logo, liens vers les six sites et vers les diaporamas, bouton de thème), puis une bande par site dans ses propres couleurs et polices, avec un petit essai interactif, puis la section des diaporamas.
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` : le logo (un moulinet de six feuilles, une par site, dans l'ordre Mue, Synapse, Périple, Sésame, Tremplin, Envol). `apercu.png` est l'image affichée quand on partage le lien (1200 × 630).
- `portail.css` : la feuille de style. Les couleurs de chaque site sont regroupées dans son bloc (`.site-mue`, `.site-synapse`, `.site-periple`, `.site-sesame`, `.site-tremplin`, `.site-envol`).
- `portail.js` : le thème, la barre, les six essais (boucle `for`, neurone, polygones d'Archimède, chiffre de César, question flash corrigée, touche cosinus répétée) et l'animation des figures des diaporamas.
- `polices/` : les polices des six sites, servies par le portail (licence SIL Open Font License).
- `nombre-derive/`, `exponentielle/`, `recurrence/`, `riemann-rsa/` : les diaporamas (un fichier `index.html` chacun, notes de présentation avec la touche N ; polices et MathJax dans `commun/`, pour n'appeler aucun autre serveur). `riemann-rsa/` est assemblé à partir d'un diaporama Claude (canevas 1920 × 1080 mis à l'échelle, touche F pour le plein écran ; sur téléphone, mode lecture avec texte à taille normale et défilement vertical).
- `pyodide/` : l'interpréteur Python partagé par les quatre sites qui exécutent du Python (voir `pyodide/LISEZ-MOI.txt`).

## Publication

Astro ne sert qu'à publier le contenu de `public/` : chaque envoi sur la branche `main` déclenche
`.github/workflows/deploy.yml`, qui met le site en ligne. Pour vérifier avant d'envoyer :

    npm install && npm run build && npm run preview

## Ajouter un site ou un diaporama

Un diaporama : déposer son dossier dans `public/` (ou le publier dans son propre dépôt), puis copier une carte `<li class="diapo …">` de la liste `.diapos` dans `index.html`. Chaque carte a son écran (une figure SVG) et ses couleurs (`--acc`, `--acc2`, `--acc-texte`) dans `portail.css`.
Un site : copier une bande `<section class="site …">` dans `index.html` et lui donner son bloc de couleurs dans `portail.css`.

## Fichiers communs

`js/moteur.js` et `js/confort.js` sont identiques dans les dépôts de Mue, Synapse, Périple et Sésame ; `js/prof-plus.js` et `js/qrcode.min.js` le sont dans ces quatre dépôts et dans Tremplin (qui a son propre moteur de calcul formel, repris par Envol).
Après une correction dans l'un d'eux, la recopier dans les autres, puis vérifier :

    node outils/verifier-communs.mjs
