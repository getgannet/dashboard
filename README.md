<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/gannet-origami-logo-reverse.svg">
  <source media="(prefers-color-scheme: light)" srcset="docs/media/gannet-origami-logo.svg">
  <img width="420" alt="Gannet" src="docs/media/gannet-origami-logo.svg">
</picture>

**The web interface for Gannet.**

</div>

Gannet Dashboard is the web interface for [Gannet](https://github.com/getgannet/gannet), an independent, community-driven fork of NetBird focused on fully open-source self-hosted networking. It is based on the NetBird Dashboard codebase.

## Status

Gannet Dashboard is in early development. It is the single open-source self-hosted Gannet edition, with Gannet branding across the interface. Self-hosted commercial license checks, plan locks, and upgrade prompts have been removed; feature availability follows the permissions and capabilities reported by the Gannet management server. Interfaces and behavior may change without notice. It is not ready for production use.

Gannet PR checks live in `.github/workflows`. Inherited NetBird workflows are disabled under `.github/workflows-disabled/` and must be reviewed before they are restored.

## Relationship to NetBird

Gannet Dashboard is a fork of the NetBird Dashboard. It preserves the upstream Git history, copyright notices, and license. Gannet is not affiliated with or endorsed by NetBird GmbH. NetBird and the NetBird logo remain the property of their respective owners.

## Branch model

| Branch | Purpose |
| --- | --- |
| `main` | Gannet Dashboard development. This is the default branch. |
| `netbird` | Unmodified mirror of upstream `netbirdio/dashboard` `main` at the last sync. |

The repository is independent and is not part of GitHub's fork network. Upstream is available as the `upstream` remote, and tags are mirrored from upstream.

`main` is protected. Changes reach it only through pull requests, which are squash merged. Direct pushes to `main` are disabled.

```sh
git remote -v
git fetch upstream --tags
```

To refresh the mirror:

```sh
git switch netbird
git merge --ff-only upstream/main
git push origin netbird
```

Then merge `netbird` into a topic branch and open a pull request:

```sh
git switch -c sync/netbird main
git merge netbird
git push -u origin sync/netbird
```

Never modify the `netbird` branch. Keep it identical to `upstream/main`.

## Development

Gannet Dashboard requires Node.js 24 or newer. The target server is [Gannet](https://github.com/getgannet/gannet).

```sh
npm ci
cp config.json .local-config.json
```

Replace the placeholders in `.local-config.json` with your server and identity provider values, then start the development server:

```sh
npm run dev
```

Useful checks:

```sh
npm run lint
npx tsc --noEmit
npm run test:unit
npm run build
```

The end-to-end and visual regression suites need additional setup. See [`AGENTS.md`](AGENTS.md) and [`e2e/CLAUDE.md`](e2e/CLAUDE.md).

## Licensing

Gannet Dashboard is licensed under the GNU Affero General Public License version 3.0. See [`LICENSE`](LICENSE). Upstream copyright and attribution notices must be preserved. Significant changes and provenance are recorded in [`NOTICE.md`](NOTICE.md).

## Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for the development workflow, [`AGENTS.md`](AGENTS.md) for technical guidance, and [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) for community standards.

Changes reach `main` only through pull requests and are squash merged. Gannet has no separate contributor license agreement; contributions are accepted under AGPLv3.

Use the repository's issue tracker for bug reports and feature requests. Do not use NetBird's issue tracker, discussions, support channels, or security reporting channels for Gannet.

Report security vulnerabilities privately as described in [`SECURITY.md`](SECURITY.md). For everything else, see [`SUPPORT.md`](SUPPORT.md).

## Acknowledgements

Gannet Dashboard builds on the NetBird Dashboard and the open-source projects it uses. Upstream documentation is available at https://docs.netbird.io/.
