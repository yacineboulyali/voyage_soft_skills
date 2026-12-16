# Le Voyage des Compétences · رحلة الكفاءات

**Un jeu de rôle pédagogique à travers six villes du Maroc.** Dans la peau d’Ishaq, un stagiaire, le joueur apprend à écouter, décider sous pression et travailler en équipe. Chaque étape commence par une situation professionnelle et se termine par des exercices.

<p align="center">
  <img src="docs/images/rabat.png" width="29%" alt="La docteure Amina accueille Ishaq à Rabat">
  <img src="docs/images/dialogue-ar.png" width="29%" alt="Dialogue en arabe avec un visiteur à l’accueil">
  <img src="docs/images/dakhla.png" width="29%" alt="Concertation autour de la lagune de Dakhla">
</p>

**[Parcourir les 30 missions](docs/MISSIONS.md)** · [Lancer le jeu](#lancer-le-jeu) · [Jouer hors ligne](#jouer-hors-ligne)

## Une mission en pratique

À Rabat, un visiteur attend depuis une heure. Le téléphone sonne et la file s’allonge. Comment comprendre sa demande, vérifier son orientation et garder le fil de son travail ?

<p align="center">
  <img src="public/situation/amina.gif" width="26%" alt="La docteure Amina présente la mission">
  <img src="public/situation/visitor.gif" width="26%" alt="Le visiteur exprime son mécontentement">
  <img src="public/situation/thanks.gif" width="26%" alt="Le visiteur remercie Ishaq">
</p>

1. **Observer.** Écouter la consigne et repérer les contraintes.
2. **Décider.** Choisir une réponse à chacune des trois étapes. Les réactions des personnages dépendent des choix.
3. **Faire le bilan.** Revoir les décisions, identifier une autre stratégie et rejouer la scène si nécessaire.
4. **S’entraîner.** Passer aux exercices de la mission. Le bilan sur trois points reste distinct du score des exercices.

Les GIF illustrent les poses des personnages. Pendant le jeu, les portraits sont animés avec Canvas et l’amplitude des voix enregistrées.

## Le parcours

| Étape | Situation à découvrir | Objectif |
|---|---|---|
| [Rabat](docs/MISSIONS.md#rabat) | Une file d’attente sous tension | Écouter et organiser son travail |
| [Chefchaouen](docs/MISSIONS.md#chefchaouen) | Un groupe surpris par le brouillard | Coordonner une équipe |
| [Fès](docs/MISSIONS.md#fès) | Des pages de calligraphie qui ne s’accordent pas | Analyser les causes d’un écart |
| [Marrakech](docs/MISSIONS.md#marrakech) | Une commande importante à prix réduit | Évaluer les compromis |
| [Laâyoune](docs/MISSIONS.md#laâyoune) | Un vote qui exclut certaines artisanes | Concevoir une solution accessible |
| [Dakhla](docs/MISSIONS.md#dakhla) | Plusieurs visions de la lagune en 2040 | Concilier des intérêts divergents |

## Lancer le jeu

Utiliser **Node.js 24** et npm depuis la racine du dépôt. La version locale utilise SQLite et fonctionne sans compte. Pour ce mode, laisser les variables Supabase non configurées.

~~~sh
npm ci --legacy-peer-deps
npm run dev:local
~~~

Ouvrir [la version de développement](http://127.0.0.1:3012/). Après le choix du plein écran et l’introduction, la carte apparaît directement. Sélectionner une ville, ouvrir **Missions disponibles** et choisir une mission. Le jeu est conçu pour un écran vertical.

## Jouer hors ligne

~~~sh
npm run build:local
npm run preview:local
~~~

Ouvrir [la version installable](http://127.0.0.1:3013/) et attendre la fin du premier chargement. Les ressources locales occupent environ 190 Mo. Le cache dépend du navigateur et de cette adresse. Sous Windows, après installation des dépendances, [Lancer-Voyage-Fluide.cmd](Lancer-Voyage-Fluide.cmd) prépare la version locale si nécessaire et la démarre.

Pour une révision rapide sans serveur, télécharger puis ouvrir [Voyage.html](offline/Voyage.html). Cette édition autonome propose les questions et un suivi local simplifié. Les scènes animées se trouvent dans la version React.

## Contenu et limites

- **30 missions et 303 exercices** issus des exports du projet. Les 30 situations interactives ont été ajoutées pour contextualiser les exercices.
- **Français et arabe** pour les situations. Sur les 303 questions françaises, 142 disposent du texte arabe dans les exports. Les autres conservent le français.
- **94 enregistrements locaux** pour les dialogues des situations. Certaines répliques sont communes à plusieurs missions.
- Le mode invité ne synchronise pas de compte, de classement ou de progression sur un serveur. Le contenu pédagogique reste à valider avec les formateurs.

## Repères techniques

| Fichier | Rôle |
|---|---|
| [Base SQLite](offline/voyage.sqlite) | Données lues par Vite lors du démarrage et de la compilation |
| [Questions consolidées](offline/questions_clean.json) | Export des questions, rattachées aux missions par identifiant |
| [Script de consolidation](offline/build.cjs) | Rapprochement des exports historiques et bilingues. Le script refuse de remplacer les sorties existantes |
| [Scène de Rabat](src/views/SituationIntro.tsx) · [Autres scènes](src/views/FieldScene.tsx) | Dialogues, choix, réactions et bilan |
| [Contextes](src/briefs.json) · [Décisions](src/decisions.json) | Contenu bilingue des 29 autres situations, dans le même ordre |
| [Portraits](src/views/Portrait.tsx) · [Médias](public/situation/) | Dessins, fonds, mouvements et voix |

Après un changement de voix, exécuter `node scenario-tools/levels.cjs` puis reconstruire la version locale. Vérifier les types avec `npm run lint`.
