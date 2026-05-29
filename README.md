# FlashSeats — High-Demand Ticket Sales Platform

A microservices-based ticket booking system designed to handle flash-sale traffic:
thousands of users competing for limited inventory at the same instant, without ever
overselling a single ticket.

> Academic project — University of Limerick. See [`docs/PROJECT_SPEC_COMPLIANCE.md`](docs/PROJECT_SPEC_COMPLIANCE.md)
> for the line-by-line mapping to the project brief.

---

## Architecture

```
                                ┌───────────────┐
            Browser  ────────▶  │  Frontend     │  React + Vite + Tailwind  (:3000)
                                └──────┬────────┘
        ┌──────────────┬──────────────┼───────────────┬───────────────┐
        ▼              ▼               ▼               ▼               ▼
   ┌─────────┐  ┌────────────┐  ┌─────────────┐  ┌──────────┐  ┌───────────┐
   │  Auth   │  │ Inventory  │  │ Waiting Room│  │ Booking  │  │  Payment  │
   │ :8081   │  │  :8082     │  │   :8083     │  │  :8084   │  │   :8085   │
   └────┬────┘  └─────┬──────┘  └──────┬──────┘  └────┬─────┘  └─────┬─────┘
        │             │                │              │              │
        ▼             ▼                ▼              ▼              ▼
   ┌──────────────────────────────────────┐   ┌──────────┐   ┌──────────────────┐
   │             MySQL 8                   │   │  Redis 7 │   │ Mock Pay Gateway │
   │  auth_db · inventory_db ·             │   │ queues + │   │  (WireMock,      │
   │  order_db · payment_db                │   │  holds   │   │   OAuth + charge)│
   └──────────────────────────────────────┘   └──────────┘   └──────────────────┘
```

The booking flow: a user **joins the waiting room** → is **admitted** (position 0) →
**books** (booking-service reserves inventory + places a Redis hold) → **pays**
(payment-service, embedded or via the mock gateway) → order is confirmed. Expired holds
are automatically released by a scheduled compensating transaction.

### Services

| Service | Port | Stores | Responsibility |
| --- | --- | --- | --- |
| Auth | 8081 | MySQL + Redis | Sign-up / login, JWT issuance, optional Firebase, rate limiting |
| Inventory | 8082 | MySQL | Event CRUD, ticket reservation with optimistic locking |
| Waiting Room | 8083 | Redis | Fair queue (sorted sets), batch admission, rate limiting |
| Booking | 8084 | MySQL + Redis | Admission check, Redis holds, payment orchestration, order lifecycle |
| Payment | 8085 | MySQL | Payment processing (embedded or OAuth call to the mock gateway) |

---

## Tech stack

- **Backend:** Java 17, Spring Boot 3.5.7 (Web, Data JPA, Data Redis, Security, Validation), JJWT, Lombok
- **Frontend:** React 18, Vite 5, Tailwind CSS 3, Zustand, React Router 6, Axios, (optional) Firebase
- **Data:** MySQL 8, Redis 7
- **Tooling:** Maven (multi-module aggregator + per-service wrappers), Docker / Docker Compose, GitHub Actions

---

## Quick start (Docker — recommended)

The whole platform runs with one command.

```bash
git clone <repo-url>
cd High-Demand-Ticket-Sales-Platform-Simulating-Flash-Sales-

cp .env.example .env        # adjust secrets/ports if you like
docker compose up --build
```

Then open:

| What | URL |
| --- | --- |
| **Frontend** | http://localhost:3000 |
| Auth health | http://localhost:8081/api/auth/health |
| Inventory events | http://localhost:8082/api/inventory/events |
| Waiting Room health | http://localhost:8083/api/waitingroom/health |
| Booking health | http://localhost:8084/api/booking/health |
| Payment health | http://localhost:8085/api/payments/health |

Stop with `docker compose down` (add `-v` to also wipe the database volume).

---

## Local development (without Docker)

Requires **Java 17+** and **Node 20+**. Start MySQL + Redis (the easiest way is the
infra-only compose subset):

