# Local development

Prerequisites:

- JDK 21
- Node.js with npm
- Python 3.13
- Docker Compose v2

Maven 3.9 or newer is optional. The backend includes the Maven Wrapper, so `mvnw` downloads the build Maven on first use.

## Environment variables

Database credentials are not stored in Git. From the repository root in PowerShell:

```powershell
Copy-Item infrastructure\compose\.env.example infrastructure\compose\.env
```

On Unix:

```sh
cp infrastructure/compose/.env.example infrastructure/compose/.env
```

Open `infrastructure/compose/.env` and replace every `change-me` value with a local password. That file is ignored by Git. `infrastructure/compose/.env.example` stays tracked and contains placeholders only.

Compose reads these variables:

| Variable | Service |
|---|---|
| `POSTGRES_USER` | PostgreSQL |
| `POSTGRES_PASSWORD` | PostgreSQL |
| `POSTGRES_DB` | PostgreSQL |
| `MONGO_INITDB_ROOT_USERNAME` | MongoDB |
| `MONGO_INITDB_ROOT_PASSWORD` | MongoDB |
| `REDIS_PASSWORD` | Redis |

The backend, frontend, and AI service do not read this file yet. They have no database clients and no authentication.

## Databases

From the repository root, after `.env` exists:

```powershell
docker compose -f infrastructure/compose/docker-compose.yml --env-file infrastructure/compose/.env up -d
```

Check that the three services are healthy:

```powershell
docker compose -f infrastructure/compose/docker-compose.yml --env-file infrastructure/compose/.env ps
```

Stop them with the same file flags and `down`. Named volumes keep the data. Add `-v` to `down` only when you intend to delete that data.

Published ports are `127.0.0.1:5432`, `127.0.0.1:27017`, and `127.0.0.1:6379`.

## Backend

From `backend/` on Windows:

```powershell
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```

On Unix, use `./mvnw` instead of `.\mvnw.cmd`. The process listens on port 8080. Health check: `http://127.0.0.1:8080/actuator/health`.

## Frontend

From `frontend/`:

```powershell
npm install
npm run dev
```

The dev server listens on port 5173. `npm run build` writes the production bundle to `frontend/dist/`. `npm install` creates `package-lock.json`.

## AI service

The service targets Python 3.13. From `ai-service/` on Windows:

```powershell
py -3.13 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

On Unix:

```sh
python3.13 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

Health check: `http://127.0.0.1:8000/health`. The response body is `{"status":"ok"}`.
