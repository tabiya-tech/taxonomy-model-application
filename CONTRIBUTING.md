# Contributing to the Taxonomy Model App

Thank you for your interest in contributing to the **Taxonomy Model App**! Whether you're reporting a bug, improving documentation, writing tests, or contributing code, your help is always welcome.

By participating in this project, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to Contribute

You don't need to write code to make a meaningful contribution:

- **Report bugs:** Let us know when something isn't working as expected.
- **Suggest improvements:** Share ideas for new features, UX improvements, or better workflows.
- **Improve documentation:** Fix typos, clarify setup steps, or expand guides.
- **Write tests or code:** Fix issues, improve test coverage, or build new features.

## Reporting Bugs & Suggesting Ideas

**Found a security vulnerability?** Please don't open a public issue. Report it privately as described in our [Security Policy](SECURITY.md).

Before opening a new issue, please do a quick search of [existing GitHub issues](https://github.com/tabiya-tech/taxonomy-model-application/issues) to see if it has already been raised.

- **For bugs:** Include what you did, what you expected to happen, what actually happened, and any relevant logs or screenshots.
- **For feature ideas:** Describe the problem you're trying to solve and how the idea would help the people who explore and edit taxonomies, or developers.

If you're planning a large change, opening an issue first is a great way to align on the approach before spending time writing code.

## Making a Code Contribution

1. **Fork and branch**
   Fork the repository, clone your fork locally, and create a new branch from `main`:

   ```bash
   git checkout -b my-short-branch-name
   ```

2. **Set up your local environment**
   - **Commit message hook:** every commit message must follow our [commit message convention](#commit-messages-and-pull-request-titles). The repository's `commit-msg` hook checks each commit and rejects messages that don't follow it. It needs only Python 3.9+, and you don't have to install anything:
     - `./run-before-merge.sh` (step 4) turns it on the first time you run it. To have your commits checked from the start, turn it on yourself now:

       ```bash
       git config core.hooksPath .githooks
       ```

     This setting replaces `.git/hooks`, so any hooks you keep there stop running.
   - **Secret scanning hook:** the same setting turns on the repository's `pre-commit` hook, which scans the staged changes with [gitleaks](https://github.com/gitleaks/gitleaks) and rejects a commit that contains a secret, e.g. an API key or a cloud credential. It needs gitleaks 8.25.0 or later, e.g. `brew install gitleaks` (see [installing](https://github.com/gitleaks/gitleaks#installing)). Without gitleaks you can't commit while the hooks are on.
     - A false positive is silenced in [.gitleaks.toml](.gitleaks.toml), or by adding its fingerprint to [.gitleaksignore](.gitleaksignore).
     - Never bypass the hook with `--no-verify` to commit a real secret: a secret that was committed must be rotated, even if the commit is removed later.
     - To scan the whole history, run `gitleaks git` at the repository root.
   - **Subprojects:** install [Node.js](https://nodejs.org), the version in [.nvmrc](.nvmrc) (`nvm use` picks it up), and [Yarn ^1.22](https://classic.yarnpkg.com/en/). Then follow the README of the subproject you're working on:
     - [api-specifications/readme.md](api-specifications/readme.md)
     - [backend/README.md](backend/README.md)
     - [frontend/README.md](frontend/README.md)
     - [locales/README.md](locales/README.md)
     - [iac/README.md](iac/README.md)

3. **Make your changes**
   Keep pull requests focused on one change at a time so they are easier to review.

4. **Run the checks**
   Before opening a pull request, run the pre-merge script from the repository root in a bash-compatible terminal (Linux, macOS, or Cygwin; Windows cmd and PowerShell are not supported):

   ```bash
   ./run-before-merge.sh
   ```

   The script asks which subproject to check, and then checks its formatting and linting, builds it, and runs its tests. It also turns on the repository's hooks from step 2 if they aren't on yet. `All` runs the API specifications, the frontend, the backend and SonarCloud; run `Locales` on its own when you change `locales/`. `SonarCloud`, also part of `All`, needs a token, see [Code quality](#code-quality).

   When you change the commit message hook, run its tests with `python3 -m unittest discover -s .githooks`.

5. **Open a Pull Request**
   Push your branch to your fork and open a pull request targeting `main`. Briefly explain what changed and why, and reference any related GitHub issue (for example, `Closes #123`) or Jira ticket (for example, `CORE-123`).

## Code Style & Testing

- **Formatting:** formatted with [Prettier](https://prettier.io/), configured in [@tabiya/prettier-config](@tabiya/prettier-config/.prettierrc.json). Run `yarn format` in the subproject to auto-format.
- **Linting:** checked with [ESLint](https://eslint.org/), with no warnings allowed. Run `yarn lint` in the subproject.
- **Tests:** we aim for 100% code coverage. See our [testing guidelines](testing-guidelines.md) (BDD style), [log assertion guidelines](log-assertions-guidelines.md) and [snapshot testing guidelines](snapshot-testing-guidelines.md).
- **UI:** see the [UI guidelines](frontend/ui-guidelines.md) before you work on the frontend.

*(Tip: if you use IntelliJ IDEA, restart the IDE after changing the Prettier configuration.)*

### Code Quality

We aim to achieve the following metrics on [SonarCloud](https://sonarcloud.io/summary/new_code?id=tabiya-tech_taxonomy-model-application):

- **Code Coverage**: 100%
- **Bugs**: 0
- **Security Rating**: A
- **Reliability Rating**: A
- **Maintainability Rating**: A
- **Security Hotspots Reviewed**: 100%

To run the SonarCloud analysis locally:

1. Set the `SONAR_TOKEN` environment variable to your SonarCloud token.
2. Install the `sonar-scanner` CLI tool by running `yarn install` at the root of the repository.
3. Run `yarn run sonar:local`.


## Commit Messages and Pull Request Titles

Both your **commit messages** and your **pull request title** must follow [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/):

```text
<type>(<optional scope>): <description>
```

- **Commit messages:** the first line (the subject) of every commit follows this format. If the change needs more explanation, add a body after a blank line. The [`commit-msg` hook](#making-a-code-contribution) checks this as you commit. It accepts messages that git writes for you, such as merge commits, `Revert "…"` and `fixup!`.
- **Pull request titles:** we use **Squash and merge** on `main`, so **your pull request title becomes the commit message on `main`**. The **Validate PR title** check enforces the format on every pull request. You don't need to squash your commits yourself.

For breaking changes, add `!` before the colon (e.g., `feat(backend)!: change the GET /models response format`) and explain the migration under `BREAKING CHANGE:` in the commit body and the PR description.

### Allowed Types

| Type | When to use | Example |
| --- | --- | --- |
| `feat` | A new user-facing or API feature | `feat(backend): add batch export endpoint` |
| `fix` | A bug fix | `fix(frontend): keep the search filter after a reload` |
| `docs` | Documentation-only changes | `docs: clarify the integration tests in README` |
| `refactor` | Code restructuring without behavior changes | `refactor(backend): simplify the occupation repository` |
| `perf` | Performance improvements | `perf(frontend): memoize the models table` |
| `test` | Adding or updating tests | `test(api-specifications): cover the model info schema` |
| `build` | Build system, packaging, or dependency updates | `build(deps): bump mongoose` |
| `ci` | CI/CD workflow changes | `ci: run the commit-msg hook tests` |
| `chore` | Maintenance tasks outside app code and tests | `chore: update .gitignore` |
| `style` | Formatting or whitespace-only changes | `style(frontend): format components with Prettier` |
| `revert` | Reverting a previous commit | `revert: feat(backend): add batch export endpoint` |

### Quick Rules

- **Scope** (optional): lowercase only (e.g., `frontend`, `backend`, `api-specifications`, `locales`, `iac`, `import`, `export`, `deps`, `ci`, `docs`).
- **Description:** start with a lowercase letter (or digit), use imperative mood (`add`, `fix`, not `added`/`fixes`), and do not end with a period (`.`).
- **Length:** aim for 72 characters or fewer (100 characters max).
- **Jira ticket (optional):** if your change corresponds to a Jira ticket, you can include the key in parentheses at the end of the commit subject or PR title (for example, `fix(frontend): use DM Sans across the app (CORE-930)`).

If the **Validate PR title** check fails, simply click **Edit** next to your PR title on GitHub and save. The check re-runs automatically with no need to force-push.

To check a title before opening your PR, run the same validator the check uses ([.githooks/commit-msg](.githooks/commit-msg)):

```bash
python3 .githooks/commit-msg --title="feat(backend): add batch export endpoint"
```

## License

By contributing to the Taxonomy Model App, you agree that your contributions will be licensed under the project's [MIT License](LICENSE).
