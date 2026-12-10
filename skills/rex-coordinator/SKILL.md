---
name: rex-coordinator
description: Coordinate a batch of agent-ready GitHub issues (from /triage) across parallel worker agents in Rex tabs, one wtx worktree per lane, then review and squash-merge each PR.
disable-model-invocation: true
---

# Coordinate issues through Rex

You are the **coordinator**. Workers (one `claude` per lane, each in its own Rex tab and `wtx` worktree) write all code. You plan lanes, brief, review and merge. Every code change goes to a worker, including small fixes.

Load the `rex` and `wtx` skills if their guides are not in context. You need `REX_BLOCK`; if it is unset, stop and tell the user.

## Required skills

Two Matt Pocock skills, both always installed:

- **`/triage`** makes an issue **agent-ready**: the `ready-for-agent` label plus an **agent brief** comment (`## Agent Brief`). The agent brief is the worker's **contract**; the issue body is context. Only the user can run `/triage`. Every issue enters a lane through it.
- **`pr`** writes every PR body: Summary, Evidence, Merge Danger. Workers load it before they open a PR.

## 1. Plan lanes

1. Find the label string for `ready-for-agent` in `docs/agents/triage-labels.md`; without that file, use `ready-for-agent`. Then `gh issue list --state open --label <label> --json number,title,labels,body,comments > <scratchpad>/issues.json`.
2. Gate: each listed issue has an agent brief comment. List the issues that fail, plus open issues with no triage label or `needs-triage`, and ask the user to run `/triage` on them. List again after. Issues in `needs-info`, `ready-for-human` or `wontfix` stay out of lanes. With no agent-ready issue, stop here.
3. Read every agent brief. Find the repo's check command and the file that sets the dev port; every worker brief needs both.
4. Ask the user once: who merges, how many tabs run at once, one PR per issue or per lane. Defaults: one PR per lane, you merge, six tabs.
5. Cut **lanes**: issues that edit the same files share a lane, in dependency order. An agent brief names interfaces, not paths: find the files that hold them. Lanes with disjoint files run together. A shared file that many issues touch (`AGENTS.md`, the README) has one owner lane; other lanes send their changes for it to that lane.
6. Cut **waves** only where a lane must see another lane's result. Dependency upgrades go first, as wave 0: a version bump can break other lanes' code, and a rebase does not fix that. Docs describing behaviour go last.
7. Optional: get a second opinion on models from Jev, see [references/model-routing.md](references/model-routing.md).
8. Show the lane table (lane, issues in order, files, model, port) and wait for approval.

Done when every issue in the table is agent-ready and the user approved the table.

## 2. Start the lanes

Per lane, in this order:

1. `wtx new <type>/<lane>` from a clean, current `main`, then `dir="$(wtx path <type>/<lane>)"`.
2. Fill [references/brief-template.md](references/brief-template.md) into `<scratchpad>/brief-<lane>.md`: issues, lane files, port, port file, check command, your `REX_BLOCK`.
3. `rex run -c "$dir" -- claude --model <id> "$(cat brief)"`. Keep the returned block id.
4. Append lane, block id and port to a log in the scratchpad.

Every lane gets its own **port** (worktrees share one config default) and a report-back line in the brief. Workers `rex send` you `[lane X] DONE: <PR url>` or `BLOCKED: <question>`. Wait for each report; it arrives in your pane as a message.

Done when every lane has a block id in the log.

## 3. Review each PR

A PR is **mergeable** when every item holds:

- All its files belong to the lane. A worker that edits another lane's file to pass a check is **creeping**: send it back.
- The PR meets the **contract**: every Acceptance criterion holds, the Current behavior is gone, and nothing from Out of scope is in the diff.
- The body follows the `pr` template. Any other body goes back: the worker loads `pr` and rewrites it.
- Each docs claim matches the source it describes (`node_modules`, the code).
- The body has one `Closes #N` per issue; the diff holds no port change.
- A failure the worker calls "known" also fails on `main`, and an open issue owns it.
- CI shows checks **and** they finished. An empty check list means CI has not started.

Answer a `BLOCKED` at once. A worker with a known failure it does not own opens the PR and notes it.

## 4. Merge

One PR at a time, on the user's standing OK:

1. `gh pr merge N --squash` (the repo may refuse merge and rebase).
2. Send every open worker "rebase on origin/main, run the check, push, report DONE".
3. Wait for green CI on the new push before the next merge. Two PRs that pass alone can break `main` together; if `main` breaks, one worker owns a hotfix PR and nobody else touches the file.
4. At the end every issue in the lane table is closed, or you explain each one.

## 5. Clean up

`wtx rm NAME -n` for each worktree; show the plan. A worktree marked dirty holds only the local port edit; removing it needs `-f` and the user's OK. Close each worker tab with `rex window close`. Confirm the primary checkout is on `main`.

Done when `wtx list` shows only the primary checkout and every worker tab is closed.
