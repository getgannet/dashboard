# Disabled inherited workflows

These workflow files are inherited from NetBird Dashboard and were moved out of
`.github/workflows` when Gannet Dashboard enabled its own PR checks. They contain
image build and push, deploy, sync, test, and certification jobs that assume
NetBird's secrets, services, and repository setup.

Do not move a workflow back into `.github/workflows` without a Gannet-specific
review. Active checks are in `.github/workflows/pr-checks.yml`.