```bash
docker compose up -d mysql redis mock-payment-gateway
```

Build and run the backend (each service is independently runnable):

```bash
./mvnw -B package -DskipTests        # build all five services
./mvnw -pl auth-service spring-boot:run
./mvnw -pl inventory-service spring-boot:run
./mvnw -pl waiting-room-service spring-boot:run
./mvnw -pl booking-service spring-boot:run
./mvnw -pl payment-service spring-boot:run
```

Run the frontend:

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

All services default to `localhost` with the same credentials Docker uses, so they work
against the infra containers above with no extra configuration.

> Prefer zero infrastructure for the auth-service? Run it with the in-memory profile:
> `./mvnw -pl auth-service spring-boot:run -Dspring-boot.run.profiles=h2`

---

## Configuration

Every secret and connection detail is supplied via environment variables, with safe
development defaults baked into each service. Nothing sensitive is committed.

See [`.env.example`](.env.example) for the full list. The most important ones:

| Variable | Default | Notes |
| --- | --- | --- |
| `JWT_SECRET` | dev value | **Must be ≥ 32 chars and identical across all services.** Override everywhere in production. |
| `MYSQL_ROOT_PASSWORD` / `DB_PASSWORD` | `rootpassword` | Database credentials. |
| `JPA_DDL_AUTO` | `update` | Hibernate schema management (`validate` in production). |
| `FIREBASE_ENABLED` | `false` | Enable Google / Firebase sign-in (needs a service-account JSON + web API key). |
| `PAYMENT_GATEWAY_MODE` | `embedded` | `external` routes charges through the WireMock mock gateway. |

> **Production checklist:** generate a fresh `JWT_SECRET` (`openssl rand -base64 48`),
> use a dedicated database user, set `JPA_DDL_AUTO=validate`, and pin
> `CORS_ALLOWED_ORIGINS` to your real domain(s).

---

## Mock payment gateway & OAuth

`payment-service` runs in **embedded** mode by default and approves charges locally — no
dependency needed. Switch to **external** mode to exercise the OAuth client-credentials
flow against the WireMock gateway under [`mock-payment-gateway/`](mock-payment-gateway/):

```bash
PAYMENT_GATEWAY_MODE=external docker compose up --build payment-service mock-payment-gateway
```

---

## Testing

```bash
./mvnw -pl auth-service test     # unit + context tests (in-memory H2, no infra needed)
cd frontend && npm run lint && npm run build
```

CI ([`.github/workflows/CI.yml`](.github/workflows/CI.yml)) builds all five services,
runs the auth-service tests, and lints + builds the frontend on every push / PR to `main`.

Load-testing scenarios live in [`docs/TESTING/LOAD_TEST_PLAN.md`](docs/TESTING/LOAD_TEST_PLAN.md).

---

## Project layout

```
├── auth-service/            # 8081 — auth, JWT, Firebase (Maven, Dockerfile)
├── inventory-service/       # 8082 — events & ticket integrity
├── waiting-room-service/    # 8083 — Redis queue
├── booking-service/         # 8084 — orders, holds, orchestration
├── payment-service/         # 8085 — payment processing
├── frontend/                # React + Vite SPA (Dockerfile + nginx)
├── mock-payment-gateway/    # WireMock OAuth + charge stubs
├── docker/mysql/init.sql    # creates one schema per service
├── docker-compose.yml       # full stack: infra + services + frontend
├── .env.example             # all configurable environment variables
├── pom.xml                  # Maven aggregator (builds all services)
└── docs/                    # spec compliance, load-test plan, etc.
```

---

## Core guarantees

- **No overselling** — atomic inventory updates guarded by JPA optimistic locking (`@Version`).
- **Fairness** — a Redis sorted-set waiting room admits users in arrival order.
- **Temporary holds** — Redis TTL holds release automatically (with a scheduled sweep) if payment isn't completed.
- **Stateless auth** — JWTs validated independently by every service.

---

## License

Developed as part of an academic assignment at the University of Limerick.
