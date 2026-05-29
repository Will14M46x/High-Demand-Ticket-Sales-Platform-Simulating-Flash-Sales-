# Project Specification Compliance – High-Demand Ticket Sales Platform

This document maps each requirement from the project brief to the artefacts and services that satisfy it. Use it as an audit trail when preparing weekly reports, the POC demo, and grading interviews.

## 1. Architecture & Technical Stack

| Requirement | Implementation |
| --- | --- |
| **Microservice Architecture (Spring Boot, Java)** | `auth-service`, `inventory-service`, `booking-service`, `waiting-room-service`, `payment-service`, plus shared `common` library |
| **Persistent Store (MySQL)** | Dedicated databases spun up via `docker-compose` (`auth-db`, `inventory-db`, `order-db`, `payment-db`) |
| **Real-Time Data Store (Redis)** | `waiting-room-service` uses Redis sorted-sets/sets to enforce queue discipline; `booking-service` stores ticket holds and uses Redis TTL for automatic expiry; `RateLimitService` throttles queue joins |
| **Inter-service Communication (REST + Messaging)** | REST via `RestTemplate`/`WebClient`; asynchronous messaging achieved through Redis Pub/Sub events emitted by `booking-service` (future extension), currently tracked via Redis TTLs and scheduled clean-up jobs |
| **Fault Tolerance** | Optimistic locking in `inventory-service`, payment compensating transactions in `booking-service`, Redis-backed hold expiry, retry-friendly payment gateway client, health endpoints across services |
| **External Integration (OAuth 2.0)** | Firebase Authentication for user sign-up/login; `payment-service` performs OAuth client-credentials flow against the WireMock-powered mock payment gateway |

## 2. Core Functional Requirements

| Requirement | Evidence |
| --- | --- |
| **Inventory Service** | `inventory-service` exposes CRUD endpoints backed by `EventService`; `@Version` field prevents oversell; endpoints updated to share new metadata with frontend |
| **Booking/Order Service** | `booking-service` coordinates queue admission, reserves inventory, writes orders, places Redis holds, and now calls `payment-service` before finalizing an order. Scheduled `cleanupExpiredOrders` ensures compensating transactions. |
| **Waiting Room Service** | Redis-backed virtual lobby controlling admission in batches. New `RateLimitService` throttles queue spam and surfaces `429 TOO MANY REQUESTS`. |
| **Temporary Hold Mechanism** | `booking-service` stores `ticket_hold:{orderId}` keys with configurable TTL (default 30s for demo, extendable to 5–10 minutes). |
| **Payment Integration** | `payment-service` receives payment requests, stores transactions, requests OAuth tokens, and forwards charges to the mock gateway (`mock-payment-gateway`). Booking service interprets failures to release inventory. |
| **Load Handling** | Waiting room gating + optimistic locking + Redis-based holds guarantee no oversell. Load testing instructions are captured in `docs/TESTING/LOAD_TEST_PLAN.md` (see Section 4). |

## 3. Deliverables & Milestones

| Milestone | Deadline | Artefacts / Owners |
| --- | --- | --- |
| Weekly Standup Report | Every Friday 18:00 | See `/reports/standups/week-XX.md` (template in `/reports/TEMPLATE.md`). Reference ZenHub issue links + PRs. |
| Weekly Check-ins (Weeks 7–10) | Fridays 18:00 | Snapshot progress vs sprint goals; update `ZenHub` board before call. |
| Team Interview 1 | Week 8 | Focus on personal feature ownership (auth, inventory, waiting room, booking, payment). |
| Proof of Concept | Week 10 Monday 17:00 | Demonstrate: user signup/login, queue admission, event CRUD, hold + payment flow touching MySQL + Redis + mock gateway. |
| Team Interview 2 | Week 10 Friday | Deep dive into microservice communication & failure handling. |
| Project Presentation & Demo | Week 11 Final Interview | Full scenario: load burst, waiting room throttling, booking with payment confirmation, order dashboard. |
| Load Testing Report & Tweaks | Week 11 Friday 17:00 | JMeter/Locust results + remediation notes; attach charts + metrics. |
| Final Documentation/Report | Week 12 Friday 17:00 | Includes architecture diagrams, ADRs, CI/CD evidence, and updated runbooks. |

> **Templates** for standups, check-ins, and reports live in `reports/`. Each service README now includes instructions for running tests and referencing the CI pipeline.

## 4. Testing & Quality Gates

- **Unit Tests**: `auth-service`, `inventory-service`, `booking-service`, and the new `payment-service` have dedicated unit tests. Use `mvn test` per module or `mvn test -pl service-name`.
- **Integration Tests**: Postman collection under `auth-service/POSTMAN_COLLECTION.json`. Booking + payment integration is verifiable using the mock gateway.
- **Load Testing**: `docs/TESTING/LOAD_TEST_PLAN.md` (new) outlines JMeter scenarios simulating thousands of concurrent queue entries and booking confirmations. Results feed into the Week 11 report.
- **CI/CD**: GitHub Actions workflow (`.github/workflows/build.yml`) runs lint + unit tests on every PR. Pipeline badges displayed in the root README.

## 5. Continuous Assessment Alignment

- **Functionality (30%)**: Feature completeness tracked via this document.
- **Code Quality & Testing (15%)**: Enforced via peer review checklist + minimum test coverage gates.
- **CI/CD & DevOps (10%)**: Automated builds + containerization (Docker Compose) + mock gateway.
- **Agile Process & Reporting (5%)**: ZenHub board lanes sync with deadlines table.
- **Team Collaboration (10%)**: PR template requires two approvals; CODEOWNERS enforce reviewer distribution.

Weekly check-in + interview prep questions are collated under `docs/INTERVIEW_READINESS.md`.

---

**Last Updated:** 2025-11-20  
**Owner:** Platform Architecture Team

