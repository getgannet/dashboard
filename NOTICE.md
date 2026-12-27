# Notices and provenance

Gannet Dashboard is an independent fork of the [NetBird Dashboard](https://github.com/netbirdio/dashboard). Gannet is not affiliated with or endorsed by NetBird GmbH.

- Upstream snapshot: `netbirdio/dashboard` `main` at `5ac38c8ab4455e7dff50b3fc684dd8abd5051182` (`v2.104.0`, 2026-12-27).
- Gannet development branch: `main`.
- Unmodified upstream mirror: `netbird`.
- Upstream remote: `https://github.com/netbirdio/dashboard.git`.

## License

Gannet Dashboard is distributed under the GNU Affero General Public License version 3.0. See `LICENSE`. Upstream copyright and attribution notices are preserved in `AUTHORS` and the source files.

## Modification record

- 2026-12-15: Initial Gannet Dashboard repository setup. Replaced `README.md`, added Gannet rules to `AGENTS.md`, added public contribution, support, security, and conduct policies, replaced issue and pull request templates, added local Gannet logo assets, and removed the NetBird contributor license agreement. No application code changed.
- 2026-12-15: Switched the dashboard to a single open-source self-hosted edition. Removed the `/integrations/event-streaming` license probe, the license cache, `NETBIRD_LICENSED` self-hosted handling, plan-based feature locks and upsells, and the test edition override. Feature visibility now follows the permission modules reported by management, with surfaces whose server API or permission module is not yet present remaining unavailable. Added Gannet branding using Gannet-owned assets: `src/assets/gannet-full.svg` and `src/assets/gannet-full-light.svg` from `docs/media/gannet-origami-logo*.svg`, and `src/assets/gannet-mark.svg`, `src/assets/gannet-mark-white.svg`, `src/app/icon.svg`, `src/app/favicon.ico`, and `src/app/apple-icon.png` from the Gannet brand kit. Replaced the NetBird logo and icon assets, updated document metadata, auth, onboarding, setup, help, and navigation surfaces, and left upstream technical documentation links and attribution notices in place.
- 2026-12-18: Fixed permission gating, CSP, and branding regressions (#5), enabled the Notifications settings tab for self-hosted Gannet deployments (#6), and suppressed 404 error toasts and retries for unconfigured EDR vendor integrations (#7).
- 2026-12-27: Synced with upstream `netbirdio/dashboard` `main` at `5ac38c8ab4455e7dff50b3fc684dd8abd5051182` (`v2.104.0`), including multi-destination event streaming, table column settings, the account picker on peer login setting, support for more than three nameservers per group, and dependency/base-image security updates. Preserved Gannet branding, permission-based feature gating without commercial license locks, and disabled upstream CI/Dependabot automation.
