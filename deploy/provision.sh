#!/usr/bin/env bash
#
# One-time setup for a fresh Ubuntu VM (e.g. Oracle Cloud Always Free).
# Installs Docker + Compose and opens the host firewall for HTTP/HTTPS.
#
#   bash deploy/provision.sh
#
set -euo pipefail

echo "==> Installing Docker (if needed)..."
if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi
sudo usermod -aG docker "$USER" || true
sudo systemctl enable --now docker

echo "==> Opening host firewall for ports 80 and 443..."
# Oracle's Ubuntu images ship restrictive iptables rules; insert ACCEPTs above them.
sudo iptables -I INPUT -p tcp --dport 80 -j ACCEPT
sudo iptables -I INPUT -p tcp --dport 443 -j ACCEPT
if command -v netfilter-persistent >/dev/null 2>&1; then
  sudo netfilter-persistent save
fi

echo ""
echo "==> Docker is ready."
echo "    1. Log out and back in (or run: newgrp docker) so group changes apply."
echo "    2. In the Oracle Cloud console, add ingress rules for 80 and 443"
echo "       to your VCN's Security List (or the instance NSG)."
echo "    3. Configure deploy/.env.prod, then bring the stack up:"
echo ""
echo "       docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml \\"
echo "           --env-file deploy/.env.prod up -d --build"
echo ""
