# Marty Thierry's Agent Skills

## Skills

| Name | Use | Source | Added |
| --- | --- | --- | --- |
| [`create-verification-skill`](skills/create-verification-skill/SKILL.md) | Generate a project-local skill that drives an app the way a user does and captures proof. | Adapted from [pstack](https://github.com/cursor/plugins/tree/main/pstack/skills/create-verification-skill) by Lauren Tan (poteto), v0.15.25 @ `09d06eb`. MIT, see [LICENSE](skills/create-verification-skill/LICENSE). | 2026-10-16 |
| [`rex-coordinator`](skills/rex-coordinator/SKILL.md) | Coordinate a batch of agent-ready GitHub issues (from `/triage`) across parallel worker agents in Rex tabs, one `wtx` worktree per lane, then review and squash-merge each PR. | Original | 2026-12-09 |
| [`to-deep-prompt`](skills/to-deep-prompt/SKILL.md) | Write a deeper prompt for a task, framed the way a top professional would approach it. | Adapted from Felix Rieseberg's essay [How to be more ambitious](https://felixrieseberg.com/how-to-be-more-ambitious-a-tutorial-for-humans-with-models/), reworded. The essay has no license. | 2026-10-16 |
| [`to-todoist-task`](skills/to-todoist-task/SKILL.md) | Create, find, or update a Todoist task and always return its link. | Original | 2026-10-16 |
| [`to-ux-invoice-line`](skills/to-ux-invoice-line/SKILL.md) | Write a timesheet description line for the UX work done in this session. | Original | 2026-08-20 |

Third-party skills installed unmodified into `.agents/skills/` are tracked in `skills-lock.json`.

## Development

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.3.14. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
