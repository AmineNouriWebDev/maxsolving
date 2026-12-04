#!/usr/bin/env bash
# =============================================================================
# MaxSolving — déploiement depuis GitHub vers le VPS
#
# Ce script est exécuté par GitHub Actions après un push sur main.
# Il peut aussi être lancé manuellement sur le VPS :
#   bash /opt/sites/maxsolving/maxsolving/deploy/deploy.sh
# =============================================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/sites/maxsolving/maxsolving}"
COMPOSE_DIR="${COMPOSE_DIR:-/opt/docker/sites/maxsolving}"
BRANCH="${BRANCH:-main}"

if [ "$(id -u)" -eq 0 ]; then
  SUDO=""
else
  SUDO="sudo"
fi

echo "→ Mise à jour du dépôt dans ${APP_DIR}"
cd "$APP_DIR"
git fetch --prune origin "$BRANCH"

LOCAL_REV="$(git rev-parse HEAD)"
REMOTE_REV="$(git rev-parse "origin/$BRANCH")"
CONFIG_READY=1
[ -f "$COMPOSE_DIR/nginx.conf" ] || CONFIG_READY=0
[ -f "$COMPOSE_DIR/docker-compose.yml" ] || CONFIG_READY=0

if [ "$LOCAL_REV" = "$REMOTE_REV" ] && [ "$CONFIG_READY" = "1" ]; then
  echo "✓ Déjà à jour ($(git rev-parse --short HEAD))"
  exit 0
fi

git reset --hard "origin/$BRANCH"

echo "→ Installation de la configuration Nginx et Docker Compose"
${SUDO} install -d -m 755 "$COMPOSE_DIR"
${SUDO} install -m 644 deploy/nginx-container.conf "$COMPOSE_DIR/nginx.conf"
${SUDO} install -m 644 deploy/docker-compose.yml "$COMPOSE_DIR/docker-compose.yml"

echo "→ Application du conteneur Nginx"
cd "$COMPOSE_DIR"
if docker compose version >/dev/null 2>&1; then
  docker compose up -d --remove-orphans
else
  docker-compose up -d --remove-orphans
fi

echo "→ Vérification de la configuration Nginx"
docker exec maxsolving-site nginx -t

echo "→ Rechargement de Nginx"
docker exec maxsolving-site nginx -s reload

echo "✓ Déploiement terminé — commit $(git -C "$APP_DIR" rev-parse --short HEAD)"
