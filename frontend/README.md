# Frontend

The Presupollo web UI: React and TypeScript, built with Vite into static files. Routing is TanStack Router, with routes defined in `src/app/router.tsx`. Server data is fetched with TanStack Query through the typed client in `src/api/`. How the code is organized: [docs/frontend-architecture.md](../docs/frontend-architecture.md).

Needs the Node version in `.nvmrc` (`nvm use`). Run everything from this folder.

```sh
npm install
npm run dev     # start the dev server
```

The dev server proxies `/api` to the API on `localhost:3000`; see the [README](../README.md#run-it-locally) for how to start it.

| Command                | Does                                                                             |
| ---------------------- | -------------------------------------------------------------------------------- |
| `npm run check`        | Check formatting, lint and types                                                 |
| `npm run fix`          | Fix lint problems and format                                                     |
| `npm test`             | Run the unit tests with coverage (`npm run test:watch` while working)            |
| `npm run build`        | Build the static bundle into `dist/` (`npm run preview` serves it)               |
| `npm run generate:api` | Regenerate `src/api/schema.d.ts` from `docs/api/openapi.yaml`; commit the result |

## UI components

[shadcn/ui](https://ui.shadcn.com) on [Base UI](https://base-ui.com), styled with Tailwind CSS. Add a component when a feature needs it, then format it:

```sh
npx shadcn add <name>
npm run fix
```

The added files in `src/components/ui/` are our code and can be changed. Theme colors, radius and fonts are CSS variables in `src/index.css`.

## Configuration

Environment variables, read at build time. They end up in the public bundle, so never put secrets in them. Copy `.env.example` to `.env` to set them locally.

| Variable            | Default   | Meaning          |
| ------------------- | --------- | ---------------- |
| `VITE_API_BASE_URL` | `/api/v1` | Where the API is |
