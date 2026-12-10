# Worker brief (fill the <> parts)

You are a worker for lane `<lane>`. Work only in this worktree.
Issues, in order: <#N, #M>. Read each with `gh issue view N --comments`. The `## Agent Brief` comment is your contract; the body and discussion are context. Meet every Acceptance criterion, end the Current behavior, and keep to Out of scope. An issue without an agent brief: report BLOCKED.
Files in your lane: <paths>. Other lanes run now on other files. Keep every edit inside your lane's files. If a check fails in a file outside your lane, open the PR anyway and note the failure and the issue that owns it.
Follow AGENTS.md. One commit per issue, Conventional Commits, the body gives the reason. Use generic examples in place of client details.
Your port is <port>. Set it in `<port file>` for local runs only. Never commit the port: run `git diff <port file>` before each commit and keep the file unstaged.
Before push: stop any dev server you started, run `<check command>`.
Load the `pr` skill and write the PR body with its template (Summary, Evidence, Merge Danger). Open ONE PR. The title is the final commit subject (the repo squash-merges). The body has `Closes #N` per issue. Mark what you could not test.
Report back, once, when the PR is open or you are blocked:
`rex send -b <COORDINATOR_BLOCK> "[lane <lane>] DONE: <PR URL>. <check result, known failures>"` then `rex send-key -b <COORDINATOR_BLOCK> Enter`. Use `BLOCKED: <question>` to ask. Then wait: the coordinator merges and tells you when to rebase.
Docs lane only: write from the code as it is on `main`, and check every claim against the source.
