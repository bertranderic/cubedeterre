# 🌍 Cube de terre

<p align="center">
  <img src="assets/images/baniere.png" alt="Bannière Cube de terre" width="100%">
</p>

<p align="center">
  <strong>Une bibliothèque arcade web pour jouer, apprendre et explorer directement depuis le navigateur.</strong>
</p>

<p align="center">
  <a href="https://bertranderic.github.io/cubedeterre/">🎮 Ouvrir le site</a>
  ·
  <a href="#-catalogue-des-expériences">Catalogue</a>
  ·
  <a href="#-lancer-le-projet-localement">Installation</a>
</p>

<p align="center">
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black">
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-222222?logo=github&logoColor=white">
</p>

---

## ✨ À propos

**Cube de terre** est un site web indépendant qui rassemble des petits jeux, des outils pratiques et des expériences interactives. Chaque expérience est conçue pour fonctionner sans téléchargement ni inscription.

Le projet est volontairement simple : une interface en HTML, du style en CSS et de la logique en JavaScript. Plusieurs mini-projets utilisent aussi des ressources locales, des fichiers JSON, des sons, des images ou des moteurs JavaScript.

### Ce que vous trouverez

- 🎮 Des jeux d’arcade, de réflexion et de mémoire
- 🧮 Des outils du quotidien
- 🔭 Des expériences culturelles et scientifiques
- 🎨 Des galeries et créations interactives
- 📱 Une interface responsive, utilisable sur ordinateur comme sur mobile
- 🚀 Aucun processus de compilation pour la majorité des pages

---

## 🎮 Catalogue des expériences

La page d’accueil présente **28 expériences** accessibles en un clic.

### Jeux d’arcade et de réflexion

| Expérience | Description |
| --- | --- |
| [Pong](games/pong/) | Jeu de Pong rétro |
| [Tape les mouches](games/tape-mouches/) | Attrapez les mouches avant la fin du temps |
| [Bonhomme pendu](games/bonhomme-pendu/) | Devinez des noms d’animaux en français |
| [Jeu des paires](games/jeu-des-paires/) | Jeu de mémoire sur le thème spatial |
| [Course voiture](games/course-voiture/) | Course automobile en 2D |
| [Snake](games/snake/) | Le classique du serpent avec scores |
| [Échecs](games/chess/) | Affrontez Stockfish |
| [Jeu de dames](games/ckeckers/) | Partie de dames contre l’ordinateur |
| [Missile infernal](games/missile/) | Défendez-vous contre une attaque d’aliens |
| [Bibi](games/bibi/) | Aidez Bibi à attraper les étoiles |
| [Course de tortues](games/tortues/) | Course électrique entre tortues |
| [Casse-brique](games/casse-brique/) | Cassez les briques avec la raquette |
| [Casse-brique infini](games/casse-brique_infini/) | Version infinie du casse-brique |
| [Roche, papier, ciseau](games/roche_papier_ciseau/) | Affrontez l’ordinateur |
| [Yum 5 dés](games/yum/) | Jeu de dés inspiré du Yam |

### Outils pratiques

| Expérience | Description |
| --- | --- |
| [Calculatrice](games/calculatrice/) | Calculatrice basique |
| [Calcul IMC](games/imc/) | Calculateur d’indice de masse corporelle |
| [Minuterie](games/minuterie/) | Chronomètre, minuterie et horloge |

### Culture, science et création

| Expérience | Description |
| --- | --- |
| [Quiz art](games/quiz/) | Quiz sur l’art |
| [Recherche Wikipédia](games/wikipedia/) | Recherche dans Wikipédia |
| [Carré magique](games/carre_magique/) | Complétez un carré magique |
| [Cookies](games/cookie/) | Jeu de création de cookies |
| [Collection de pierres](games/pierres/) | Découvrez différentes roches et pierres |
| [Mini planétarium](games/planetarium/) | Exploration du ciel étoilé |
| [Microscopie](games/microscopie/) | Galerie de vues microscopiques |
| [Galerie personnel](games/peinture/) | Galerie artistique en diaporama |
| [Poésie : Les yeux bleus](games/poeme/) | Recueil de poèmes |
| [Voyance le fun](games/robot/) | Oracle amusant inspiré des robots |

