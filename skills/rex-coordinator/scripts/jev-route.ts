// Usage: bun jev-route.ts issues.json
// issues.json = output of: gh issue list --json number,title,labels,body
// Needs TYPESAFE_API_KEY. Sends issue text to TypeSafe: confirm with the user first.
// No dependencies: calls the TypeSafe API with fetch (wire format checked against @typesafe-ai/sdk 0.7.0).
// Edit the `kind` options for your repo: they should match the lanes you expect to cut.

const apiKey = process.env.TYPESAFE_API_KEY;
if (!apiKey) throw new Error("TYPESAFE_API_KEY is not set. Run this from an interactive shell.");
const baseURL = (process.env.TYPESAFE_BASE_URL ?? "https://api.typesafe.ai").replace(/\/+$/, "");

const choice = (instructions: string, criteria: Record<string, string>) => ({ type: "choice", instructions, criteria });

const questions = {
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
};

type Issue = { number: number; title: string; body: string; labels: { name: string }[] };
const issues: Issue[] = await Bun.file(process.argv[2] ?? "issues.json").json();

for (const issue of issues) {
	const res = await fetch(`${baseURL}/v1/systemone`, {
		method: "POST",
		headers: { Authorization: `Bearer ${apiKey}`, Accept: "application/json", "Content-Type": "application/json" },
		body: JSON.stringify({
			model: "jev-latest", // always the newest Jev model
			state: { title: issue.title, body: issue.body, labels: issue.labels.map((l) => l.name) },
			questions,
		}),
	});
	if (!res.ok) throw new Error(`#${issue.number}: ${res.status} ${await res.text()}`);
	const { answers } = (await res.json()) as { answers: Record<keyof typeof questions, { choice: string }> };
	console.log(
		`#${issue.number}\t${answers.model.choice}\t${answers.kind.choice}\t${answers.needs_external.choice}\t${answers.risk.choice}\t${issue.title}`,
	);
}
