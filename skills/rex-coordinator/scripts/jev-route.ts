// Usage: bun scripts/jev-route.ts issues.json
// issues.json = output of: gh issue list --json number,title,labels,body
// Needs TYPESAFE_API_KEY and `bun install` in the skill folder. Sends issue text to TypeSafe: confirm with the user first.
// Edit the `kind` options for your repo: they should match the lanes you expect to cut.
import { choice, TypeSafeClient } from "@typesafe-ai/sdk";

const issues: { number: number; title: string; body: string; labels: { name: string }[] }[] =
	await Bun.file(process.argv[2] ?? "issues.json").json();
const client = new TypeSafeClient();

for (const issue of issues) {
	const { answers } = await client.systemOne({
		state: { title: issue.title, body: issue.body, labels: issue.labels.map((l) => l.name) },
		questions: {
			model: choice("Which model should implement this?", {
				opus: "Tests, UI, routing, infra, or changes across many files",
				sonnet: "Dependency bumps, config, seed data, docs",
			}),
			kind: choice("What kind of work is this?", {
				deps: "Dependency upgrades",
				tooling: "Lint, format, scripts, CI config",
				tests: "Test code and test config",
				ui: "Components, tokens, styling",
				seed: "Seed or fixture data",
				routes: "Routing and layout",
				infra: "Deploy, hosting, cloud config",
				docs: "Documentation",
			}),
			needs_external: choice("What outside access does it need to test fully?", {
				none: "Local only",
				cloudflare: "Needs Cloudflare access",
				github_api: "Needs the GitHub API",
			}),
			risk: choice("How risky is the change?", {
				low: "Isolated, easy to revert",
				medium: "Touches shared code",
				high: "Can break main or other lanes",
			}),
		},
	});
	console.log(
		`#${issue.number}\t${answers.model.choice}\t${answers.kind.choice}\t${answers.needs_external.choice}\t${answers.risk.choice}\t${issue.title}`,
	);
}
