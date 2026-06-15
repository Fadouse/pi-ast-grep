import test from "node:test";
import assert from "node:assert/strict";
import { normalizeAstGrepInput } from "../src/schema.ts";

test("normalize defaults run inputs and strips leading @ paths", () => {
	const input = normalizeAstGrepInput({ pattern: "console.log($A)", paths: ["@src"] });
	assert.equal(input.command, "run");
	assert.equal(input.json, "compact");
	assert.equal(input.timeoutMs, 30_000);
	assert.deepEqual(input.paths, ["src"]);
});

test("normalize rejects run without pattern or kind", () => {
	assert.throws(() => normalizeAstGrepInput({}), /requires either pattern or kind/);
});

test("normalize rejects mutually exclusive pattern and kind", () => {
	assert.throws(() => normalizeAstGrepInput({ pattern: "$A", kind: "identifier" }), /pattern or kind, not both/);
});

test("normalize allows scan with default config discovery", () => {
	const input = normalizeAstGrepInput({ command: "scan", paths: ["."] });
	assert.equal(input.command, "scan");
	assert.deepEqual(input.paths, ["."]);
});

test("normalize rejects run-only parameters in scan mode", () => {
	assert.throws(() => normalizeAstGrepInput({ command: "scan", pattern: "$A" }), /only valid with command=run/);
});

test("normalize rejects path-like values that become empty after @ stripping", () => {
	assert.throws(() => normalizeAstGrepInput({ pattern: "$A", paths: ["@"] }), /after stripping/);
	assert.throws(() => normalizeAstGrepInput({ pattern: "$A", config: "@" }), /after stripping/);
	assert.throws(() => normalizeAstGrepInput({ command: "scan", rule: "@" }), /after stripping/);
});
