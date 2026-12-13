<p align="center">
  <img src="assets/logo.png" alt="Logo Diary Kelin'i masimbavy Faustine" width="220">
</p>

# Diary Kelin'i masimbavy Faustine

**Version `v1.0.0`** · [Application Web](https://hzlmaminirinarh.github.io/pj/) · [Charte (BRANDING.md)](BRANDING.md)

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

- `docs/` : application Web GitHub Pages (`index.html`, `apropos.html`, `devotions.html`, `styles.css`, `app.js`, `sw.js`, `manifest.webmanifest`, `assets/`, `data/`).
- `assets/logo.png` : logo principal du dépôt.
- `app.py` & `tests/` : bot Flask Messenger et tests (`pytest`).
- `BRANDING.md` : charte éditoriale et visuelle.
- `LICENSE` & `NOTICE` : licence Apache-2.0 du code et exclusion des contenus tiers.

Architecture envisagée :

```text
App Vue
  ├─ Formulaire de contribution
  ├─ Espace de suivi du contributeur
  └─ Tableau de modération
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

Toutes les personnes souhaitant contribuer à l'élargissement des traductions vers d'autres langues vernaculaires sont sollicitées pour soumettre leurs suggestions via le formulaire GitHub (un [compte GitHub gratuit](https://github.com/signup) est requis pour ouvrir une Issue) ou directement par e-mail à [HZLMaminirinaRH](mailto:hzlmaminirinarh@duck.com). Il en va de même pour la mise à jour des traductions et l'amélioration de l'expérience utilisateur.

Un flux de validation simple pourrait être :

- **Soumission** — L’utilisateur choisit l’extrait concerné, la langue et le type de proposition (correction, traduction, note). Il fournit sa version et une justification facultative. Pour une nouvelle traduction, lui demander de confirmer qu’il peut la soumettre et que vous avez le droit de l’utiliser selon les conditions affichées (séparer les conditions de soumission des droits accordés sur la contribution ; la case à cocher ne doit pas laisser croire que le contributeur peut autoriser l’usage d’un texte tiers dont il ne détient pas les droits ; une proposition n’est pas publiée automatiquement et peut être corrigée, refusée ou retirée avant approbation).
- **Mise en attente** — Enregistrer la proposition comme brouillon non public, avec la version de référence et la date. Limiter les soumissions répétées et permettre de signaler une erreur ou un contenu inapproprié.
- **Examen humain** — Un ou plusieurs réviseurs comparent la proposition à une source identifiable, vérifient le sens, la langue, l’orthographe et les droits. Pour une nouvelle langue, faire relire par une personne compétente dans cette langue ; éviter de traiter une traduction automatique comme approuvée.
- **Décision traçable** — Attribuer un statut explicite : en attente, à réviser, acceptée ou refusée. Garder la raison de la décision et l’identité ou le rôle du réviseur selon vos règles de contribution.
- **Publication versionnée** — Lorsqu’elle est acceptée, la publier comme une nouvelle version immuable de l’extrait, avec langue, référence, date de validation, réviseur et historique. Ne pas remplacer silencieusement l’ancienne version.
- **Partage stable** — Faire pointer les liens partagés vers un identifiant de version précis, ou indiquer clairement qu’un lien mène toujours à la version la plus récente. Dans l’idéal, proposer les deux options.
- **Côté données** — Garder au minimum deux ensembles distincts : `suggestions` pour les propositions et `approved_versions` pour le contenu publié. Seul un rôle de réviseur peut transférer une proposition acceptée vers les versions publiées. Un historique des changements et une possibilité de revenir à une version antérieure faciliteront les corrections.
- **Attribution des sources** — Afficher clairement la source de chaque extrait et distinguer citation originale, traduction publiée et traduction contributive. Les traductions et éditions peuvent avoir leurs propres droits : obtenir une contribution ne signifie pas automatiquement qu'on a le droit de la publier ou de la redistribuer. Faire préciser les conditions de réutilisation avant soumission et demander un avis juridique si l’application doit diffuser largement le contenu.
- Les désagréments rencontrés sont aussi priés d'être adressés à [l'auteur de cet outil de diffusion (HZLMaminirinaRH)](mailto:hzlmaminirinarh@duck.com).

## Licence

Le code de ce projet est distribué sous licence Apache-2.0.
Voir les fichiers `LICENSE` et `NOTICE` pour le texte intégral. Elle ne couvre pas automatiquement les extraits, traductions, images ou autres contenus tiers.

Copyright 2026 [HZLMaminirinaRH](mailto:hzlmaminirinarh@duck.com).
