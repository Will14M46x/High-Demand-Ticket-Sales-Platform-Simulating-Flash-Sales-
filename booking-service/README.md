# Booking Service

Coordinates the end-to-end purchase flow after a user is admitted from the waiting room.

## Responsibilities

1. **Admission Enforcement** – Calls waiting-room `/position/{userId}` to guarantee only admitted users proceed.
2. **Inventory Reservation** – Hits inventory-service `/events/{id}/reserve` to decrement available tickets atomically.
3. **Redis Holds** – Stores `ticket_hold:{orderId}` keys with configurable TTL (default 30s for demo, extendable to 5–10 minutes).
4. **Payment Orchestration** – Calls `payment-service` to charge cards. On failure the service marks the order as `PAYMENT_FAILED`, deletes the hold, and releases tickets.
5. **Compensating Transactions** – A scheduled cleanup task (`cleanupExpiredOrders`) scans pending orders beyond the hold window and reverts inventory.

## API

| Method | Path | Description |
| --- | --- | --- |
| `POST /api/booking` | Creates a pending order (requires JWT and queue admission). |
| `POST /api/booking/{orderId}/confirm` | Confirms payment. Accepts optional body `{ paymentToken, paymentMethod, currency }`. |

## Configuration

- `inventory.service.url`, `waitingroom.service.url`, `payment.service.url` defined in `application.yaml`.
- Redis + MySQL connection strings configurable per environment.
- JWT validation uses the shared secret from auth-service.

## Running Locally

```bash
cd booking-service
../mvnw spring-boot:run
```

Ensure Redis (`docker compose up -d redis`) and dependent services (auth, inventory, waiting room, payment) are running.

