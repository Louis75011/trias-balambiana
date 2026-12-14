# Trias Balambiana : Ordo Semina

**[Jouer en ligne](https://trias-balambiana.vercel.app)** - miroir sur [GitHub Pages](https://louis75011.github.io/trias-balambiana/)

Un jeu de cartes à collectionner façon Triple Triad, dans une académie gréco-latine à explorer. Hommage amateur, gratuit et non officiel aux jeux de rôle de la fin des années 90.

## Principe

- 100 cartes illustrées en SVG : bestiaire (Bogomils, oiseaux Dido, larves), boss, invocations et héros.
- 14 salles reliées et 30 duellistes, du niveau I au niveau X.
- Plateau 3x3, 5 cartes chacun : le chiffre le plus fort capture la carte voisine.
- Règles Ouvert, Identique, Plus, Muraille, Élémentaire, Mort Subite, Aléatoire, avec combos.
- Règles souples : les lois de chaque salle se modifient, les adversaires gardent leurs favorites (au choix), et les règles s'apprennent auprès des duellistes.
- Mercatus : paquets, cartes à l'unité (niveaux I à IX), vente des doublons.
- Mode 2 joueurs sur le même écran, avec un écran de passation quand les mains sont cachées.
- Abandonner un duel solo coûte le tribut convenu, comme une défaite.

## Comment jouer

1. Dans l'Académie, approchez un duelliste (ou touchez-le) et choisissez « Défier au Trias ».
2. En duel, choisissez une carte de votre main, puis une case libre du plateau 3x3.
3. Chaque carte a un chiffre par côté (A vaut 10). Un chiffre plus fort que celui qu'il touche prend la carte adverse, au moment de la pose.
4. Quand les neuf cases sont pleines, le plus de cartes à sa couleur l'emporte, carte restée en main comprise. Une défaite peut coûter une carte.

À la première exploration, au premier duel et au premier duel à deux, quelques bulles montrent ces gestes sur l'écran, avec les commandes de l'appareil utilisé. Le jeu est figé pendant ce temps. Elles se passent d'un bouton. « Comment jouer » sur l'écran titre présente le jeu et les fait revenir à la partie suivante ; « Comment jouer » dans le menu pause les rejoue pour l'écran en cours.

## Commandes

| Action | Clavier / souris | Manette | Tactile |
|---|---|---|---|
| Marcher | ZQSD, flèches, clic | stick, croix | pad virtuel, toucher |
| Parler, interagir | E, Espace, Entrée | A | bouton Interagir |
| Mes cartes | C ou I | Y | bouton Mes Cartes |
| Règles | R | X | bandeau |
| Adversaires | bandeau | LB | bandeau |
| Carte des salles | bandeau | RB | bandeau |
| Réglages du jeu (format, pad tactile, délai de l'IA) | bandeau | Select | bandeau |
| Choisir une carte en duel | 1 à 5, clic | croix puis A | toucher |
| Fermer, retour | Échap | B | bouton Fermer |
| Pause | Échap, bouton Pause | Start | bouton Pause |
| Plein écran | F | menu pause | bouton |

Les manettes branchées sont toutes lues : à deux, chacun peut prendre la sienne, pour les menus comme pour le duel. Au lancement, deux signatures (FloMilio, puis Waitoz) passent d'une touche, d'un clic ou d'un bouton de manette ; `?nointro` dans l'adresse les supprime, et le menu Pause permet de les couper (« Écrans d'ouverture »).

## Menu pause

Reprendre, comment jouer, volume des bruitages, difficulté, plein écran, records, sauvegarde, commandes, retour au titre, salle de jeux. Le jeu est figé tant qu'il est ouvert. Le jeu n'a pas de musique.

La difficulté règle l'IA des duels : en Facile elle choisit parfois un coup moins bon ; en Normal elle joue comme avant ; en Difficile elle anticipe votre meilleure riposte (elle tient compte de votre main, même cachée).

Dans la boutique et à la préparation de la main, Échap revient en arrière : le menu s'ouvre par le bouton Pause ou par Start.

La partie est sauvegardée dans le navigateur (localStorage). Le jeu s'installe comme application (PWA) et fonctionne hors ligne après une première visite.

## Records

Duels gagnés, nuls et perdus, meilleure série de victoires par difficulté, victoires parfaites (les neuf cases à votre couleur), plus fort duelliste battu, duellistes battus, cartes réunies.

- Seuls les duels solo terminés comptent. Un abandon n'est pas compté, mais il interrompt la série.
- Si la difficulté change en cours de duel, la victoire compte pour la plus facile utilisée.
- Les records restent après une nouvelle partie ou l'effacement de la sauvegarde.
- Une sauvegarde antérieure à la 1.2.0 apporte ses duellistes battus et ses cartes ; les duels et les séries comptent à partir de la 1.2.0.

## Changer d'appareil

Menu pause, « Sauvegarde » : copier un code (ou télécharger un fichier), puis le coller sur l'autre appareil. Le code emporte la partie, les réglages et les records.

## Écrans

Sur les écrans paysage peu hauts (Steam Deck 1280x800, 1280x720), l'exploration, la préparation de la main et le duel s'ajustent à la hauteur, sans défilement de la page.

## Lancer en local

```
python3 -m http.server 8080
```

Puis ouvrir http://localhost:8080.

## Structure

```
index.html            écrans, données d'origine, règles, album
css/tailwind.css      styles compilés
js/donnees.js         cartes, salles et adversaires ajoutés, paquets, parcours
js/illustrations.js   dessins des héros et du bestiaire
js/sprites.js         personnages vus dans les salles
js/monde.js           exploration et dialogues
js/duel.js            préparation, moteur de duel, IA, tribut
js/boutique.js        Mercatus
js/intro.js           signatures d'ouverture (FloMilio, Waitoz)
js/socle.js           menu pause commun à la salle de jeux
js/guide.js           bulles d'aide à l'écran
js/commandes.js       clavier, manette, tactile, démarrage
sw.js, manifest.webmanifest, icons/
outils/               recompilation du CSS, contrôle des écrans d'ouverture, des deux manettes et du bouton Pause (`node outils/controle_salle.mjs`)
```

## Mettre à jour

Vercel et GitHub Pages servent la branche `main` : un `git push` les redéploie tous les deux. Si de nouvelles classes Tailwind apparaissent, lancer d'abord `sh outils/construire-css.sh`. À chaque version, incrémenter `VERSION` dans `js/commandes.js` et `sw.js`.

## Crédits et licence

Code sous licence MIT, Louis Rouanet ([arx-systema.fr](https://arx-systema.fr)).

Projet non commercial, sans lien avec Square Enix. Les noms qui évoquent *Final Fantasy VIII* appartiennent à leurs détenteurs et ne sont pas couverts par la licence MIT. Les illustrations sont dessinées pour ce projet.
