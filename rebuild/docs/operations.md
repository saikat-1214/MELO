# API, configuration and deployment

## Phase 1 API

| Method and route | Access | Meaning | Success |
|---|---|---|---|
| `GET /api/v1/health` | Public | FastAPI is responding | HTTP 200, `application/json`, `{"status":"ok"}` |

The health response has one required output value, the string `ok` in the `status` field. The endpoint takes no request body and performs no database queries. Uvicorn serves the interactive Swagger documentation at `/docs` and the machine-readable contract at `/openapi.json`. The React page shows a retry action after a non-success response, unexpected JSON or network failure.

## Local environment

The defaults work with an empty environment. Vite forwards `/api` calls to `http://127.0.0.1:8000`. The browser talks to the same origin that served the page, so local development needs no cross-origin permissions.

If port 8000 belongs to another application, run the following in terminal A from the backend directory.

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload
```

From the frontend directory in terminal B, set this process-scoped variable and restart Vite. In the direct health check, use port 8001. The browser still uses port 5173.

```powershell
$env:MELO_API_TARGET = 'http://127.0.0.1:8001'
npm.cmd run dev
```

To persist the setting, copy `frontend/.env.example` to `frontend/.env.local`, edit the target, and restart Vite. A value set in the terminal takes precedence. Put only the server's base URL in this field. Later, the database URL and JWT signing material will belong exclusively to the backend. Git ignores local environment files.

## Planned deployment in Phase 12

1. Build the frontend with the lockfile and TypeScript check. Serve the resulting `frontend/dist/` assets over HTTPS. For application routes added later, configure the web server to return the React entry page on direct navigation.
2. Route `/api/` on the same domain to the FastAPI service. Run Uvicorn without development reload. A split-origin deployment requires an explicit list of allowed frontend origins.
3. Supply backend secrets through the host's secret store. Restrict PostgreSQL network access to the API and release job. Use a limited application role and separate migration credentials.
4. Test backup restoration and migration compatibility before a release. Run Alembic once per deployment, then roll out the API and matching client build. Add a database readiness check when the database connection exists.
5. Verify authentication, privacy, activity capacity and the core user journeys against staging before production. Record the deployed revision, migration revision and rollback procedure.

The hosting provider, release commands and recovery targets will be chosen with the deployment environment. The runnable instructions for this phase are the local setup and tests in the [Windows guide](../README.md).
