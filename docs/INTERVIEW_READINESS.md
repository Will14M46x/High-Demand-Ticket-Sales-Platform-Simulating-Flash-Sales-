# Interview Readiness Guide

Use this checklist before the Week 8 and Week 10 technical interviews.

## Core Topics

1. **Architecture Overview**
   - Be ready to whiteboard the service diagram from `README.md`.
   - Emphasize waiting room throttling + Redis holds + optimistic locking combo.
2. **Service Deep Dives**
   - Know which modules you owned (code pointers, PR links).
   - Be able to trace a booking from queue entry to payment confirmation.
3. **Fault Tolerance**
   - Explain compensating transactions, cleanup cron, and rate limiting.
   - Walk through what happens if payment gateway fails mid-flow.
4. **Testing & CI/CD**
   - Describe unit/integration tests you wrote.
   - Reference GitHub Actions workflow names + badges.
5. **Performance Observability**
   - Highlight metrics captured during load testing (latency, throughput, inventory delta).

## Rapid-Fire Questions

- How do we guarantee no overselling?
- Why Redis vs. Kafka for the waiting room?
- What happens if Redis goes down?
- How is OAuth enforced end-to-end?
- Where do we store secrets? How do we rotate them?

## Artefacts to Review

- `docs/PROJECT_SPEC_COMPLIANCE.md`
- `docs/TESTING/LOAD_TEST_PLAN.md`
- Latest weekly standup + check-in reports (`/reports`)
- Relevant PRs in GitHub (ensure at least two approvals)

Keep answers concise, reference code (`package.Class#method`) when possible, and tie everything back to the project brief requirements.

