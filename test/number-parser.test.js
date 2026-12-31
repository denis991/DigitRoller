import test from "node:test";
import assert from "node:assert/strict";
import { parseNumberRun } from "../src/number-parser.js";

test("preserves the first numeric run, prefix, and suffix", () => {
  assert.deepEqual(parseNumberRun("USD -12,50 per item"), {
    left: "USD -", num: "12,50", right: " per item", sep: ",", ints: "12", fracs: "50"
  });
});

test("keeps the original automatic separator heuristic for compatibility", () => {
  assert.deepEqual(parseNumberRun("1,234.50"), {
    left: "", num: "1,234.50", right: "", sep: ".", ints: "1234", fracs: "50"
  });
});

test("explicit period mode interprets commas as grouping separators", () => {
  const parsed = parseNumberRun("1,234.50 USD", { decimalSeparator: "." });
  assert.equal(parsed.ints, "1234");
  assert.equal(parsed.fracs, "50");
  assert.equal(parsed.sep, ".");
});

test("explicit comma mode interprets periods as grouping separators", () => {
  const parsed = parseNumberRun("1.234,50 EUR", { decimalSeparator: "," });
  assert.equal(parsed.ints, "1234");
  assert.equal(parsed.fracs, "50");
  assert.equal(parsed.sep, ",");
});

test("integer-only mode handles multiple grouping separators", () => {
  const parsed = parseNumberRun("1,234,567 views", { decimalSeparator: "none" });
  assert.equal(parsed.ints, "1234567");
  assert.equal(parsed.fracs, "");
  assert.equal(parsed.sep, null);
});

test("retains digit strings without floating-point conversion", () => {
  const huge = "123456789012345678901234567890.000000000000000001";
  const parsed = parseNumberRun(huge, { decimalSeparator: "." });
  assert.equal(parsed.ints, "123456789012345678901234567890");
  assert.equal(parsed.fracs, "000000000000000001");
});

test("returns a stable empty result when the input has no digits", () => {
  assert.deepEqual(parseNumberRun("No numeric value"), {
    left: "No numeric value", num: "", right: "", sep: null, ints: "", fracs: ""
  });
});

test("uses the first number and leaves later numbers in the suffix", () => {
  const parsed = parseNumberRun("between 4 and 12");
  assert.equal(parsed.num, "4");
  assert.equal(parsed.left, "between ");
  assert.equal(parsed.right, " and 12");
});

test("rejects unsupported decimal-separator options", () => {
  assert.throws(() => parseNumberRun("1,2", { decimalSeparator: "auto-detect" }), /decimalSeparator/);
});
