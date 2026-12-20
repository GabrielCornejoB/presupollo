# Backend

The Presupollo API: TypeScript on Node.js with Express 5. How it is layered: [docs/backend-architecture.md](../docs/backend-architecture.md).

Needs the Node version in `.nvmrc` (`nvm use`). Run everything from this folder.

```sh
npm install
npm run dev     # start the API, restarting on changes
```

This runs the API on your machine, without Docker. To run it in its container, use `docker compose up` from the repo root ([README](../README.md#run-it-locally)). Both listen on port 3000, so run one at a time.

| Command         | Does                                                                  |
| --------------- | --------------------------------------------------------------------- |
| `npm run check` | Check formatting, lint (including the zone import rules) and types    |
| `npm run fix`   | Fix lint problems and format                                          |
| `npm test`      | Run the unit tests with coverage (`npm run test:watch` while working) |

## Configuration

Environment variables, all optional. Copy `.env.example` to `.env` to set them locally.

| Variable | Default | Meaning                 |
| -------- | ------- | ----------------------- |
| `PORT`   | `3000`  | Port the API listens on |

CI probe.
