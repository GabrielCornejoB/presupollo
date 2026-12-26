# Diagrams

The diagrams of the whole system, in Mermaid. There is one per topic, not one per endpoint: a flow is drawn only when it shows something the others don't.

| Diagram | Shows | Update it when |
|---|---|---|
| [components.md](components.md) | What runs where, and what talks to what | A service, a tool or an environment is added |
| [data-model.md](data-model.md) | The tables: **binding** | A table, column or relation changes |
| [target-data-model.md](target-data-model.md) | The tables later epics are heading toward: **not binding** | An epic approves tables, or a requirement changes them |
| [class-diagram-backend.md](class-diagram-backend.md) | The backend's models, and every class from the router to the DAO, grouped by layer | A class or its public methods change |
| [class-diagram-frontend.md](class-diagram-frontend.md) | The frontend's screens, components, hooks and API client, grouped by folder | A screen, route, component or hook is added |
| [request-flow.md](request-flow.md) | How any request crosses the backend, and how errors come back | A middleware or a layer changes |
| [example-flows.md](example-flows.md) | Two worked examples: a simple write and a delete that moves other records | One of those two flows changes |

**Approved comes before built.** An epic's design stories draw what was approved, so a diagram can show tables, classes or screens whose story isn't merged yet. The code shows what exists today. If a story builds something different, it updates the diagram in the same PR.
