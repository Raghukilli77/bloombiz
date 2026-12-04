import assert from "node:assert/strict";
import { test } from "node:test";
import {
  compact,
  validateEmail,
  validateList,
  validatePassword,
  validatePhone,
} from "../src/lib/validation.ts";

test("email", () => {
  assert.equal(validateEmail("name@company.com"), undefined);
  assert.ok(validateEmail(""));
  assert.ok(validateEmail("name@company"));
});

test("phone accepts common formats and rejects short or lettered input", () => {
  assert.equal(validatePhone("+91 98765 43210"), undefined);
  assert.equal(validatePhone("(040) 2345-6789"), undefined);
  assert.ok(validatePhone("12345"));
  assert.ok(validatePhone("98765abcde"));
});

test("password minimum length", () => {
  assert.ok(validatePassword("short"));
  assert.equal(validatePassword("long-enough-1"), undefined);
});

test("list needs at least one non-empty item", () => {
  assert.ok(validateList(" , ,", "need one"));
  assert.equal(validateList("a, b", "need one"), undefined);
});

test("compact drops undefined entries", () => {
  assert.deepEqual(compact({ a: "x", b: undefined }), { a: "x" });
});
