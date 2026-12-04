# Déploiement MaxSolving

Le site est statique : chaque page est un fichier HTML autonome dans un
répertoire (`/services/index.html`, `/blog/mon-article/index.html`, etc.).
Le VPS sert directement le dépôt Git via un volume Docker :

```
/opt/sites/maxsolving/maxsolving  →  /usr/share/nginx/html
```

## 1. Déploiement automatique

### Option A — le VPS tire les mises à jour (actif)

Un minuteur systemd (`maxsolving-deploy.timer`) exécute toutes les deux minutes
le script `deploy/deploy.sh`. Le script fait un `git fetch` sur le dépôt GitHub
public, compare le commit local à `origin/main` et ne fait rien si le site est
déjà à jour. Sinon il applique `git reset --hard`, installe la configuration
Nginx / Docker Compose puis recharge le conteneur.

C’est cette méthode qui est configurée sur le serveur : aucun secret GitHub
n’est nécessaire, et un simple `git push` sur `main` suffit à mettre le site en
ligne.

Installation du minuteur sur le VPS :

```bash
sudo install -m 644 deploy/maxsolving-deploy.service /etc/systemd/system/
sudo install -m 644 deploy/maxsolving-deploy.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now maxsolving-deploy.timer
```

Vérifier : `systemctl list-timers maxsolving-deploy.timer` et
`journalctl -u maxsolving-deploy.service -n 50`.

### Option B — GitHub Actions pousse vers le VPS

Le fichier `deploy/github-actions-deploy.yml` est prêt à être copié en
`.github/workflows/deploy.yml`. Il ne peut être poussé qu’avec un jeton GitHub
disposant du scope **workflow** (ou via l’interface web GitHub).

Le workflow se déclenche à chaque push sur `main` (ou manuellement depuis
l’onglet **Actions**). Il effectue :

1. la génération des pages avec `node tools/build-pages.mjs` ;
2. la vérification que les pages générées sont bien commitées ;
3. la connexion SSH au VPS ;
4. `git fetch` + `git reset --hard origin/main` dans le dépôt du serveur ;
5. l’installation de la configuration Nginx et de Docker Compose ;
6. le rechargement de Nginx après `nginx -t`.

### Secrets GitHub à créer

Dans **Settings → Secrets and variables → Actions → New repository secret** :

| Nom | Valeur |
| --- | --- |
| `VPS_HOST` | IP ou nom d’hôte du VPS |
| `VPS_USER` | `ubuntu` |
| `VPS_SSH_KEY` | clé privée SSH dédiée au déploiement (contenu complet) |
| `VPS_PORT` | port SSH, facultatif (22 par défaut) |

La clé publique correspondante doit être ajoutée dans
`/home/ubuntu/.ssh/authorized_keys` sur le VPS.

### Première mise en place du serveur

Le dépôt doit exister dans `/opt/sites/maxsolving/maxsolving` et pointer vers
`https://github.com/AmineNouriWebDev/maxsolving.git`. L’utilisateur `ubuntu`
doit pouvoir utiliser Docker et `sudo` sans mot de passe (configuration actuelle
du VPS).

Le script `deploy/deploy.sh` peut aussi être lancé manuellement sur le VPS :

```bash
bash /opt/sites/maxsolving/maxsolving/deploy/deploy.sh
```

## 2. Générer les pages en local

```bash
node tools/build-pages.mjs
```

Cela régénère les pages internes et `sitemap.xml`. L’accueil (`index.html`)
reste édité manuellement.

## 3. Vérifier localement

```bash
python3 -m http.server 8099
# puis http://127.0.0.1:8099/
```

Vérifications utiles :

- `https://maxsolving.com/sw.js` et `/site.webmanifest` ;
- installation PWA depuis Chrome (icône dans la barre d’adresse) ;
- formulaire de contact → `https://n8n.deposark.com/webhook/contact-maxsolving` ;
- formulaire de devis → `https://n8n.deposark.com/webhook/devis-maxsolving` ;
- événements GA4 : `contact_submit`, `devis_submit`, `pwa_install`, etc.

## 4. Nginx

Deux configurations sont fournies :

- `deploy/nginx-container.conf` : configuration réellement utilisée par le
  conteneur `maxsolving-site` derrière Traefik (HTTP interne, TLS géré par
  Traefik) ;
- `deploy/nginx-maxsolving.conf` : variante pour une installation Nginx
  classique avec certificats Let’s Encrypt.

La configuration conteneur :

- sert les URLs propres via `try_files $uri $uri/` ;
- bloque `.git`, `.env`, `.github`, `/tools/`, `/deploy/`, les fichiers de
  configuration et `configurationVPS*` ;
- gère les pages d’erreur 403, 404 et 500 ;
- applique compression, cache et en-têtes de sécurité ;
- force la revalidation de `sw.js` pour publier les mises à jour PWA.

## 5. Après mise en ligne

1. Vérifier `https://maxsolving.com/sitemap.xml` et `robots.txt`.
2. Déclarer le sitemap dans Google Search Console.
3. Tester les deux formulaires depuis le vrai domaine.
4. Vérifier la réception des emails de contact et de devis.
5. Contrôler les pages avec Lighthouse (mobile et desktop).
6. Vérifier que `https://maxsolving.com/.git/config` renvoie bien 403/404.

## 6. Sécurité

`configurationVPS-1.2.txt` contient des identifiants serveur en clair. Il est :

- ignoré par Git (`.gitignore`) ;
- bloqué côté Nginx même s’il était déployé par erreur ;
- à ne jamais copier dans un dépôt, un ticket ou une capture d’écran.
