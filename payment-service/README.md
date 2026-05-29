# Payment Service

Handles payment orchestration for the High-Demand Ticket Sales Platform. The service validates incoming payment requests from the booking service, persists every transaction, and forwards the charge to an external (mock) payment gateway using OAuth 2.0 client credentials.

## Features

- REST endpoints for charging an order and querying payment status
- JPA-backed persistence for auditable payment transactions
- Pluggable gateway client:
  - `embedded` mode for local development (deterministic success)
  - `external` mode that talks to the mock payment gateway shipped in `docker-compose`
- OAuth 2.0 client-credentials implementation with token caching
- Health endpoint for readiness probes

## Configuration

All configuration values live in `application.yaml` and may be overridden through environment variables.

```yaml
payment:
  gateway:
    mode: external           # external | embedded
    base-url: http://mock-payment-gateway:9090
    token-path: /oauth/token
    charge-path: /api/payments/charge
    oauth:
      client-id: flash-sales-client
      client-secret: flash-sales-secret
```

### Database

| Property | Description |
| --- | --- |
| `spring.datasource.url` | Points to the dedicated payment MySQL instance (`payment-db` in `docker-compose`) |
| `spring.jpa.hibernate.ddl-auto` | Defaults to `update` so the schema is created automatically for the PoC |

## Running Locally

```bash
cd payment-service
../mvnw spring-boot:run
```

For full integration (OAuth + external gateway) bring up the supporting services:

```bash
docker compose up -d payment-db mock-payment-gateway
```

Switch to the external gateway mode:

```bash
PAYMENT_GATEWAY_MODE=external \
PAYMENT_GATEWAY_BASE-URL=http://localhost:9090 \
../mvnw spring-boot:run
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/payments/charge` | Charges a payment instrument for an order |
| `GET` | `/api/payments/status/{orderId}` | Returns the status for a given order |
| `GET` | `/api/payments/health` | Health probe |

### Sample Charge Request

```http
POST /api/payments/charge
Content-Type: application/json

{
  "orderId": 42,
  "userId": 10,
  "amount": 99.00,
  "currency": "USD",
  "paymentMethod": "CARD",
  "paymentToken": "tok_test_abc"
}
```

### Sample Response

```json
{
  "transactionId": 5,
  "orderId": 42,
  "userId": 10,
  "amount": 99.00,
  "currency": "USD",
  "status": "APPROVED",
  "gatewayTransactionId": "e123-abc",
  "message": "Embedded gateway approved payment"
}
```

## Integration Contract

The booking service calls `POST /api/payments/charge` after verifying inventory holds. On failure, the booking service releases the hold and marked the order as `FAILED`, ensuring inventory integrity.

## Testing

```bash
../mvnw test
```

Unit tests cover the payment orchestration logic and the embedded gateway. WireMock-based integration tests can be added once the gateway contract stabilizes.

