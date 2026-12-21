# Maquette de la landing : vraies photos du téléphone, dégradé du fond

Demandes du propriétaire (21/12/2026). Le propriétaire n'étant pas joignable, les choix ci-dessous sont ceux du développeur.

1. Remplacer l'iPhone dessiné en SVG de la maquette d'annonce (`apps/site/src/landing/mockup.ts`) par de vraies photos, pour que ça fasse vrai. Un premier essai avec les photos de son propre iPhone (14 Pro violet sur un canapé vert) ne lui a pas plu : il veut des photos qui ressemblent à une vraie annonce de seconde main, mais plus belles et accordées à la direction artistique de la landing, sous licence claire pour un usage commercial, sans image générée ni personne reconnaissable.
2. Corriger le dégradé du fond : il s'arrêtait net sur du noir au bas de l'écran, et ne couvrait qu'une moitié de l'écran en défilant.

## Photos

Quatre jeux ont été comparés sur une page à part (captures de la maquette avec chaque jeu). Chaque jeu montre un seul téléphone, d'une seule séance, en quatre vues. Toutes les photos viennent d'Unsplash, sous la [Licence Unsplash](https://unsplash.com/license) : usage commercial permis, modification permise, attribution non obligatoire. Interdits qui ne nous concernent pas : vendre les photos telles quelles, monter un service concurrent d'Unsplash.

| Jeu | Auteur | Photos |
|-----|--------|--------|
| **1. iPhone 13 Pro bleu Sierra (intégré)** | Anthony Choren, [@tony_cm__](https://unsplash.com/@tony_cm__) | [1](https://unsplash.com/photos/uSFJvVsS6o4), [2](https://unsplash.com/photos/M9uAyfBn6mU), [3](https://unsplash.com/photos/Fa4I_GMaKok), [4](https://unsplash.com/photos/ez_5p-lmgRQ) |
| 2. iPhone 12 Pro bleu Pacifique | Nenyasha Manzvera, [@thedrinkbreak](https://unsplash.com/@thedrinkbreak) | [1](https://unsplash.com/photos/ajzpan9iCvg), [2](https://unsplash.com/photos/4sWDjeixAJU), [3](https://unsplash.com/photos/GuGFY0JkDnE), [4](https://unsplash.com/photos/-SOTxZJF9Rg) |
| 3. iPhone 15 Pro titane noir, en boîte | Rohan Krishnan, [@rohankrishnann](https://unsplash.com/@rohankrishnann) | [1](https://unsplash.com/photos/lkizfYW3ohw), [2](https://unsplash.com/photos/xEbRZctR1m0), [3](https://unsplash.com/photos/8Jyp1qyRSuE), [4](https://unsplash.com/photos/UfakYXPUMXA) |
| 4. iPhone 13 vert | Daba Sir, [@dabasir](https://unsplash.com/@dabasir) | [1](https://unsplash.com/photos/udqdHkT87fk), [2](https://unsplash.com/photos/nPfe0zngfic), [3](https://unsplash.com/photos/X-DS_mQUeTU), [4](https://unsplash.com/photos/FI9jYrTHOg8) |

Licence vérifiée le 21/12/2026 sur la page de chaque photo (« Utilisation gratuite sous la Licence Unsplash », pas Unsplash+).

**Choix : le jeu 1.** C'est celui qui ressemble le plus à une vraie annonce (un téléphone posé chez quelqu'un, table, chaise, tapis, lumière naturelle, quatre angles), son bleu reprend le cobalt et le bleu ciel du dégradé de la landing, et il reste lisible dans la fiche claire de 2ememain. Le jeu 2 fait plus studio, les jeux 3 et 4, très sombres, font des trous noirs dans la fiche.

- **Photo principale :** la première, recadrée au centre en 3:2, posée entière sur le gris de la galerie (16:10), comme sur une vraie fiche.
- **Vignettes :** les quatre photos, 84 × 58, recadrées sur le sujet.

## Textes de la maquette

Le texte suit le téléphone des photos :

- **Titre :** « iPhone 13 Pro 128 Go, comme neuf » (« iPhone 13 Pro 128 GB, zo goed als nieuw »).
- **Prix :** 209 € au lieu de 449 €. Un iPhone 13 Pro 128 Go d'occasion devrait valoir de l'ordre de 380 € fin 2026 (estimation, non vérifiée sur le marché) : 209 € est bien « 45 % sous les annonces comparables », ce que 449 € n'était plus.
- **Description :** « iPhone 13 Pro bleu Sierra, 128 Go, comme neuf, jamais réparé. Câble fourni. » puis le paiement par lien. « Encore sous garantie » disparaît (impossible pour un modèle de 2021).
- **Troisième raison :** « Photos trouvées sur une autre annonce. » (Info) : des photos aussi soignées sont souvent reprises ailleurs, c'est le cas typique d'une arnaque.
- Le résumé, le score et le vendeur ne changent pas.

## Performance

- Fichiers dans `apps/site/public/mockup/`, générés par `apps/site/scripts/mockup-photos.sh` (libvips) à partir de `1.jpg` à `4.jpg` (sources non commitées) : AVIF, repli WebP par `<picture>`, sRGB, sans aucune métadonnée.
- **Photo principale :** 480, 720, 960 et 1200 px de large, `srcset` en largeurs, `sizes` réglé sur la largeur peinte (94 % de la galerie, 578 px dès 1060 px). Chargement normal : à 1440 × 900, elle est au-dessus de la ligne de flottaison. Sous 768 px, la galerie est masquée et `sizes` vaut 1px : le navigateur prend la plus petite (6 Ko).
- **Vignettes :** 84 × 58 et 168 × 116 (`srcset` 1x et 2x), `loading="lazy"`.
- `width` et `height` sur chaque `<img>`, place réservée en CSS : aucun décalage au chargement.
- Poids réellement chargé : 37 Ko sur ordinateur en Retina (photo de 1200 px et quatre vignettes), 6 Ko sur téléphone.

## Panneau entre 768 et 1023 px

En production, à 768 px, le panneau ouvert dépassait de 38 px sous la fenêtre de la maquette (position absolue) et mordait sur la section suivante. Entre 768 et 1023 px, il passe dans le flux de la colonne de droite et la fenêtre grandit avec lui ; le prix, le mode de remise, le vendeur et le bouton de contact, qu'il recouvrait déjà, sont masqués. Sous 768 px, ses marges sont remises à zéro (il reste dans la gouttière).

## Dégradé du fond

Le calque `.sky` (fixe, plein écran) est piloté par `skyStops` (`gradient.ts`). Reproduit dans le navigateur à 1932 × 1320, 1920 × 1080, 2560 × 1440, 3840 × 2160, 1440 × 2400, 1440 × 900, 1280 × 720 et 390 × 844, en haut de page puis en défilant pas à pas. Trois causes :

- **Navy sous le hero en haut de page :** en haut de page, la rampe du coucher de soleil était calée sur la hauteur du hero (891 px sur grand écran) ; plus bas, le navy de --bg-0. Dès que la fenêtre dépasse le hero, le bas de l'écran était navy : 24 % de la hauteur à 1932 × 1320, 30 % à 2560 × 1440, 53 % à 3840 × 2160, 18 % sur téléphone. Désormais le cobalt s'arrête toujours au même endroit (il protège les textes du hero), et la rampe bleu ciel → orange descend jusqu'au bas de la fenêtre.
- **Arrêt net sur le navy en défilant :** tant que les couleurs claires du hero sont à l'écran, le bas du calque passe à --sky-below au-dessus du premier texte, pour son contraste. En sortant du hero, son fondu de 120 px se resserrait jusqu'à 0 : le violet basculait sur le navy en 20 px. Le fondu garde maintenant ses 120 px, et --sky-below est poussé sous la fenêtre (rampe `OPEN_END` 0,25 → 0,2).
- **Bande noire sous le premier texte :** --sky-below était le navy de --bg-0. C'est maintenant le violet du crépuscule (`SKY_BELOW`, la dernière couleur de la palette de fin du hero, 6:1 avec --text-2) : jamais de bande noire en bas de l'écran.

Après le hero, les couleurs sont réparties sur toute la fenêtre (--s2 en haut, --s3 au tiers, --s4 aux deux tiers, --s5 en bas) au lieu d'un quart haut en aplat.

**Limite assumée :** quand le premier texte sous le hero est déjà dans la fenêtre en haut de page (fenêtres de plus de 1 330 px de haut environ, 3840 × 2160 ou 1440 × 2400), ou juste en dessous (2560 × 1440 : 33 px), la rampe entière tient au-dessus de ce texte et fond ensuite vers le violet du crépuscule : un texte posé sur l'orange ou la pêche du coucher de soleil ne serait pas lisible (moins de 4,5:1).

**Chargement :** sans JavaScript, le hero garde son propre dégradé et les sections leur fond --bg-0 (inchangé). Avec JavaScript, `js-ready` est posé avant le premier rendu (mesuré : 109 ms contre 160 ms en local, 481 ms contre 520 ms en réseau lent simulé) : le premier écran peint montre déjà le dégradé étiré.

**Tests :** `landing-gradient.test.ts` rejoue le défilement, pas à pas, sur onze tailles de fenêtre mesurées dans le navigateur. Il vérifie qu'en haut de page la rampe va jusqu'à l'orange (en bas de l'écran quand aucun texte n'est à protéger), que le bas de l'écran n'est jamais navy, qu'aucune ligne ne change de plus de 16 niveaux sur 8 px (le fondu fait moins de 12, l'ancien arrêt net 34), et que le texte sous le premier bloc reste à 4,5:1. Ces tests échouent sur le code précédent.

## Approches écartées

- **Photos du propriétaire :** refusées par lui.
- **Recadrer la photo principale en 16:10** pour remplir la galerie : coupe le téléphone, et ne ressemble pas à une fiche réelle.
- **Chargement paresseux partout :** la photo principale est visible à 1440 × 900 ; elle doit partir tout de suite.
- **Supprimer la protection sous le premier texte :** le texte passerait sur des couleurs à moins de 4,5:1 pendant la sortie du hero.
- **Hero de la hauteur de la fenêtre** (pour que le premier texte soit toujours sous la ligne de flottaison) : laisserait un grand vide entre le bouton et la maquette sur les écrans hauts, et change la composition de la page.
- **Dépendance `sharp`** pour générer les images : lourde pour une génération ponctuelle ; un script libvips suffit.
