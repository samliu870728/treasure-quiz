<!--
Sync Impact Report
- Version change: unversioned scaffold -> 1.0.0
- Modified principles: placeholder principles -> eight governing principles
- Added sections: Product Scope and Constraints; Development Workflow and Quality Gates
- Removed sections: none
- Follow-up TODOs: Confirm the original ratification date.
-->

# Treasure Quiz Constitution

## Core Principles

### I. Simplest Sufficient Technology
The project MUST use only the technology required by approved product requirements. The
team MUST NOT introduce complexity because a technology is newer, more popular, or
preferred by the coding agent. This keeps the beginner MVP understandable and reduces
maintenance cost.

### II. A/B/C Complexity Discipline
This project is classified as A: Local-first Beginner MVP. The implementation MUST remain
local-first and MUST NOT add cloud services, a backend, authentication, multi-user
architecture, or generative AI unless an approved product requirement explicitly requires
it. Any such requirement MUST document the resulting complexity and scope change.

### III. Specification Before Implementation
The specification is the source of truth for product behavior. Material changes to
behavior, scope, data requirements, privacy, sharing, or acceptance criteria MUST be
recorded in the specification before implementation begins. Code MUST NOT silently define
new product behavior outside the approved specification.

### IV. Technology Stack Stability
The approved Technical Plan is the authority for the technology stack. Once approved, the
project MUST NOT replace frameworks, languages, storage approaches, backend services,
APIs, or other major technical choices without explicit approval and an updated plan.

### V. Privacy and Educational Safety
The product MUST prefer local-first behavior and MUST collect no unnecessary personal
information. It MUST NOT expose public student performance, encourage unnecessary
competition, use humiliating failure feedback, or employ dark patterns or addictive
engagement mechanisms. Educational feedback MUST remain respectful and actionable.

### VI. Testability
Core product behaviors MUST have clear, observable, and verifiable outcomes. Each approved
feature MUST identify how its acceptance criteria will be checked, using automated tests or
repeatable manual checks where automation is not proportional to the MVP.

### VII. Maintainability
Code MUST remain readable, naming MUST be clear, dependencies MUST be minimal, and
abstractions MUST be proportional to the project's beginner educational scope. A change
MUST favor existing local patterns over a new abstraction unless the new abstraction
removes meaningful duplication or complexity.

### VIII. Incremental Implementation
Implementation and verification MUST proceed in small, coherent stages. Each stage MUST
introduce no more than one major new concept where practical and MUST preserve previously
verified behavior. A failing check MUST be addressed before dependent work proceeds.

## Product Scope and Constraints

The product MUST remain within the approved local-first beginner MVP scope. New data,
sharing behavior, privacy implications, or infrastructure MUST be justified by an approved
requirement and reflected in the specification and Technical Plan before implementation.
The project MUST avoid collecting, transmitting, or retaining personal data that is not
necessary for the approved learning experience.

## Development Workflow and Quality Gates

Work MUST follow this order: update or confirm the specification, confirm the Technical
Plan, implement one coherent stage, and verify its observable outcomes. Reviews MUST check
compliance with this constitution, specification alignment, stack stability, privacy and
educational safety, and testability. A change is not complete until its relevant checks
pass or an explicit, documented exception is approved.

## Governance

This constitution supersedes conflicting informal practices for the project. Amendments
MUST state the affected principles or sections, explain the rationale, identify migration
or implementation impact, and update this document in the same change as the approval.
Changes to product behavior MUST also update the specification before implementation.

The constitution uses semantic versioning. A MAJOR bump is required for backward-
incompatible principle removals or redefinitions. A MINOR bump is required when adding a
principle or materially expanding governance. A PATCH bump is used for clarifications,
wording, and other non-semantic refinements.

Every implementation review MUST include a constitution compliance check. Exceptions MUST
be explicit, time-bounded, approved, and recorded with the affected requirement. The
constitution MUST be reviewed whenever the product scope or Technical Plan changes and at
each release milestone.

**Version**: 1.0.0 | **Ratified**: TODO(RATIFICATION_DATE): confirm original adoption date | **Last Amended**: 2026-08-28
