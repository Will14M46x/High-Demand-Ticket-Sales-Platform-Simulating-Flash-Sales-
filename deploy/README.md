# Deploying FlashSeats for free on a single VM

This deploys the **entire stack** (5 services + MySQL + Redis + mock gateway +
frontend) onto one small cloud VM, behind a [Caddy](https://caddyserver.com/)
reverse proxy that serves everything from a single origin with automatic HTTPS.

The recommended free host is **Oracle Cloud "Always Free"**, whose Ampere (ARM)
instances give up to **4 vCPU / 24 GB RAM at no cost, with no time limit** — more
than enough for this stack. All images used are multi-arch, so ARM works fine.

> Any Ubuntu VM works (a small paid droplet, a spare machine, etc.). Only the
> account-creation steps are Oracle-specific.

---

## What you get

```
                 Internet
                    │  :80 / :443
              ┌─────▼─────┐
              │   Caddy   │  TLS + single-origin routing
              └─────┬─────┘
   /api/auth* /api/inventory* /api/waitingroom* /api/booking* /api/payments*  →  services
   everything else  →  frontend (SPA)
              │
   ┌──────────┴──────────────────────────────┐
   │ internal docker network                 │
   │  auth  inventory  waiting-room  booking  │
   │  payment   mysql   redis   mock-gateway  │
   └──────────────────────────────────────────┘
```

Because the browser only ever talks to one origin, there are **no CORS issues**
and only ports 80/443 are exposed.

---

## 1. Create the VM (Oracle Cloud Always Free)

1. Sign up at <https://www.oracle.com/cloud/free/> (a card is required for identity
   verification; Always Free resources are not charged).
2. **Compute → Instances → Create instance**:
   - Image: **Ubuntu 22.04**
   - Shape: **VM.Standard.A1.Flex** (Ampere/ARM) — e.g. 2 OCPU / 12 GB (Always Free).
   - Add your SSH public key.
3. **Networking → Virtual Cloud Network → Security List → Add Ingress Rules**:
   - Source `0.0.0.0/0`, TCP, destination port **80**
   - Source `0.0.0.0/0`, TCP, destination port **443**

## 2. Provision Docker

SSH in (`ssh ubuntu@<vm-public-ip>`), then:

```bash
git clone <your-repo-url> flashseats
cd flashseats
bash deploy/provision.sh
newgrp docker        # apply the docker group without logging out
```

## 3. (Optional) Point a domain at the VM

For automatic HTTPS, create a DNS **A record** for a hostname → your VM's public IP.
No domain? A free subdomain from <https://www.duckdns.org> works great. You can also
skip this and serve plain HTTP on the IP (set `DOMAIN=:80`, `PUBLIC_URL=http://<ip>`).

## 4. Configure secrets

```bash
cp deploy/.env.prod.example deploy/.env.prod
nano deploy/.env.prod
```

Set at least:
- `PUBLIC_URL` — e.g. `https://flashseats.duckdns.org` (or `http://<vm-ip>`)
- `DOMAIN` — the hostname (or `:80` for IP-only HTTP)
- `JWT_SECRET` — `openssl rand -base64 48`
- `MYSQL_ROOT_PASSWORD` — a strong password

## 5. Launch

```bash
docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml \
    --env-file deploy/.env.prod up -d --build
```

First build takes a few minutes (Maven downloads + compiles each service). When it
settles, open `PUBLIC_URL` in a browser. 🎉

---

## Operating it

```bash
# Status / logs
docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml ps
docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml logs -f auth-service

# Update after pulling new code
git pull
docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml \
    --env-file deploy/.env.prod up -d --build

# Stop everything (keeps the database volume)
docker compose -f docker-compose.yml -f deploy/docker-compose.prod.yml down
```

## Notes

- **Memory:** five JVMs + MySQL is ~3–4 GB. A 2 OCPU / 12 GB Ampere instance is
  comfortable; on a 1 GB box it will not fit.
- **Schema:** `JPA_DDL_AUTO=update` lets Hibernate create tables on first run. Once
  stable, set it to `validate` in `deploy/.env.prod` and redeploy.
- **Firebase / external payments** stay off by default; enable them in `.env.prod`.
- **Security:** `deploy/.env.prod` is gitignored — never commit it. Only Caddy is
  internet-facing; the databases and services are not published to the host.
