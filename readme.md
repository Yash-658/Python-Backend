# Coding Platform: Online Programming Practice System

An automated, full-stack online programming practice and code evaluation platform. Built with a modular **FastAPI** back end, **PostgreSQL** persistence, **Redis/RQ** asynchronous job processing, **Docker** sandboxed execution, and a **React + TypeScript** front end.

## Overview

Evaluating untrusted user-submitted code requires strict isolation, deterministic resource bounds, and non-blocking request handling. The **Coding Platform** solves these challenges by decoupling API requests from code execution:

1. **Non-Blocking Submissions:** Users submit Python solutions via a REST API that immediately persists the submission (`pending`) and enqueues a judging job in Redis, returning `HTTP 202 Accepted`.

2. **Sandboxed Evaluation:** Dedicated background workers dequeue jobs and run user code against stored test cases inside ephemeral, hardened Docker containers (`python:3.12`) with strict CPU, memory, process, network, and timeout constraints.

3. **Reliability & Recovery:** Transient worker failures are automatically retried via RQ, exhausted retries trigger failure callbacks, and a built-in CLI tool allows operators to inspect and requeue failed jobs.

## Key Features

* **Authentication & Authorization:**

  * User registration with memory-hard **Argon2** password hashing (`pwdlib`).

  * Stateless **JWT (HS256)** bearer token authentication (`PyJWT`).

  * **Role-Based Access Control (RBAC)** separating regular learners from administrators, plus strict ownership checks on submission retrieval.

* **Problem & Test Case Management:**

  * Public problem catalogue with difficulty tags and detailed problem statements.

  * Admin-protected CRUD endpoints for creating/updating problems and managing hidden input/expected-output test cases.

* **Asynchronous Judging Pipeline:**

  * Decoupled request/execution flow powered by **Redis** and **RQ (Redis Queue)**.

  * Automatic job retries (configured to 2 retries) with failure callbacks (`judge_error`) and CLI-based failed-job inspection/requeueing.

* **Defense-in-Depth Docker Sandbox:**

  * Every test case runs in an isolated `python:3.12` container with disabled networking, read-only root filesystem, dropped Linux capabilities, `no-new-privileges`, and strict resource quotas.

* **Verdicts & Telemetry:**

  * Evaluates submissions into clear verdicts: `accepted`, `wrong_answer`, `runtime_error`, `time_limit_exceeded`, `no_test_cases`, and `judge_error`.

  * Records passed/total test case counts, aggregated execution time, and peak resident set size (RSS) memory usage.

* **Interactive API Documentation:**

  * Auto-generated OpenAPI / Swagger UI available at `/docs`.

## System Architecture

![System Architecture](./architecture.svg)

### Sandbox Security Controls

Each test case executes inside a container configured with the following constraints:

| Control | Configuration | Purpose | 
| ----- | ----- | ----- | 
| **Network** | `--network none` | Blocks all external/internal network access | 
| **Memory Limit** | `128 MB` | Prevents memory exhaustion attacks | 
| **CPU Quota** | `0.5 CPU` | Bounds CPU consumption per execution | 
| **Filesystem** | Read-only root FS | Prevents container tampering or disk abuse | 
| **Capabilities** | All Linux capabilities dropped | Minimizes kernel attack surface | 
| **Privileges** | `no-new-privileges` | Blocks privilege escalation inside the container | 
| **Process Limit** | `64 PIDs` | Mitigates fork bombs and process spawning abuse | 
| **Mounts** | Read-only bind mounts | Protects submitted source code and runner scripts | 
| **Timeout** | `3 seconds` | Terminates and forcibly removes non-terminating containers | 

## Tech Stack

* **Back End:** Python 3.12, FastAPI, Pydantic, Uvicorn

* **Database & ORM:** PostgreSQL, SQLAlchemy, Alembic

* **Security:** `pwdlib` (Argon2), `PyJWT` (HS256)

* **Queue & Worker:** Redis, RQ (Redis Queue)

* **Execution Sandbox:** Docker Engine (`python:3.12` official image)

* **Front End:** React, TypeScript

## Database Schema

The PostgreSQL database consists of four core relational tables managed via Alembic migrations:

* **`users`**: `id`, `username` (unique), `email` (unique), `password_hash`, `role` (`user` / `admin`)

* **`problems`**: `id`, `title`, `description`, `difficulty`

