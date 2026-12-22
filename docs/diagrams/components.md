# Components

What runs locally, and how the pieces reach each other.

```mermaid
flowchart LR
  subgraph browser [Browser]
    UI[Web UI<br/>React + Vite<br/>TanStack Router + Query]
  end
  subgraph dev [Vite dev server]
    PROXY["/api proxy"]
  end
  subgraph compose [docker compose]
    MIG[migrate<br/>one-shot container]
    API[api container<br/>Node.js + Express 5]
    DB[(SQLite file<br/>on a Docker volume)]
  end
  CONTRACT[[docs/api/openapi.yaml]]
  UI -->|HTTP/JSON, openapi-fetch| PROXY -->|localhost:3000| API
  API -->|Drizzle ORM| DB
  MIG -->|migrations + seed| DB
  CONTRACT -. generated types .-> UI
  CONTRACT -. generated types + request validation .-> API
```

- `migrate` must finish before `api` starts ([decisions/016](../decisions/016-migrations-as-a-separate-step.md)).
- The frontend is never a container ([decisions/007](../decisions/007-frontend-hosting.md)).
- CI runs apart from all this and deploys nothing ([ci-and-testing.md](../ci-and-testing.md#ci)).

> **Pending (E8):** the cloud infrastructure: hosting for the API, the database file and the static UI, for pre-prod and prod (DEP-1, DEP-7). It gets its own diagram here once decided.
