# Load Test Plan

The goal is to prove that the platform can withstand flash-sale bursts without overselling tickets. This plan feeds into the Week 11 “Load Testing Report & System Tweaks” deliverable.

## Tooling

- **Primary**: Apache JMeter 5.6.3 (GUI for test design, CLI for CI runs)
- **Optional**: k6 for scripting scenarios in JavaScript
- **Infrastructure**: Local Docker Compose stack or Kubernetes namespace

## Test Scenarios

| ID | Scenario | Target | Success Criteria |
| --- | --- | --- | --- |
| LT-01 | Waiting room flood | 10k virtual users hitting `/api/waitingroom/join` in 60s | No Redis errors, queue order preserved, < 1% 5xx |
| LT-02 | Booking with holds | 2k concurrent users admitted -> `/api/booking` -> `/api/booking/{id}/confirm` | 0 oversell events, holds expire gracefully, median latency < 800ms |
| LT-03 | Payment gateway stress | 500 rps from booking service against payment-service (external mode) | Gateway success rate >= 99%, mean latency < 400ms |
| LT-04 | Failure drill | Force payment gateway to return 5xx for 2 minutes | booking-service marks orders as `PAYMENT_FAILED` and releases inventory automatically |

## Metrics Captured

- Throughput (requests/sec) per endpoint
- P95 and max latency
- Error rates (HTTP status codes, custom metrics)
- Inventory counts before/after the test
- Redis hold leakage (% holds not cleaned)

## Execution Steps

1. `docker compose up -d auth-db inventory-db order-db payment-db redis mock-payment-gateway`
2. Start all Spring Boot services (`start-all-services.ps1` or individual `mvn spring-boot:run` commands).
3. Seed events via `inventory-service` CRUD endpoints.
4. Launch load test using `jmeter -n -t tests/flash-sale.jmx -l results.jtl -e -o results/html`.
5. Capture service logs + Grafana dashboards (if available).
6. File findings + remediation steps in `reports/load-testing/week-11.md`.

## Reporting Template

```
### Scenario LT-0X
- Date / Environment:
- Target Load:
- Observed Metrics:
- Bottlenecks:
- Fixes Applied:
```

Attach charts, heap dumps, or flame graphs for each bottleneck discovered.

