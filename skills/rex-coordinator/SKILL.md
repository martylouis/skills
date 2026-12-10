---
name: rex-coordinator
description: Coordinate a batch of GitHub issues across parallel worker agents in Rex tabs, one wtx worktree per lane, then review and squash-merge each PR.
disable-model-invocation: true
---

# Coordinate issues through Rex

You are the **coordinator**. Workers (one `claude` per lane, each in its own Rex tab and `wtx` worktree) write all code. You triage, brief, review and merge. Every code change goes to a worker, including small fixes.

Load the `rex` and `wtx` skills if their guides are not in context. You need `REX_BLOCK`; if it is unset, stop and tell the user.

## 1. Triage

1. `gh issue list --state open --json number,title,labels,body > <scratchpad>/issues.json`. Read every body. Find the repo's check command and the file that sets the dev port; every brief needs both.
2. Ask the user once: who merges, how many tabs run at once, one PR per issue or per lane. Defaults: one PR per lane, you merge, six tabs.
3. Cut **lanes**: issues that edit the same files share a lane, in dependency order. Lanes with disjoint files run together. A shared file that many issues touch (`AGENTS.md`, the README) has one owner lane; other lanes send their changes for it to that lane.
4. Cut **waves** only where a lane must see another lane's result. Dependency upgrades go first, as wave 0: a version bump can break other lanes' code, and a rebase does not fix that. Docs describing behaviour go last.
5. Route a model per lane. `rex run --interactive --wait --focus=false -- sh -c 'bun <skill-dir>/scripts/jev-route.ts <scratchpad>/issues.json > <scratchpad>/routes.txt 2>&1'`, then read `routes.txt`. `<skill-dir>` is this skill's base directory; `--interactive` loads the shell config that sets the key, which your own Bash tool lacks. The script asks Jev (TypeSafe) for `model`, `kind`, `needs_external` and `risk` per issue. Treat the answers as a second opinion: where they differ from your cut, decide and log why. It needs `TYPESAFE_API_KEY` and sends issue text to TypeSafe, so confirm with the user first. On first use, run `bun install` in `<skill-dir>`, after the user's OK.
6. Show the lane table (lane, issues in order, files, model, port) and wait for approval.

Done when the user approved the table.

## 2. Start the lanes

Per lane, in this order:

1. `wtx new <type>/<lane>` from a clean, current `main`, then `dir="$(wtx path <type>/<lane>)"`.
2. Fill [references/brief-template.md](references/brief-template.md) into `<scratchpad>/brief-<lane>.md`: issues, lane files, port, port file, check command, your `REX_BLOCK`.
3. `rex run -c "$dir" -- claude --model <id> "$(cat brief)"`. Keep the returned block id.
4. Append lane, block id and port to a log in the scratchpad.

Every lane gets its own **port** (worktrees share one config default) and a report-back line in the brief. Workers `rex send` you `[lane X] DONE: <PR url>` or `BLOCKED: <question>`. Wait for each report; it arrives in your pane as a message.

Done when every lane has a block id in the log.

## 3. Review each PR

A PR is **ready** when every item holds:

- All its files belong to the lane. A worker that edits another lane's file to pass a check is **creeping**: send it back.
- The fix removes the issue's **Problem** text, and meets its "Done when" line. Read both.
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
4. At the end `gh issue list --state open` is empty, or you explain each issue.

## 5. Clean up

`wtx rm NAME -n` for each worktree; show the plan. A worktree marked dirty holds only the local port edit; removing it needs `-f` and the user's OK. Close each worker tab with `rex window close`. Confirm the primary checkout is on `main`.
