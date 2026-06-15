import test from "node:test";
import assert from "node:assert/strict";
import { buildAstGrepArgs, formatCommand, shellQuote } from "../src/cli.ts";
import type { NormalizedAstGrepInput } from "../src/schema.ts";

function base(input: Partial<NormalizedAstGrepInput>): NormalizedAstGrepInput {
	return {
		command: "run",
		paths: ["."],
		globs: [],
		json: "compact",
		maxResults: 200,
		timeoutMs: 30_000,
		includeRaw: false,
		...input,
	};
}

test("builds run arguments without shell interpolation", () => {
	const args = buildAstGrepArgs(base({ pattern: "console.log($A)", language: "ts", paths: ["src"] }));
	assert.deepEqual(args, ["run", "--json=compact", "--pattern", "console.log($A)", "--lang", "ts", "src"]);
});

test("builds scan arguments with config, rule, and globs", () => {
	const args = buildAstGrepArgs(
		base({
			command: "scan",
			config: "sgconfig.yml",
			rule: "rules/no-console.yml",
			globs: ["*.ts", "!*.test.ts"],
			paths: ["src", "test"],
		}),
	);
	assert.deepEqual(args, [
		"--config",
		"sgconfig.yml",
		"scan",
		"--json=compact",
		"--globs",
		"*.ts",
		"--globs",
		"!*.test.ts",
		"--rule",
		"rules/no-console.yml",
		"src",
		"test",
	]);
});

test("shellQuote quotes unsafe values for display only", () => {
	assert.equal(shellQuote("src/file.ts"), "src/file.ts");
	assert.equal(shellQuote("console.log($A)"), "'console.log($A)'");
	assert.equal(formatCommand("ast-grep", ["run", "--pattern", "console.log($A)"]), "ast-grep run --pattern 'console.log($A)'");
});
