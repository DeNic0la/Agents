---
description: Recipe for the levels of the dependency-vetting skill in this repository.
output: specifics
---

# dependency-vetting (recipe)

Write the levels of the dependency-vetting skill: this repository's ecosystems, registries and dependency policy, for the core's check before a package is installed.

## Generate

1. **Inspect the project.**
   - The package managers and manifests in use (`package.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`, `pom.xml`, `Gemfile`, ...), and their lockfiles.
   - Private or mirrored registries (`.npmrc`, `pip.conf`, Maven settings), and which scopes or groups must come from them. A public package with the same name as a private one is a dependency-confusion stop signal.
   - Existing dependency policy: allowlists, license rules, Renovate or Dependabot config, audit commands in CI.
   - The verification commands that work for these ecosystems (`npm audit signatures`, `gh attestation verify`, checksum files).
2. **Project level** (`skills/dependency-vetting.md` in the project store): the ecosystems and registries that apply here, the private registries with their scopes, the dependency policy (allowlists, license rules, update bots), and the verification commands that work for these ecosystems.
3. **Checkout level** (`.agents/levels/skills/dependency-vetting.md`): only what this checkout's role adds, such as a checkout without registry access, where only the offline verification applies.
4. **Finish** as "Writing a level" in `~/.agents/concepts/portable-skills/skill-anatomy.md` says: nothing is staged or committed in this repository.
