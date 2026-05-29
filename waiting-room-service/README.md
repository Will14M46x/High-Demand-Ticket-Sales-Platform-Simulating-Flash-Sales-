# Waiting Room Service

Controls access to the booking experience during high-traffic drops. Built on Redis to keep operations O(log n) even with thousands of concurrent users.

## Capabilities

- Users join per-event queues (`/api/waitingroom/join`).
- Admins admit users in fixed-size batches (`/api/waitingroom/admit`).
- Queue positions tracked via Redis sorted sets; admitted users stored in Redis sets.
- **Rate limiting**: `RateLimitService` throttles queue joins (default 5 attempts / 30s) and surfaces HTTP 429.
- Health endpoint validates Redis connectivity.

## Run Instructions

```bash
cd waiting-room-service
../mvnw spring-boot:run
```

Requires Redis (`redis` service in `docker-compose.yml`). Configure host/port via `application.yaml`.

## Sample Flow

1. Client calls `/api/waitingroom/join` → receives queue position (or immediate admission when position 0).
2. Background job or admin panel calls `/api/waitingroom/admit` to move batches to admitted set.
3. Booking service calls `/api/waitingroom/position/{userId}?eventId=X` to verify admission before allowing ticket reservations.

