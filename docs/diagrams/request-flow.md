# Request flow

Every request to the API takes this path, whatever the endpoint. The order is set in `backend/src/in/http/routers/app.ts`, and each class's job is in [backend-architecture.md](../backend-architecture.md#class-responsibilities).

```mermaid
flowchart TD
  REQ([HTTP request]) --> JSON[JSON body parser]
  JSON --> VAL[Request validator<br/>checks it against openapi.yaml]
  VAL --> ROUTER[Router]
  ROUTER --> HANDLER[Handler<br/>HTTP to domain and back]
  HANDLER --> UC[Use case<br/>business rules]
  UC --> REPO[Repository adapter<br/>transactions, mapping]
  REPO --> DAO[DAO<br/>queries]
  DAO --> DB[(SQLite)]
  HANDLER --> OK([2xx JSON])

  JSON -. malformed JSON .-> EH
  VAL -. doesn't match the contract,<br/>unknown path or method .-> EH
  ROUTER -. no route matched .-> NF[Not found middleware]
  NF -.-> EH
  HANDLER -. anything thrown from here down .-> EH
  EH[Error handler middleware] --> PM[Problem mapper<br/>picks the error type and<br/>translates its texts]
  PM --> PR[Problem responder]
  PR --> ERR([4xx or 5xx problem+json])
```

Solid arrows are the normal path and dotted ones are errors.

- **`/docs` is not in this flow.** Locally, the page to try the API is mounted before everything else, because it isn't part of the API ([decisions/031](../decisions/031-api-docs-page.md)).
- **Nothing catches errors on the way.** Handlers have no `try`/`catch`; Express 5 sends whatever is thrown to the error handler.
- **Which error comes out:**

  | Thrown | Answer |
  |---|---|
  | A domain error, such as `NotFoundError` | Its own type and status |
  | A 4xx from Express or the validator | `NOT_FOUND` for an unknown path or method, `VALIDATION_ERROR` for the rest |
  | Anything else | `INTERNAL_ERROR`, with no internals |

- **Logs:** every 5xx is logged with its cause.
- **Language:** the error handler negotiates it from `Accept-Language` ([decisions/010](../decisions/010-error-message-language.md)).
