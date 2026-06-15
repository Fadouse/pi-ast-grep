import test from "node:test";
import assert from "node:assert/strict";
import { formatMatchSummary, parseAstGrepJson, shouldTreatExitCodeAsSuccess } from "../src/output.ts";
import type { ProcessResult } from "../src/cli.ts";
import type { NormalizedAstGrepInput } from "../src/schema.ts";

const input: NormalizedAstGrepInput = {
	command: "run",
	pattern: "console.log($A)",
	paths: ["."],
	globs: [],
	json: "compact",
	maxResults: 1,
	timeoutMs: 30_000,
	includeRaw: false,
};

test("parses compact ast-grep JSON", () => {
	const matches = parseAstGrepJson('[{"file":"src/a.ts","text":"console.log(1)","range":{"start":{"line":0,"column":0}}}]', "compact");
	assert.equal(matches.length, 1);
	assert.equal(matches[0]?.file, "src/a.ts");
});

test("parses stream ast-grep JSON", () => {
	const matches = parseAstGrepJson('{"file":"a.ts"}\n{"file":"b.ts"}\n', "stream");
	assert.deepEqual(matches.map((match) => match.file), ["a.ts", "b.ts"]);
});

test("formats match summary with one-based locations and omitted count", () => {
	const summary = formatMatchSummary(input, [
		{
			file: "src/a.ts",
			language: "TypeScript",
			lines: "console.log(1)",
			range: { start: { line: 2, column: 4 } },
			metaVariables: { single: { A: { text: "1" } } },
		},
		{ file: "src/b.ts", range: { start: { line: 0, column: 0 } } },
	]);
	assert.match(summary.text, /found 2 matches/);
	assert.match(summary.text, /Showing 1; 1 omitted/);
	assert.match(summary.text, /src\/a.ts:3:5/);
	assert.match(summary.text, /\$A=1/);
	assert.equal(summary.shownCount, 1);
});

test("treats ast-grep no-match exit code as success", () => {
	const processResult: ProcessResult = {
		command: "ast-grep",
		args: [],
		cwd: ".",
		code: 1,
		signal: null,
		stdout: "[]\n",
		stderr: "",
		timedOut: false,
		aborted: false,
	};
	assert.equal(shouldTreatExitCodeAsSuccess(processResult, []), true);
});

test("treats stream no-match exit code as success", () => {
	const processResult: ProcessResult = {
		command: "ast-grep",
		args: [],
		cwd: ".",
		code: 1,
		signal: null,
		stdout: "",
		stderr: "",
		timedOut: false,
		aborted: false,
	};
	assert.equal(shouldTreatExitCodeAsSuccess(processResult, []), true);
});

test("does not treat timed-out or aborted processes as success", () => {
	const processResult: ProcessResult = {
		command: "ast-grep",
		args: [],
		cwd: ".",
		code: 0,
		signal: null,
		stdout: "[]\n",
		stderr: "",
		timedOut: true,
		aborted: false,
	};
	assert.equal(shouldTreatExitCodeAsSuccess(processResult, []), false);
	assert.equal(shouldTreatExitCodeAsSuccess({ ...processResult, timedOut: false, aborted: true }, []), false);
});
