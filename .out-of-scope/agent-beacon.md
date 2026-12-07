# Agent Beacon (cross-harness session recorder and memory)

This preset does not adopt Agent Beacon (https://github.com/Asymptote-Labs/agent-beacon): not as an external tool, not its skills, and not its hooks.

## Why this is out of scope

Beacon is an endpoint agent: a collector service, hook adapters for every agent tool, and a forwarder. It records each agent session in full, with prompts, responses, tool calls and their output, commands and file edits, and it redacts secrets by pattern only, which its own documentation calls unreliable for secrets without a recognizable label. Its interactive install signs in to the vendor and preselects forwarding to the vendor's cloud, so staying local is an opt-out. On Windows it needs admin rights and installs a service that runs as SYSTEM. Its skills need the Beacon binary or its cloud server, and two of them upload a whole session or feedback to the vendor.

That conflicts with how this preset treats what agents learn and where it lives:

- The knowledge-stores concept keeps only facts that pass the month test, in indexed stores the user owns and edits. A full transcript archive keeps everything, including what should never be kept.
- The machines this preset runs on handle data that must not leave them. A recorder whose default is upload, with incomplete redaction, is the wrong default there, and a local-only setup still archives every secret a session saw.
- External tools install in user space and stay reversible (external-tools concept). A SYSTEM service and hooks written into every agent tool's configuration are neither.

What it promises is covered by smaller parts that keep the user in control: the `handoff` skill hands a session to another tool, and the knowledge-stores concept with the `compound` and `retro` skills turns a session's lessons into lasting instructions.

## Prior requests

- 2026-12-07: the owner asked to integrate it. An audit of v1.3.71 found the points above, and the owner decided not to adopt it.
