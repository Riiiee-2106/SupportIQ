# SupportIQ architecture

SupportIQ is a customer support platform made of four parts. The browser talks only to the Spring Boot backend. The backend is the system of record and the only caller of the AI service.

## Applications

| Path | Runtime | Responsibility |
|---|---|---|
| `frontend/` | React and Vite | Agent console shell. One route today: the landing page. |
| `backend/` | Java 21 and Spring Boot 4.2.1 | One deployable modular monolith. Package base `com.supportiq`. |
| `ai-service/` | Python 3.13 and FastAPI | Stateless inference process. Exposes `GET /health` only. |
| `infrastructure/compose/` | Docker Compose | Local PostgreSQL, MongoDB, and Redis. |

There is no second Java service, no Kafka, and no authentication in this scaffold.

## Backend modules

`shared` and `config` are single packages. Each business module has `api`, `application`, `domain`, and `infrastructure` packages and no types yet.

| Module | Future responsibility |
|---|---|
| `identity` | Users, roles, and sessions |
| `organization` | Tenants, teams, and membership |
| `ticket` | Tickets, status, priority, and SLA clocks |
| `conversation` | Messages and channel threads |
| `knowledge` | Articles and retrieval metadata |
| `assignment` | Queues, routing, and agent presence |
| `notification` | Email and in-app delivery |
| `aiorchestration` | Calls to `ai-service` and storage of suggestions |

A module may later call another module's application service. It must not use that module's repositories or infrastructure. Those rules are not enforced by code yet because the packages are empty.

## Data stores

The backend does not connect to these stores yet. Compose only provides them for local development.

| Store | Intended use |
|---|---|
| PostgreSQL | Tenants, users, tickets, assignment, and other transactional records |
| MongoDB | Message bodies, article bodies, and AI request logs |
| Redis | Sessions, rate limits, presence, and short-lived cache |

PostgreSQL is the future source of truth for ticket status and tenant ownership. Host ports are bound to `127.0.0.1` only.
