# Architecture decision records (ADRs)

- **Sources:**
  - Michael Nygard, [Documenting Architecture Decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions.html) (2011, CC0)
  - [adr.github.io](https://adr.github.io/)
- **Retrieved:** 2026-12-15

## Definitions (adr.github.io, quoted)
"An Architectural Decision (AD) is a justified design choice that addresses a functional or non-functional requirement that is architecturally significant … An Architectural Decision Record (ADR) captures a single AD and its rationale … The collection of ADRs created and maintained in a project constitute its decision log."

## Nygard's format (quoted)
- "We will keep a collection of records for 'architecturally significant' decisions: those that affect the structure, non-functional characteristics, dependencies, interfaces, or construction techniques."
- "ADRs will be numbered sequentially and monotonically. Numbers will not be reused."
- "If a decision is reversed, we will keep the old one around, but mark it as superseded."
- **Title**: "short noun phrases."
- **Context**: "describes the forces at play, including technological, political, social, and project local … The language in this section is value-neutral."
- **Decision**: "stated in full sentences, with active voice. 'We will …'"
- **Status**: "'proposed' … 'accepted' … 'deprecated' or 'superseded' with a reference to its replacement."
- **Consequences**: "All consequences should be listed here, not just the 'positive' ones."
- "The whole document should be one or two pages long. We will write each ADR as if it is a conversation with a future developer."
- Why: without the rationale, a newcomer can only "Blindly accept the decision" or "Blindly change it."

## Our convention
- Location: `docs/adr/NNNN-short-title.md` (four digits).
- The owner's product decisions stay in `docs/08-decisions.md`; ADRs record **how** we build them (and link back).
- Superseded ADRs stay, marked "Superseded by ADR-NNNN".
- Worked examples: [../examples/01-adr-0001-bored-api-proxy.md](../examples/01-adr-0001-bored-api-proxy.md), [../examples/02-adr-0002-approve-commits-to-main.md](../examples/02-adr-0002-approve-commits-to-main.md).
