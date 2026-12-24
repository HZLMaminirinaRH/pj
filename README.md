<p align="center">
  <img src="assets/logo.png" alt="Logo Diary Kelin'i masimbavy Faustine" width="220">
</p>

# Diary Kelin'i masimbavy Faustine

**Version `v1.2.0`** · [[https://zenodo.org/badge/DOI/10.5281/zenodo.25593021.svg]](https://doi.org/10.5281/zenodo.25593021) · [Application Web](https://hzlmaminirinarh.github.io/pj/) · [Charte (BRANDING.md)](BRANDING.md) · [ORCID: 0009-0009-2048-2688](https://orcid.org/0009-0009-2048-2688)

Mini application Web pour découvrir et partager des extraits du *Petit Journal* de sainte Faustine (Helena Kowalska).

## Objectif

Présenter des extraits accompagnés de leur référence, afin d’aider les visiteurs à découvrir le message de miséricorde et de confiance du *Petit Journal*.

## Fonctionnalités

- Affichage d’un extrait et de sa référence.
- Navigation vers l’extrait précédent ou suivant, ou sélection aléatoire.
- Copie ou partage d’un lien vers un extrait.
- Recherche ou filtrage par thème, si disponible.
- Affichage adapté aux téléphones et aux ordinateurs.
- **Hors ligne & PWA** : Hors ligne, les photos déjà vues s'afficheront normalement, et les textes resteront accessibles à 100 %. *(Sur Chrome Android, tu peux aussi faire `⋮ → Ajouter à l'écran d'accueil` pour l'utiliser comme une application installée.)*
- **Dévotions & Recherche éditoriale** : page dédiée aux formes de dévotion (`docs/devotions.html`, rappel 15h00 heure locale / `.ics`) et recherche par 12 catégories éditoriales non officielles.

- **Favoris & Accessibilité** : marquage d’extraits favoris (`☆` / `★`) enregistrés localement hors ligne pour y revenir à tout moment, plus zoom tactile à deux doigts et boutons `A−` / `A+`.

- **Salon de lecture temps réel** : échanges collectifs avec pseudonyme temporaire aléatoire (`docs/salon.html`), compteur en ligne, purge automatique à 24 h et modération via Cloudflare Worker (`worker/`).

## Sources et références

- Chaque extrait indique sa langue (en français, en malagasy, en polonais, en anglais) et sa référence dans le *Petit Journal* (par exemple, le numéro de paragraphe).
- Les citations doivent être vérifiées dans une édition identifiable ; les traductions peuvent différer.

## Droits d’auteur

Le fait qu’un texte ancien soit dans le domaine public ne signifie pas nécessairement que toute traduction ou édition récente peut être reproduite librement. Vérifier les droits de l’édition et de la traduction utilisées et obtenir les autorisations nécessaires avant de publier ou redistribuer les textes. La Congrégation des Sœurs de Notre-Dame de la Miséricorde indique que la reproduction et la diffusion du *Petit Journal*, notamment sur des sites Web, nécessitent son autorisation écrite.

## Installation

1. Cloner le dépôt : `git clone https://github.com/HZLMaminirinaRH/pj.git && cd pj`
2. Lancer l’application Web : `python -m http.server 3000 --directory docs`
3. Ouvrir `http://localhost:3000` dans un navigateur.
4. *(Optionnel — Bot Messenger)* : `pip install -r requirements.txt && python app.py`

## Technologies

Démarche recommandée :

- Faire fonctionner l’application en ligne sur `localhost:3000`.
- Ajouter un service worker — dans un projet Vue/Vite, un plugin PWA peut simplifier sa création et son enregistrement.
- Mettre en cache les ressources essentielles : page d’accueil, fichiers JavaScript et CSS, icônes, polices et contenu nécessaire (fichiers `json` et `jsonl`). Pour les extraits, un fichier local de données peut être mis en cache avec l’application.
- Prévoir un état hors ligne clair, par exemple un indicateur « hors ligne » et un message si une fonction dépend d’un serveur.
- Tester correctement : ouvrir l’application une première fois avec Internet pour que les fichiers soient récupérés, puis couper la connexion et recharger. Vérifier la mise en jour du cache lors du déploiement d’une nouvelle version (le service worker ne contrôle généralement pas la toute première visite avant son installation).
- Pour la mise en ligne, déployer sur un hébergement HTTPS (`localhost` sert surtout au développement et aux tests ; le service worker exige HTTPS en production).

## Structure du projet

- `docs/` : application Web GitHub Pages (`index.html`, `apropos.html`, `devotions.html`, `salon.html`, `styles.css`, `app.js`, `ui.js`, `salon.js`, `sw.js`, `manifest.webmanifest`, `assets/`, `data/`).
- `worker/` : serveur temps réel Cloudflare Worker + Durable Object SQLite pour le salon (`wrangler.toml`, `src/index.js`).
- `assets/logo.png` : logo principal du dépôt.
- `app.py` & `tests/` : bot Flask Messenger et tests (`pytest`).
- `BRANDING.md` : charte éditoriale et visuelle.
- `LICENSE` & `NOTICE` : licence Apache-2.0 du code et exclusion des contenus tiers.

Évolution du flux de contribution (Git reste la source de vérité publiée) :

- **Niveau 1 (actuel)** : soumissions via GitHub Issues ou e-mail ([CONTRIBUTING.md](CONTRIBUTING.md)), validation humaine et publication directe dans Git (`docs/data/`).
- **Niveau 2 (actif)** : [formulaire web accessible sans compte GitHub](https://hzlmaminirinarh.github.io/pj/contribuer.html) (`docs/contribuer.html`) relié au Cloudflare Worker (`POST /contribute`, anti-spam par hash SHA-256 + honeypot), qui ouvre automatiquement une Issue GitHub pour relecture humaine :

```text
PWA (docs/contribuer.html)
  └─ Formulaire sans compte GitHub
          │  POST /contribute
          ▼
Cloudflare Worker (worker/src/index.js)
  ├─ Validation, honeypot & rate-limit (5/h)
  └─ Ouverture d'une Issue GitHub (GitHub App)
          │
          ▼
API serveur
  ├─ Authentification et rôles
  ├─ Validation des soumissions
  ├─ Règles de transition des statuts
  └─ Publication d’une version approuvée
          │
          ▼
Base de données
  ├─ suggestions
  ├─ approved_versions
  └─ review_events
```

## Contributions

Les consignes pour proposer une correction, une traduction ou une amélioration sont détaillées dans [CONTRIBUTING.md](CONTRIBUTING.md).

## CGU & Données du salon

Les règles de conduite, la politique de conservation (24 h) et la modération du salon collectif sont détaillées dans [CGU.md](CGU.md).

## Licence

Le code de ce projet est distribué sous licence Apache-2.0.
Voir les fichiers `LICENSE` et `NOTICE` pour le texte intégral. Elle ne couvre pas automatiquement les extraits, traductions, images ou autres contenus tiers.

Copyright 2026 [HZLMaminirinaRH](mailto:hzlmaminirinarh@duck.com).
