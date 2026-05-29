# Inventory Service

Manages events and authoritative ticket counts. Provides CRUD functionality plus atomic reserve/release endpoints that the booking service calls.

## Features

- Event creation/update/delete with extra metadata (location, price, description).
- `@Version`-backed optimistic locking guarantees no oversell.
- REST endpoints secured with JWT (issued by auth-service).
- MySQL persistence (`inventory-db` in `docker-compose`).

## Key Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/inventory/events` | Create event |
| `GET` | `/api/inventory/events` | List events |
| `POST` | `/api/inventory/events/{id}/reserve?quantity=x` | Reserve tickets atomically |
| `POST` | `/api/inventory/events/{id}/release?quantity=x` | Release tickets back |

## Running Locally

```bash
cd inventory-service
../mvnw spring-boot:run
```

Ensure `inventory-db` from `docker-compose.yml` is running. Update DB credentials in `src/main/resources/application.yaml` as needed.

