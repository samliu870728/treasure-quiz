# Repository Safety and Implementation Governance

Treat this repository as an existing Spec Kit project, not as an empty directory.

Preserve all existing repository and specification assets, including:
- .git/
- .github/
- .specify/
- .vscode/
- specs/
- existing specification, constitution, planning, and repository files

Never run destructive scaffolding in the repository root, including commands such as:
- npm create vite .
- npx create-vite@latest .
- create-next-app .
- or equivalent commands that may overwrite, replace, or clear existing repository contents

Specification, Constitution, UX/UI Design, Plan, Tasks, and Analyze are planning and governance stages. They do not authorize implementation.

Only /speckit.implement authorizes implementation according to the approved specification, plan, and tasks.

Do not replace or escalate the approved technology stack without explicit approval.

Stop and request approval before:
- destructive repository operations
- technology stack changes
- major product scope changes
- privacy or sharing behavior changes

For this educational project, prefer simple, readable, maintainable implementation and incremental verification.