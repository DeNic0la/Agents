# Memory file formats

All files live in the memory home, outside every repository (see SKILL.md). Every record ends with `As of: dd.mm.yyyy · Source: <where it came from>`, as the knowledge-stores concept asks.

## Store index (`INDEX.md`)

The one file a session reads first; it holds no facts itself, only where to look.

```markdown
# Memory index

Workplace facts, searched on demand (`grep -n -i "<key>" <file>`), never loaded whole.

| Store | Holds | Check it when | Key |
|---|---|---|---|
| `memory/glossary.md` | terms, acronyms, nicknames, codenames, one line each | a word in the request isn't plain language | the term |
| `memory/people/` | one record per person | drafting to or about someone | name or nickname |
| `memory/projects/` | one record per project | work names a project or codename | project name or codename |
| `memory/context/company.md` | tools, teams, processes | a question about how the company works | the topic |
```

## `memory/glossary.md`

```markdown
# Glossary

Workplace shorthand, acronyms and internal language.

## Acronyms
| Term | Meaning | Context |
|------|---------|---------|
| PSR | Pipeline Status Report | Weekly sales doc |
| OKR | Objectives & Key Results | Quarterly planning |
| P0/P1/P2 | Priority levels | P0 = drop everything |

## Internal Terms
| Term | Meaning |
|------|---------|
| standup | Daily 9am sync in #engineering |
| the migration | Project Phoenix database work |
| ship it | Deploy to production |

## Nicknames → Full Names
| Nickname | Person |
|----------|--------|
| Todd | Todd Martinez (Finance) |
| T | Also Todd Martinez |

## Project Codenames
| Codename | Project |
|----------|---------|
| Phoenix | Database migration |
| Horizon | New mobile app |
```

## `memory/people/<name>.md`

```markdown
# Todd Martinez

**Also known as:** Todd, T
**Role:** Finance Lead
**Team:** Finance
**Reports to:** CFO (Michael Chen)

## Communication
- Prefers chat DMs
- Quick responses, very direct
- Best time: mornings

## Context
- Handles all PSRs and financial reporting
- Key contact for deal approvals over $500k
- Works closely with Sales on forecasting

As of: 07.12.2026 · Source: the user
```

## `memory/projects/<name>.md`

```markdown
# Project Phoenix

**Codename:** Phoenix
**Also called:** "the migration"
**Status:** Active, launching Q2

## What It Is
Database migration from legacy Oracle to PostgreSQL.

## Key People
- Sarah - tech lead
- Todd - budget owner
- Greg - stakeholder (sales impact)

## Context
$1.2M budget, 6-month timeline. Critical path for Horizon.

As of: 07.12.2026 · Source: project kickoff notes
```

## `memory/context/company.md`

```markdown
# Company Context

## Tools & Systems
| Tool | Used for | Internal name |
|------|----------|---------------|
| Chat app | Communication | - |
| Project tracker | Engineering tasks | - |
| CRM | Customers | "the CRM" |
| Wiki | Docs | - |

## Teams
| Team | What they do | Key people |
|------|--------------|------------|
| Platform | Infrastructure | Sarah (lead) |
| Finance | Money | Todd (lead) |
| Sales | Revenue | Greg |

## Processes
| Process | What it means |
|---------|---------------|
| Weekly sync | Monday 10am all-hands |
| Ship review | Thursday deploy approval |
```

The `**Field:** value` lines and the tables are what the dashboard (`dashboard.html` from the `productivity-start` skill) parses, so keep that shape. Pick the memory home in the dashboard: it shows `INDEX.md` as the overview and `memory/` as its tabs.
