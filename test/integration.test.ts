import test from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildAstGrepArgs, resolveAstGrepBinary, runProcess } from "../src/cli.ts";
import { parseAstGrepJson } from "../src/output.ts";
import type { NormalizedAstGrepInput } from "../src/schema.ts";

const here = dirname(fileURLToPath(import.meta.url));

test("runs bundled ast-grep against a fixture", async () => {
	const input: NormalizedAstGrepInput = {
		command: "run",
		pattern: "console.log($A)",
		language: "ts",
		paths: ["fixtures"],
		globs: [],
		json: "compact",
		maxResults: 10,
		timeoutMs: 30_000,
		includeRaw: false,
	};
	const binary = await resolveAstGrepBinary(join(here, "..", "src"));
	const args = buildAstGrepArgs(input);
	const result = await runProcess(binary, args, { cwd: here, timeoutMs: 30_000 });
	assert.equal(result.code, 0, result.stderr);
	const matches = parseAstGrepJson(result.stdout, "compact");
	assert.equal(matches.length, 2);
	assert.deepEqual(matches.map((match) => match.file), ["fixtures/sample.ts", "fixtures/sample.ts"]);
});
