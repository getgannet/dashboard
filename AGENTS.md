# Gannet Dashboard Agent Guidelines

Gannet Dashboard is an independent, community-driven fork of the NetBird
Dashboard. This file keeps the upstream technical guidance because Gannet
Dashboard shares the code. The Gannet rules below take precedence over the
upstream process and deployment instructions later in this file.

## Gannet rules

### Repository model

- `main` is Gannet Dashboard development and the default branch.
- Changes reach `main` only through pull requests. PRs are squash merged, and
  direct pushes to `main` are disabled.
- `netbird` is an unmodified mirror of upstream `netbirdio/dashboard` `main`.
- `upstream` is the upstream remote. Fetch from it; never push to it.
- Do not rewrite the history of `main` or `netbird`.
- Keep divergence small. Prefer new files and components over edits to shared
  upstream code so that upstream merges stay clean.
- Update the `netbird` branch and `NOTICE.md` when syncing from upstream. Sync
  to `main` through a pull request.
- PR checks live in `.github/workflows`. Inherited NetBird workflows are
  disabled under `.github/workflows-disabled/`; do not restore image build,
  deploy, sync, test, or certification jobs without a Gannet-specific review,
  and do not add dependency automation without review.

### Licensing and provenance

- Gannet Dashboard is licensed under AGPLv3. Preserve upstream copyright and
  license notices.
- Use only appropriately licensed source code. Record the provenance of
  external code, including its repository, commit, and license.
- Do not use proprietary NetBird source code, leaked material, or commercial
  binaries as implementation references.
- Implement additional functionality independently from public specifications,
  documentation, open-source code, and original designs.
- Do not remove or bypass commercial license checks in proprietary NetBird
  distributions. Gannet Dashboard functionality must be implemented in this
  repository or the Gannet server repository.
- Do not imply affiliation with or endorsement by NetBird GmbH.

### Upstream process

The NetBird-specific issue, discussion, pull request, review-bot, and
deployment instructions later in this file do not apply to Gannet Dashboard.
Do not open issues, discussions, pull requests, or reviews in NetBird
repositories on Gannet's behalf unless the owner explicitly asks for an
upstream contribution. Do not use NetBird's issue tracker, email, or security
reporting channels for Gannet.

Gannet's public policies are in `CONTRIBUTING.md`, `SUPPORT.md`, `SECURITY.md`,
and `CODE_OF_CONDUCT.md`. PR titles and commit subjects use the `[scope]
Subject` style. Pull requests are squash merged, and the squash commit uses the
PR title and body. Do not add tool attribution trailers.

## Working on the dashboard

Guidance for anyone, human or AI agent, changing this codebase. Folder-level
guides go deeper: `e2e/CLAUDE.md`, `.storybook/visual-regression/CLAUDE.md`,
`src/modules/control-center/CLAUDE.md`.

## Reuse before you build

Every new component is one more place to update when the design or behaviour
changes, and one more place for the two copies to drift apart. Before writing
UI code:

1. **Search first.** Look in `src/components/` (shared building blocks),
   `src/components/ui/` (small composed pieces) and the `src/modules/` of
   pages that do something similar. Most of what a page needs already exists
   somewhere: tables, filters, selectors, badges, modals, empty states.
2. **Look at how other pages solve it.** Copy the pattern, not the code: if
   the peers page and the groups page both filter a table, a third table
   should filter the same way, with the same components.
3. **Prefer, in this order:**
   1. use an existing component as it is;
   2. extend it: add a prop or a `cva` variant;
   3. extract a shared component from the places that already repeat it;
   4. only then write a new one.
4. **Extend without breaking callers.** A new prop is optional and its
   default keeps today's behaviour and look, so every existing caller renders
   exactly as before. The visual regression check proves that (see below).
5. **Don't restyle shared components at the call site.** Passing colour,
   border or background classes through `className` to override a shared
   component creates a one-off that the next design change misses. If a
   component needs a different look, give it a variant.
6. **Keep logic out of components.** Data shaping, validation and
   permission rules go in plain functions or hooks outside the component
   body, where unit tests can reach them. They can stay in the same file
   until something else needs them (see below).

## Files and names

Follow the surrounding code; it is the convention.

- **Extract only when needed:** once another file uses it, or the file
  gets hard to follow, usually past about 300 lines.
- **Name related files after their parent** so they sort together.
- **Keep tests and stories next to their file.**
- **Name things like their neighbours.**

## Keep the tests in step

A change is done when the tests describe the new behaviour, not when the old
ones still pass. Update the suites the change touches, in the same change.

| Suite | Lives in | Covers | Run |
| --- | --- | --- | --- |
| Unit (Vitest) | `*.test.ts(x)` next to the code | Pure logic, hooks, small components | `npm run test:unit` |
| End-to-end (Playwright) | `e2e/tests/*.spec.ts` | User flows against a real backend | `npm run test`, see `e2e/CLAUDE.md` |
| Stories + visual regression | `*.stories.tsx` next to the component or page | How every component and page looks, including open menus and modals | `npm run test:visual` |

When you:

- **change logic** (helpers, hooks, validation, permission checks): update
  the unit tests that cover it, and add new ones where they earn their place
  (see below);
- **add or change a user flow** (create, edit, delete, navigation): add or
  update the e2e spec for that feature;
- **add a component, a variant or a prop**: add it to the component's
  stories (`src/components/<Name>.stories.tsx`);
- **add a page, tab, modal or state**: add a page story next to the route's
  `page.tsx`, with a `play` function for anything that has to be opened;
- **call a new API endpoint**: add a fixture in `.storybook/mocks/fixtures/`,
  otherwise stories render it as empty;
- **change anything visible**: run `npm run test:visual` and follow
  `.storybook/visual-regression/CLAUDE.md`. Every remaining difference must be
  intended; fix the rest before you hand the change over.

Add the story in the same PR as the component or page it covers. The check
builds every story against the baseline as well; a story that can't build
there (it imports something your branch adds) is left out of the baseline
and listed under "New stories" in the report, so reviewers see the new UI.

### Unit tests that earn their place

Write one when it catches a bug that types, stories and e2e would miss:
branching logic (permissions, validation, parsing), behaviour you can't see
on screen, or a bug you just fixed. Skip one-line defaults, visual-only
results and tests that restate the code. If you can't name the regression a
test guards against, leave it out.

## Before you hand it over

- `npm run lint`, and a type check (`npx tsc --noEmit`, or `npm run build`).
- `npm run test:unit`. If you changed logic without adding a test, say why.
- `npm run test:visual` for UI changes, with every difference intended.
- E2E specs for the flows you touched, or say plainly that you couldn't run
  them (they need the Docker environment from `npm run test:setup`).
- Folder guides (`CLAUDE.md` files) updated when the architecture or rules
  they describe changed.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
