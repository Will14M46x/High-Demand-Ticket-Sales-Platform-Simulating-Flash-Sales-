# Mock Payment Gateway

This folder contains WireMock stubs that emulate a third-party payment provider. The `payment-service` can call this gateway in `external` mode to satisfy the OAuth 2.0 + REST integration requirement without exposing real card networks during development.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/oauth/token` | Returns a fixed client-credentials token (`mock-wiremock-token`) |
| `POST` | `/api/payments/charge` | Returns a successful transaction when the above token is supplied |

## Running with Docker Compose

```bash
docker compose up -d mock-payment-gateway
```

WireMock watches the files under this folder, so changes are picked up automatically when the container restarts.

## Switching Payment Service to External Mode

```bash
PAYMENT_GATEWAY_MODE=external \
PAYMENT_GATEWAY_BASE-URL=http://localhost:9090 \
PAYMENT_GATEWAY_OAUTH_CLIENT-ID=flash-sales-client \
PAYMENT_GATEWAY_OAUTH_CLIENT-SECRET=flash-sales-secret \
../mvnw spring-boot:run
```

The booking service can now confirm orders end-to-end:

1. Waiting room admits a user.
2. Booking service reserves inventory and places a hold in Redis.
3. `/api/booking/{orderId}/confirm` calls payment-service, which contacts the mock gateway.
4. Successful responses finalize the order, failures release the hold and tickets.

