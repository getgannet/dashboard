# Contributing to Gannet Dashboard

Gannet Dashboard is the web interface for Gannet. Bug fixes, tests, accessibility improvements, and UI work are welcome.

Gannet is not affiliated with NetBird GmbH. Do not use NetBird's issue tracker, discussions, support channels, or security reporting channels for Gannet. If you also want to send a change upstream, do that in the NetBird repository under its own rules.

## Before you start

- Search existing issues and pull requests first.
- For a substantial feature or a change to authentication, permissions, license handling, or the management API contract, open an issue to agree on the approach before writing code.
- Do not report security vulnerabilities in a public issue. See [SECURITY.md](SECURITY.md).

## High-risk areas

Discuss the design in an issue before writing code for changes to:

- authentication, authorization, or license detection
- the API contract with the Gannet management service
- shared components, visual design, and navigation behavior
- build, packaging, or deployment configuration
- onboarding and account setup flows

Most bug fixes, internal refactors, documentation, and tests do not need a design discussion, but substantial work should still be visible in an issue.

## Workflow

Changes reach `main` only through pull requests. Do not push directly to `main`.

1. Fork the repository, or create a topic branch from `main` if you have write access.
2. Make the smallest change that solves the problem.
3. Add or update tests.
4. Run the relevant checks.
5. Open a pull request against `main`.
6. Keep the pull request focused on one purpose.

Pull requests are squash merged, and the branch is deleted after merge. PR titles use the `[scope] Subject` form, for example:

    [peers] Show pending approval state
    [settings] Clarify license status

The squash commit uses the PR title and body. Explain why the change is needed in the body. Do not add tool-attribution trailers.

## Development

Gannet Dashboard requires Node.js 24 or newer.

1. Run `npm ci`.
2. Copy `config.json` to `.local-config.json` and replace the placeholders with your server and identity provider values.
3. Run `npm run dev` to start the development server on port 3000.

Before opening a pull request, run:

    npm run lint
    npx tsc --noEmit
    npm run test:unit
    npm run build

For UI changes, run `npm run test:visual` and include any intended visual changes. The end-to-end suite needs the Docker environment from `npm run test:setup`. [AGENTS.md](AGENTS.md) contains the detailed component, testing, and visual regression guidance.

## Licensing and provenance

Gannet Dashboard is licensed under the GNU Affero General Public License version 3.0. See [LICENSE](LICENSE). By submitting a contribution, you agree that it is licensed under AGPLv3. No separate contributor license agreement is required.

- Do not copy proprietary NetBird source code, leaked material, or commercial binaries into Gannet.
- Do not remove or bypass commercial license checks in proprietary NetBird distributions.
- Implement additional functionality from public specifications, documentation, open-source code, and original designs.
- Record the source, commit, and license of any external code you add.
- Preserve upstream copyright and license notices.

AI-assisted contributions are allowed. The person opening the pull request remains responsible for understanding the change, verifying the tests, and confirming its provenance.

## Conduct

All participation is covered by the [Code of Conduct](CODE_OF_CONDUCT.md).
