# Dumbo Rumps

A one-page site inspired by the Kruger National Park, built with React and
Vite. The AWS stack that hosts it is in [`infra/`](infra/).

## Site

Use the Node version in `.nvmrc`.

| Command | What it does |
|---|---|
| `yarn start` | Dev server on http://localhost:3000 |
| `yarn test` | Run the tests once |
| `yarn lint` | Lint `src/` |
| `yarn build` | Type-check and build to `build/` |
| `yarn preview` | Serve the built site |

## Infrastructure

Run these from `infra/`.

| Command | What it does |
|---|---|
| `yarn test` | Test the stack |
| `yarn cdk diff --profile <profile>` | Compare with what is deployed |
| `yarn cdk deploy --profile <profile>` | Deploy the stack |

Nothing deploys automatically yet.