---

## 🖥️ Tableau de bord

Le dossier [`ecran_accueil/`](ecran_accueil/) contient un tableau de bord indépendant avec :

- une horloge et des salutations selon l’heure ;
- une recherche Google ;
- des raccourcis vers des sites favoris ;
- la météo de Saint-Jean-de-Matha ;
- des articles du Journal de Montréal.

La météo et les articles utilisent des services externes. Une connexion Internet est donc nécessaire pour afficher leurs données.

---

## 🛠️ Technologies

- **HTML5** pour la structure
- **CSS3** pour la mise en page, les animations et le responsive
- **JavaScript moderne** pour l’interactivité
- **Canvas** pour certains jeux
- **Web Workers** pour le moteur d’échecs Stockfish
- **Web APIs** pour les appels à Wikipédia, Open-Meteo et les flux d’actualités
- **npm** pour la dépendance du jeu de dames

---

## 🚀 Lancer le projet localement

### 1. Cloner le dépôt

```bash
git clone https://github.com/bertranderic/cubedeterre.git
cd cubedeterre
```

### 2. Installer la dépendance du jeu de dames

Le jeu de dames utilise `rapid-draughts`. Cette étape est nécessaire uniquement pour cette expérience.

```bash
npm install --prefix games/ckeckers
```

### 3. Démarrer un serveur local

Un serveur HTTP est recommandé afin que les modules JavaScript, les fichiers JSON et les appels réseau fonctionnent correctement.

```bash
python -m http.server 8000
```

Puis ouvrez :

```text
http://localhost:8000
```

> Vous pouvez aussi utiliser une extension de serveur local dans votre éditeur ou tout autre serveur HTTP statique.

---

## 📁 Structure du dépôt

```text
cubedeterre/
├── index.html                 # Page d’accueil et catalogue
├── style.css                  # Style de la page d’accueil
├── assets/
│   ├── images/                # Bannière et ressources communes
│   └── sons/                  # Sons utilisés par les jeux
├── games/
│   ├── pong/
│   ├── chess/
│   ├── ckeckers/
│   └── ...                    # Chaque expérience possède ses fichiers
├── ecran_accueil/
│   ├── index.html             # Tableau de bord indépendant
│   ├── style.css
│   └── script.js
└── README.md
```

Chaque dossier dans `games/` est conçu comme une mini-page autonome, avec ses propres fichiers HTML, CSS, JavaScript et ressources.

---

## 🌐 Déploiement avec GitHub Pages

Le dépôt peut être publié directement avec **GitHub Pages** :

1. Ouvrez **Settings → Pages** sur GitHub.
2. Dans **Build and deployment**, choisissez **Deploy from a branch**.
3. Sélectionnez la branche principale (`main`) et le dossier `/ (root)`.
4. Enregistrez.

La page d’accueil sera ensuite disponible à l’adresse :

```text
https://bertranderic.github.io/cubedeterre/
```

---

## 🤝 Contribuer

Les contributions sont les bienvenues !

1. Forkez le dépôt.
2. Créez une branche dédiée :

   ```bash
   git checkout -b amelioration-ma-fonction
   ```

3. Faites vos modifications.
4. Testez les pages dans un navigateur avec un serveur local.
5. Ouvrez une Pull Request avec une description claire.

Pour ajouter une nouvelle expérience, créez un dossier dans `games/`, puis ajoutez son lien dans la grille de [`index.html`](index.html).

---

## 👤 Auteur

Créé par **Eric Bertrand**.

- 📧 [Me contacter](mailto:beric3069@gmail.com)
- 💻 [Profil GitHub](https://github.com/bertranderic)

---

<p align="center">
  <strong>Merci de visiter Cube de terre ! 🌎</strong>
</p>
