# Agent Instructions

Monorepo of independent TypeScript subprojects, each with its own `package.json`, `yarn.lock` and README covering setup. There are no Yarn workspaces. The human contributor guide is [CONTRIBUTING.md](CONTRIBUTING.md).

| Directory | What it is | Tooling |
| --- | --- | --- |
| `api-specifications/` | JSON schemas and types of the REST API, shared by the other subprojects | TypeScript, Jest |
| `backend/` | REST API and async tasks (import, export, embeddings), deployed as AWS Lambda functions | TypeScript, Mongoose (MongoDB), Jest, esbuild |
| `frontend/` | Web app | React, MUI, Storybook, Jest |
| `locales/` | Locales available in the app (`public/locales.json`) and their tests | TypeScript, Jest |
| `iac/` | AWS infrastructure, one stack per directory | Pulumi (TypeScript) |
| `pipeline/` | Scripts used by the GitHub Actions workflows | Bash, Node.js |
| `data-sets/` | Sample taxonomy data in CSV | |
| `@tabiya/prettier-config/` | Shared Prettier configuration | |
| `.githooks/` | Secret scanning (`pre-commit`), and the Conventional Commits validator (`commit-msg`) with its regression tests | gitleaks, Python 3.9+ (stdlib only) |

Use the Node.js version in `.nvmrc` and Yarn 1. `yarn install` in `backend/`, `frontend/` or `locales/` also compiles `api-specifications/` and links it (`yarn link`), so run it again after you change `api-specifications/`.

## Checks

Run these from the directory of each subproject you changed. They match CI (`.github/workflows/build*.yml`).

`api-specifications/`:

```bash
yarn format:check   # fix with: yarn format
yarn lint
yarn compile
yarn test
```

`backend/`:

```bash
yarn format:check   # fix with: yarn format
yarn lint
yarn build
yarn test
yarn test:integration
yarn generate:openapi && yarn generate:swagger && yarn generate:redoc   # needs the build
```

`frontend/`:

```bash
yarn format:check   # fix with: yarn format
yarn lint
yarn build
yarn test
yarn build-storybook && yarn test:accessibility
```

`locales/`:

```bash
yarn lint
yarn test
```

`iac/` has no checks in CI. Type check the stack you changed, and leave `yarn preview` to a person with access.

`.githooks/`, from the root of the repository:

```bash
python3 -m unittest discover -s .githooks
```

## Tests

- Add or update tests for code you change, aiming for 100% coverage. Follow [testing-guidelines.md](testing-guidelines.md) (BDD style), [log-assertions-guidelines.md](log-assertions-guidelines.md) and [snapshot-testing-guidelines.md](snapshot-testing-guidelines.md).
- Don't run `test:smoke` or `test:e2e` unless asked. They run against a deployed environment.
- For frontend work, follow [frontend/ui-guidelines.md](frontend/ui-guidelines.md).

## Boundaries

- Never commit secrets, `.env` files, `frontend/public/data/env.js` or credentials.
- Never run `pulumi up`, put `[pulumi up]` in a commit message, or push a version tag unless asked. The last two deploy, see [deployment-guidelines.md](deployment-guidelines.md).
- Never run a database migration (`yarn migrate:up`, `yarn migrate:down`) or `yarn create:vector-index` unless asked. No pipeline runs them, see [Data migrations](backend/README.md#data-migrations).
- Keep each pull request to one task, targeting `main`.
- If the `commit-msg` or `pre-commit` hook rejects a commit, fix the cause instead of using `git commit --no-verify`.

## Commit messages and pull request titles

Commit subjects and PR titles both follow [Conventional Commits](https://www.conventionalcommits.org/): `<type>(<optional scope>): <description>`. PRs are squash-merged, so the PR title becomes the commit message on `main`. The `.githooks/commit-msg` hook checks commits, and `.github/workflows/pr-title.yml` runs the same script on PR titles. To check a title before opening a PR, run `python3 .githooks/commit-msg --title="<title>"`.

- Types: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `style`, `revert`
- Scope: optional and lowercase, e.g. `backend`, `frontend`, `api-specifications`, `locales`, `iac`, `deps`
- Description: imperative, starts with a lowercase letter or digit, no trailing period. Aim for ≤72 characters in total (hard limit 100).
- Reference the Jira key at the end of the subject or title, e.g. `fix(frontend): use DM Sans across the app (CORE-930)`, or `Closes #123` in the PR description.
- Breaking change: add `!` before `:` and explain the migration under `BREAKING CHANGE:` in the commit body and PR description.
