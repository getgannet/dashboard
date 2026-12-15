# Security policy

Gannet Dashboard is an independent fork of the NetBird Dashboard. This policy covers the dashboard code in this repository. For vulnerabilities in the Gannet management server, use the [Gannet security policy](https://github.com/theoabw/gannet/blob/main/SECURITY.md). NetBird Cloud and other NetBird services are not part of Gannet.

## Reporting a vulnerability

Do not open a public issue for a security vulnerability.

Report vulnerabilities privately using [GitHub private vulnerability reporting](https://github.com/theoabw/gannet-dashboard/security/advisories/new).

Include:

- the affected page, component, or API call
- the commit or version you tested
- the browser, operating system, and deployment type
- steps to reproduce, a proof of concept when available, and the impact
- any suggested fix

Remove passwords, private keys, live tokens, and other secrets before submitting. If a credential was exposed, rotate it separately.

## Supported versions

Gannet Dashboard is pre-release. Only the current `main` branch is maintained. There are no stable releases yet.

## Disclosure

Reports are reviewed on a best-effort basis. Gannet has no bug bounty program. Please allow time for a fix before disclosing the issue publicly.
