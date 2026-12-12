<p align="center">
  <img src="assets/logo.png" alt="Logo Petit Journal" width="220">
</p>

# Petit Journal — Bot Messenger

Bot Flask connecté à MongoDB et à l'API Facebook Messenger pour envoyer des extraits aléatoires du *Petit Journal*.

## Prérequis

- Python 3.11+
- Une base MongoDB (`pj_db.pj`)
- Une application Meta avec Messenger configuré

## Variables d'environnement

- `VERIFY_TOKEN` : jeton de vérification du webhook Meta
- `PAGE_ACCESS_TOKEN` : jeton d'accès de la Page Facebook
- `MONGO_URI` : URI de connexion MongoDB
- `PORT` : port HTTP d'écoute (défaut : `5000`)

## Installation et lancement local

```bash
pip install -r requirements.txt
python app.py
```

En production :

```bash
gunicorn app:app
```

## Tests

```bash
pytest
```

## Remarque sur Facebook Messenger

En mode **Développement**, seuls les administrateurs, développeurs et testeurs de l'application Meta reçoivent les réponses. Pour répondre à tous les utilisateurs publics, l'application doit passer en mode **Live** avec l'autorisation `pages_messaging` approuvée (App Review).
