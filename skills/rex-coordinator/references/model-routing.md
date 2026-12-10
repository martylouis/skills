# Model routing with Jev (optional)

A second opinion on the model per issue. Jev (TypeSafe) answers `model`, `kind`, `needs_external` and `risk` for each issue.

1. Ask the user first: the script sends issue text to TypeSafe.
2. Run it in an interactive Rex pane, which loads the shell config that sets `TYPESAFE_API_KEY` (your own Bash tool lacks it):

   ```sh
   rex run --interactive --wait --focus=false -- sh -c 'bun <skill-dir>/scripts/jev-route.ts <scratchpad>/issues.json > <scratchpad>/routes.txt 2>&1'
   ```

   `<skill-dir>` is this skill's base directory. The script has no dependencies.
3. Read `routes.txt`: one tab-separated line per issue. Where an answer differs from your lane cut, decide and log why.
