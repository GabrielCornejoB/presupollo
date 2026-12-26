# Diagrams

The diagrams of the whole system, in Mermaid. There is one per topic, not one per endpoint: a flow is drawn only when it shows something the others don't.

| Diagram | Shows | Update it when |
|---|---|---|
| [components.md](components.md) | What runs where, and what talks to what | A service, a tool or an environment is added |
| [data-model.md](data-model.md) | The tables, with their constraints and rules: **binding** | A table, column, relation or rule changes |
| [target-data-model.md](target-data-model.md) | The tables later epics are heading toward, with notes on what is open: **not binding** | An epic approves tables, or a requirement changes them |
| [class-diagram-backend.md](class-diagram-backend.md) | The backend's models, and every class from the router to the DAO, grouped by layer | A class or its public methods change |
| [class-diagram-frontend.md](class-diagram-frontend.md) | The frontend's screens, components, hooks and API client, grouped by folder | A screen, route, component or hook is added |
| [request-flow.md](request-flow.md) | How any request crosses the backend, and how errors come back | A middleware or a layer changes |
| [example-flows.md](example-flows.md) | Two worked examples: a simple write and a delete that moves other records | One of those two flows changes |

**Design comes before code.** An epic's design stories draw what will be built, and the feature stories follow the approved diagrams. So a diagram can show tables, classes or components whose story isn't merged yet. The code shows what exists today. If a story builds something different, it updates the diagram in the same PR.

**The frontend class diagram starts from the mockups.** Before drawing it, compare the mockups of every screen in the epic, on phone and desktop, to see what they share and what is independent. What looks and works nearly the same is drawn once and shared; what is very different gets its own screen or component. When creating and editing share a screen is in [frontend-architecture.md](../frontend-architecture.md#when-to-add-a-file).
