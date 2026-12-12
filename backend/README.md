# Backend

The Presupollo API: TypeScript on Node.js with Express 5. How it is layered: [docs/backend-architecture.md](../docs/backend-architecture.md).

Needs the Node version in `.nvmrc` (`nvm use`). Run everything from this folder.

```sh
npm install
npm run dev     # start the API, restarting on changes
```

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
