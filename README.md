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
| `yarn cdk deploy <stack> --profile <profile>` | Deploy one stack |

## Releasing

PRs are squash-merged, and the title decides the release: `feat` cuts a minor
version, `fix` a patch, and anything else none.

Each release is deployed by `.github/workflows/release.yml` once it is approved
in the `production` environment. It deploys `DistributionStack`, uploads the
site and clears the CloudFront cache. A change under `infra/` is only deployed
when its title cuts a release.

`GitHubDeployStack` holds the role that the workflow uses. It is deployed by
hand.