* **`test_cases`**: `id`, `problem_id` (FK), `input_data`, `expected_output`

* **`submissions`**: `id`, `user_id` (FK), `problem_id` (FK), `source_code`, `language`, `status`, `error_message`, `created_at`, `passed_cases`, `total_cases`, `execution_time`, `memory_usage`

## Getting Started

### Prerequisites

Ensure the following tools are installed and running on your machine:

* **Python 3.12+**

* **Node.js & npm** (for the front end)

* **PostgreSQL**

* **Redis**

* **Docker Engine**

* **Git**

Pull the required Python sandbox image before running submissions:

```bash
docker pull python:3.12
```

### 1. Clone the Repository

```bash
git clone https://github.com/Yash-658/Python-Backend.git
cd Python-Backend
```

### 2. Set Up the Python Environment

```bash
python -m venv venv

# On Windows:
venv\Scripts\activate

# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory and configure your local service credentials (adjust variable names to match `app/config.py` or `.env.example` if present):

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/coding_platform
REDIS_URL=redis://localhost:6379/0
JWT_SECRET_KEY=your-super-secret-jwt-key
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
DOCKER_IMAGE=python:3.12
```

### 4. Initialize the Database

Create the target database in PostgreSQL, then run Alembic migrations to build the schema:

```bash
alembic upgrade head
```

### 5. Start the API Server

Launch the FastAPI application using Uvicorn (replace `app.main:app` with your application entry module if different):

```bash
uvicorn app.main:app --reload
```

Once running, access the interactive Swagger API documentation at:
`http://127.0.0.1:8000/docs`

### 6. Start the Background Worker

In a separate terminal with the virtual environment activated, start the RQ worker process to handle queued submissions:

```bash
# Using the project's worker entry point (Windows/Local) or standard RQ worker (Linux):
rq worker
```

*(Note: If your repository includes a custom Windows-compatible worker script, run that script directly via `python <worker_script>.py`.)*

### 7. Start the Front End (If included in workspace)

```bash
npm install
npm run dev
```

## API Overview

| Resource | Method | Access | Description | 
| ----- | ----- | ----- | ----- | 
| **Users** | `POST` | Public | Register a new user account | 
| **Auth** | `POST` | Public | Authenticate credentials and receive a JWT access token | 
| **Users** | `GET / PATCH / DELETE` | Admin | Administrative user management | 
| **Problems** | `GET` | Public | List all problems or retrieve problem details | 
| **Problems** | `POST / PUT / DELETE` | Admin | Create, update, or delete problems (with optional initial test cases) | 
| **Test Cases** | `POST / PUT / DELETE` | Admin | Add, update, or remove test cases for a problem | 
| **Submissions** | `POST` | Authenticated | Submit source code (`202 Accepted`, queued for judging) | 
| **Submissions** | `GET` | Authenticated | List current user's submissions or fetch a specific submission by ID | 

## Judging Verdicts & States

| Status / Verdict | Description | 
| ----- | ----- | 
| `pending` | Submission saved in PostgreSQL and queued in Redis | 
| `judging` | Worker has picked up the job and is running test cases | 
| `accepted` | Code passed all test cases within time and memory limits | 
| `wrong_answer` | Trimmed standard output did not match expected output | 
| `runtime_error` | Process exited with a non-zero exit code | 
| `time_limit_exceeded` | Execution exceeded the 3-second timeout | 
| `no_test_cases` | Target problem has no configured test cases | 
| `judge_error` | Internal worker/sandbox failure after exhausting retries | 

## Notes & Known Limitations

* **Supported Language:** The initial release supports **Python 3.12**; the execution layer is modularized to support additional compiled/interpreted language adapters in the future.

* **Metric Scope:** Execution time reflects total container invocation wall-clock time (including container startup/teardown), and memory usage reflects the peak RSS of the Python child process.

* **Whitespace Normalization:** Leading and trailing whitespace is stripped before comparing actual and expected outputs.

* **OS Considerations:** Local development worker scripts target Windows compatibility; production deployments should run standard RQ workers on a Linux host.

## Authors & Acknowledgements

* **Yash Raghuwanshi** (`EN23CS3011153`)

* **Chavvi Raghuvanshi** (`EN23EL301028`)

* **Project Guide:** Prof. Diptanshu Pandya — Department of Computer Science & Engineering, Medicaps University, Indore