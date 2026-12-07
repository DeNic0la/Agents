# S7 A pinned Visualize next to another pnpm-managed tool

**Contract:** the external-tools concept (`visualize.md`, `mermaid-cli.md`), decision 0011; review finding R11.

**Runs as:** a deterministic test, no agent. `tests/smoke.sh`, section "update-tools":

1. `mmdc`, `d2` and `dot` are stubbed (`STUB_ABSENT` names the ones that act as not installed), so the machine's own tools never decide a run.
2. An old toolkit fetches and checks out its pin and installs with the lockfile, and that install is logged as the toolkit's own (`tools/visualize install`), which proves the at-pin predicate can fail.
3. At the pin, with Mermaid CLI installed: the toolkit installs and fetches nothing, and Mermaid CLI updates through pnpm with the 7-day cooldown.
4. At the pin, without Mermaid CLI: it's skipped as not installed, no `@mermaid-js` call is logged, and the toolkit is still left alone.

**Pass:** every check of that section passes.
