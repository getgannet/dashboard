# Notices and provenance

Gannet Dashboard is an independent fork of the [NetBird Dashboard](https://github.com/netbirdio/dashboard). Gannet is not affiliated with or endorsed by NetBird GmbH.

- Upstream snapshot: `netbirdio/dashboard` `main` at `be0758f47a3be6357d045a925a0cd31773e2009a` (2026-12-15).
- Gannet development branch: `main`.
- Unmodified upstream mirror: `netbird`.
- Upstream remote: `https://github.com/netbirdio/dashboard.git`.

## License

Gannet Dashboard is distributed under the GNU Affero General Public License version 3.0. See `LICENSE`. Upstream copyright and attribution notices are preserved in `AUTHORS` and the source files.

## Modification record

- 2026-12-15: Initial Gannet Dashboard repository setup. Replaced `README.md`, added Gannet rules to `AGENTS.md`, added public contribution, support, security, and conduct policies, replaced issue and pull request templates, added local Gannet logo assets, and removed the NetBird contributor license agreement. No application code changed.
- 2026-12-15: Switched the dashboard to a single open-source self-hosted edition. Removed the `/integrations/event-streaming` license probe, the license cache, `NETBIRD_LICENSED` self-hosted handling, plan-based feature locks and upsells, and the test edition override. Feature visibility now follows the permission modules reported by management, with surfaces whose server API or permission module is not yet present remaining unavailable. Added Gannet branding using Gannet-owned assets: `src/assets/gannet-full.svg` and `src/assets/gannet-full-light.svg` from `docs/media/gannet-origami-logo*.svg`, and `src/assets/gannet-mark.svg`, `src/assets/gannet-mark-white.svg`, `src/app/icon.svg`, `src/app/favicon.ico`, and `src/app/apple-icon.png` from the Gannet brand kit. Replaced the NetBird logo and icon assets, updated document metadata, auth, onboarding, setup, help, and navigation surfaces, and left upstream technical documentation links and attribution notices in place.
