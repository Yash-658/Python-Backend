# Coding Platform

An online programming practice platform where users can browse coding problems, submit Python solutions, and receive automated evaluation against stored test cases. The project combines a React frontend, FastAPI backend, PostgreSQL persistence, asynchronous judging through Redis/RQ, and Docker-based code execution.

> **Project status:** This is the current development implementation, not a production-hardened public online judge. See [Current Scope and Limitations](#current-scope-and-limitations).

## Features

- User registration, login, and profile retrieval.
- JWT bearer-token authentication and password hashing.
- Role-based access for administrative problem management.
- Browse programming problems and view problem details.
- Submit code and retrieve submission history and verdicts.
- Asynchronous judging using Redis and RQ.
- Execute submitted Python code in restricted Docker containers.
- Store verdicts, test-case counts, execution time, memory usage, and error details.
- Retry failed judging jobs and manually inspect/requeue jobs.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, JavaScript, Vite |
| UI and routing | Tailwind CSS, React Router |
| Code editor | Monaco Editor |
| HTTP client | Axios |
| Backend | Python 3.12, FastAPI, Uvicorn |
| Validation | Pydantic |
| Database | PostgreSQL, SQLAlchemy, Psycopg |
| Migrations | Alembic |
| Authentication | JWT (PyJWT), OAuth2 bearer tokens, pwdlib |
| Background jobs | Redis, RQ |
| Code execution | Docker, Python 3.12 image |

## Architecture

The API and judging worker are separate processes. The API stores a submission and queues its ID; the worker performs the longer-running evaluation asynchronously.

```text
React Frontend
     |
     | HTTP / JSON
     v
FastAPI Application
     |
     +------ Authentication / Authorization
     |
     +------ PostgreSQL
     |          Users
     |          Problems
     |          Test Cases
     |          Submissions
     |
     +------ Redis / RQ Queue
                    |
                    v
                Judge Worker
                    |
                    v
                Judge Service
                    |
                    v
          Docker Python Container
                    |
                    v
          Results saved to PostgreSQL
```

### Submission lifecycle

1. An authenticated user submits code for a problem.
2. The API creates a submission with `pending` status.
3. The submission ID is added to the Redis-backed RQ queue.
4. The worker changes the status to `judging` and evaluates the code against the problem's test cases.
5. The final verdict and execution metrics are saved to PostgreSQL.
6. The frontend retrieves the submission status and result.

### Docker execution restrictions

The current executor launches each test-case run in a Docker container using `python:3.12` and applies these restrictions:

- Network disabled (`--network none`)
- Memory limit: 128 MB
- CPU limit: 0.5
- Read-only container filesystem
- All Linux capabilities dropped
- `no-new-privileges` enabled
- Process limit: 64
- Execution timeout: 3 seconds

The judge trims leading and trailing whitespace before comparing actual and expected output. The accumulated execution-time metric includes Docker container startup and shutdown time.

## Repository Structure

```text
.
├── app/
│   ├── models/          # SQLAlchemy database models
│   ├── routers/         # FastAPI routes: users, problems, submissions
│   ├── schemas/         # Pydantic request and response schemas
│   ├── services/        # Code execution and judging logic
│   ├── utils/           # Authentication and password hashing
│   ├── workers/         # RQ judge worker and failed-job utilities
│   ├── database.py      # PostgreSQL engine and session dependency
│   ├── dependencies.py  # Current-user and role dependencies
│   └── queue.py         # Redis connection and judge queue
├── alembic/
│   └── versions/        # Database migration scripts
├── frontend/
│   └── src/
│       ├── api/         # API client and endpoint functions
│       ├── components/  # Reusable UI components
│       ├── context/     # Authentication context
│       └── pages/       # Application pages
├── tests/
├── alembic.ini
└── main.py              # FastAPI application entry point
```

## Getting Started

### Prerequisites

- Python 3.12
- Node.js and npm
- PostgreSQL
- Redis
- Docker Desktop or Docker Engine

The PostgreSQL database, Redis service, and Docker daemon must be available to the backend and judge worker.

### 1. Clone the repository

```bash
git clone https://github.com/Yash-658/Python-Backend.git
cd Python-Backend
```

### 2. Set up the backend environment

**Windows PowerShell:**

```powershell
py -3.12 -m venv .venv
.venv/Scripts/Activate.ps1
```

**macOS / Linux:**

```bash
python3.12 -m venv .venv
source .venv/bin/activate
```

Install the packages used by the current backend:

```bash
python -m pip install --upgrade pip
pip install "fastapi[standard]" sqlalchemy "psycopg[binary]" alembic python-dotenv "pwdlib[argon2]" PyJWT python-multipart redis rq
```

> A root-level pinned Python dependency file is not currently included. The command above installs the packages used by the current implementation, but does not lock package versions.

### 3. Configure environment variables

Create a `.env` file in the repository root:

```env
DATABASE_URL=postgresql+psycopg://<username>:<password>@localhost:5432/<database_name>
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=<long-random-secret>
```

- `DATABASE_URL`: PostgreSQL connection string.
- `REDIS_URL`: Redis connection string used by RQ.
- `SECRET_KEY`: Private secret used to sign and verify JWTs. Do not commit this value.

Create the PostgreSQL database named in `DATABASE_URL` before applying migrations.

### 4. Start Redis

One local option is to run Redis in Docker:

```bash
docker run -d --name coding-platform-redis -p 127.0.0.1:6379:6379 redis:7-alpine
```

If Redis is already running, use its connection URL in `REDIS_URL`.

### 5. Apply database migrations

From the repository root:

```bash
alembic upgrade head
```

### 6. Start the FastAPI server

From the repository root:

```bash
fastapi dev main.py
```

The API will be available at:

- API root: http://localhost:8000
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

### 7. Start the judge worker

Open another terminal, activate the backend virtual environment, and run this from the repository root:

```bash
python -m app.workers.judge_worker
```

Keep this process running while submitting code. The worker consumes jobs from Redis and uses Docker to execute submitted programs.

### 8. Start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

The frontend uses `VITE_API_BASE_URL` to locate the backend. The provided `frontend/.env.example` points to `http://localhost:8000`. To override it, create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

## API Overview

The interactive Swagger documentation at `/docs` provides the request and response schemas.

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/users` | Register a user | Public |
| POST | `/users/login` | Log in and receive a JWT | Public |
| GET | `/users/me` | Get the current user's profile | Authenticated |
| GET | `/users` | List users | Authenticated |
| GET | `/problems` | List problems | Public |
| GET | `/problems/{problem_id}` | Get a problem | Public |
| POST | `/problems` | Create a problem with initial test cases | Admin |
| PATCH | `/problems/{problem_id}` | Update a problem | Admin |
| DELETE | `/problems/{problem_id}` | Delete a problem | Admin |
| POST | `/problems/{problem_id}/test_cases` | Add a test case | Admin |
| POST | `/submissions` | Submit code for judging | Authenticated |
| GET | `/submissions` | List the current user's submissions | Authenticated |
| GET | `/submissions/{submission_id}` | Get one of the current user's submissions | Authenticated |

### Authentication

Register using `POST /users`, then log in using `POST /users/login`. The login endpoint accepts OAuth2 form fields (`username` and `password`) and returns an access token.

Send the token to protected endpoints in this header:

```http
Authorization: Bearer <access_token>
```

Newly registered users receive the `user` role by default. Administrative problem-management endpoints require an account with the `admin` database role. There is no public admin-registration endpoint in the current implementation.

## Failed Job Management

The worker retries transient judging failures up to two times. Jobs that remain unsuccessful can be inspected and manually requeued.

List failed jobs:

```bash
python -m app.workers.failed_jobs list
```

Requeue a failed job using its RQ job ID:

```bash
python -m app.workers.failed_jobs requeue <job_id>
```

## Current Scope and Limitations

- Python is the execution runtime currently implemented by the judge. Although submissions contain a language field, additional language runtimes are not implemented.
- Output comparison trims leading and trailing whitespace.
- The execution-time metric includes Docker container startup and shutdown, not only the submitted program's runtime.
- The worker currently uses an RQ `SimpleWorker` configuration intended for local development. A production worker configuration has not been established.
- A complete production deployment setup for the API, worker, PostgreSQL, Redis, and Docker is not included.
- Backend dependency versions are not pinned in a root-level requirements file.
- Docker restrictions provide isolation controls, but the execution environment needs further security review and hardening before accepting untrusted code in a public production service.
- The current CORS configuration allows the local Vite development origins.

## Frontend Scripts

Run these commands from the `frontend/` directory:

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Database Migrations

Manage schema changes with Alembic. Apply migrations from the repository root:

```bash
alembic upgrade head
```

## Contributing

1. Fork the repository.
2. Create a branch for your change.
3. Keep changes focused and consistent with the existing layered structure.
4. Verify the affected functionality locally.
5. Open a pull request describing the change and how it was checked.

## License

No license file is currently included in this repository. Unless a license is added, reuse, modification, and redistribution permissions should not be assumed.

---

**Repository:** https://github.com/Yash-658/Python-Backend
