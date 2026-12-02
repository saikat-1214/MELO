# Architecture and project layout

MELO connects people through shared interests and real-world activities. It has one browser client, one backend application and one relational database. Each can be developed and deployed independently. Feature modules inside the backend share a database transaction when an action affects more than one table.

| Layer | Owns | Tools |
|---|---|---|
| Presentation | Forms, navigation, progress, errors and rendering the API response | React, TypeScript, Vite, Tailwind and Fetch. Add React Router with the first app routes. |
| Application | Request validation, permissions, privacy, business rules, scoring and transactions | FastAPI, Pydantic and Python services. Add SQLAlchemy and Alembic in Phase 2. |
| Data | Durable records, relationships, uniqueness, indexes and transactional consistency | PostgreSQL. Only the API and migration process have database credentials. |

## Follow a request

**Working today.** The browser opens the page on port 5173. React calls `fetch('/api/v1/health')`. Vite forwards the HTTP request to FastAPI on port 8000. FastAPI returns a validated JSON object. React displays **API connected** when it reads the expected status. This check requires only the first two layers.

```text
Browser  →  Vite /api proxy  →  FastAPI health handler
Browser  ←  HTTP 200 + JSON  ←  {"status":"ok"}
```

**When participation is added.** React will submit a join request over HTTPS. FastAPI will identify the member from the access token, validate the input, check visibility and blocking rules, then ask the activity service to join. The service will lock the activity row, check capacity, write the participant status and notification in one SQLAlchemy transaction, and commit to PostgreSQL. FastAPI will return the caller's participation state. React will use that response to update the button. Alembic will apply versioned schema changes during releases.

**Smart Match.** A Python scoring function inside the backend will accept permitted activity or profile candidates and normalized features. The initial design weights rated interest overlap at 40%, compatible location at 25%, matching availability at 20% and preferences inferred from consented participation history at 15%. Each feature ranges from 0 to 1. Omit missing signals and divide by the total available weight. If there is no evidence, return an empty recommendation or an unranked discovery list. Exclude blocked users, private content outside the viewer's access and ended activities before scoring. Explanations should identify actual contributing signals that the viewer may see. Start with deterministic rules. Future training depends on sufficient consented data and an evaluation plan.

## Files in this phase

The tree starts at the extracted project folder, or at `rebuild/` in the repository. Generated dependencies, caches and build output stay local.

```text
MELO-phase1/
├── .gitignore
├── README.md
├── backend/
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py                 FastAPI entry point and health contract
│   └── tests/test_health.py
├── frontend/
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── vite.config.mjs             Local /api proxy
│   └── src/
│       ├── main.tsx                React entry point
│       ├── App.tsx                 Connection check and retry
│       └── styles.css
└── docs/
    ├── architecture.md
    ├── database.md
    └── operations.md
```

## Proposed additions through Phase 12

Each path below is relative to the same root. Add each directory together with its first implementation and tests. The current source tree above and these planned additions form the proposed project layout.

```text
backend/
  .env.example                     Database and auth variable names as needed
  alembic.ini
  migrations/
    env.py
    script.py.mako
    versions/                      Ordered, reviewed schema revisions
  app/
    api/router.py                  Compose versioned feature routes
    core/                          Settings, auth dependencies, rate limits
    db/                            ORM base, sessions and transaction boundaries
    modules/
      auth/                        Registration, login, session revocation
      profiles/                    Profile and privacy settings
      interests/                   Category catalogue and ratings
      activities/                  CRUD, search, participation and invitations
      social/                      People discovery and follows
      matching/                    Feature calculation, weights and explanations
      messaging/                   Conversations and messages
      notifications/               Recipient inbox
      safety/                      Reports and blocks
      admin/                       Role checks, moderation and statistics
  tests/                           Contract, permission and DB integration tests
frontend/
  public/                          Static assets as needed
  src/
    app/router.tsx                 Route map and protected layouts
    api/                           Typed Fetch client and response contracts
    components/                    Shared form, navigation and feedback controls
    features/
      landing/                     Landing page
      auth/                        Register and log in
      onboarding/                  Pick and rate interests
      home/                        Member dashboard
      activities/                  Explore, details, create and edit
      profiles/                    Member profile and connections
      matching/                    Smart Match
      notifications/               Notification inbox
      messaging/                   Conversation list and thread
      settings/                    Account and privacy settings
      admin/                       Moderation dashboard
  tests/                           Page and interaction tests
tests/e2e/                         Cross-layer acceptance tests
deploy/                            Container and hosting config with chosen target
docs/                              Update setup, schema, API and release guides
```

Within each backend feature, `routes.py` translates HTTP calls, `schemas.py` describes public input/output, `service.py` enforces the rules and `models.py` maps persistent records. Keep database-only details such as password hashes outside response schemas. Admin pages call routes that independently authorize the admin role. Frontend route guards help with navigation.
