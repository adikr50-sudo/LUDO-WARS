"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Rules = require("../game-rules.js");

test("a token at home can leave only on a six", () => {
  assert.deepEqual(Rules.legalMoves([-1, -1, 0, 12], 5), [2, 3]);
  assert.deepEqual(Rules.legalMoves([-1, -1], 6), [0, 1]);
});

test("a token needs an exact roll to reach the finish", () => {
  assert.deepEqual(Rules.legalMoves([54, 55, 56], 1), [1]);
  assert.deepEqual(Rules.legalMoves([54, 55, 56], 2), []);
});

test("tokens may move onto the final square with an exact six", () => {
  assert.deepEqual(Rules.legalMoves([50], 6), [0]);
});

test("track positions wrap around the 52-square loop", () => {
  assert.equal(Rules.landingSquare(49, 5), 2);
});

test("safe squares are recognized and ordinary squares are not", () => {
  const safe = [0, 8, 13, 21, 26, 34, 39, 47];
  assert.equal(Rules.isSafeSquare(26, safe), true);
  assert.equal(Rules.isSafeSquare(27, safe), false);
});

test("invalid dice values produce no legal moves", () => {
  assert.deepEqual(Rules.legalMoves([-1, 0], 0), []);
  assert.deepEqual(Rules.legalMoves([-1, 0], 7), []);
});
