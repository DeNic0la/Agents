---
description: Recipe for the levels of the api-and-interface-design skill in this repository.
output: specifics
---

# api-and-interface-design (recipe)

Write the levels of the api-and-interface-design skill: this repository's interface styles, error format, validation library and naming, for the core's stable-interface principles.

## Generate

1. **Inspect the project.**
   - Which interfaces it exposes: REST, GraphQL, RPC, library APIs, module boundaries, component props.
   - The language and type system.
   - The validation library, the existing error response shape, and how pagination and filtering work today.
   - Naming conventions in routes and fields.
   - Whether state-changing endpoints can be retried (payments, queues, webhooks).
   - Where the API documentation lives.
2. **Project level** (`skills/api-and-interface-design.md` in the project store): the interface kinds this repo has, its error shape and status mapping, the validation library and the boundaries where it runs, its naming conventions as a short table, and where the API docs live. If retried state changes exist, add a `### Idempotency` section: how keys are derived from the intent, claimed atomically with a unique constraint, and how long they are kept. Add short `###` sections for the interface patterns (REST resources, pagination, filtering, PATCH) and type patterns this repo uses, with examples in its own language and style.
3. **Checkout level** (`.agents/levels/skills/api-and-interface-design.md`): only what this checkout's role adds, such as a different API surface in a checkout that owns only one service.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
