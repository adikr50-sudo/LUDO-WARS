"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const Rules = require("../game-rules.js");

test("a token at home can leave only on a six", () => {
  assert.deepEqual(Rules.legalMoves([-1, -1, 0, 12], 5), [2, 3]);
  assert.deepEqual(Rules.legalMoves([-1, -1], 6), [0, 1]);
});

test("a token needs an exact roll to reach the finish", () => {
  assert.deepEqual(Rules.legalMoves([55, 56], 1), [0]);
  assert.deepEqual(Rules.legalMoves([55, 56], 2), []);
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

test("capture candidates include opponents on the same unsafe square", () => {
  const tokens = [[0, -1, -1, -1], [39, -1, -1, -1], [26, -1, -1, -1], [-1, -1, -1, -1]];
  const starts = [0, 13, 26, 39];
  assert.deepEqual(
    Rules.captureCandidates(tokens, starts, [0, 1, 2, 3], 0, 0, [8, 13, 21]),
    [{ player: 1, token: 0 }, { player: 2, token: 0 }]
  );
});

test("safe squares prevent capture", () => {
  const tokens = [[0, -1, -1, -1], [39, -1, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1]];
  assert.deepEqual(Rules.captureCandidates(tokens, [0, 13, 26, 39], [0, 1], 0, 0, [0]), []);
});

test("a player cannot capture their own token", () => {
  const tokens = [[0, 0, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1], [-1, -1, -1, -1]];
  assert.deepEqual(Rules.captureCandidates(tokens, [0, 13, 26, 39], [0, 1], 0, 0, []), []);
});


test("finished and malformed token positions are never legal moves", () => {
  assert.deepEqual(Rules.legalMoves([56, 57, -2, 1.5], 6), []);
});

test("tokens at home and in the finish lane cannot be captured", () => {
  const tokens = [[0, -1, -1, -1], [-1, 51, 56, -1], [-1, -1, -1, -1], [-1, -1, -1, -1]];
  assert.deepEqual(Rules.captureCandidates(tokens, [0, 13, 26, 39], [0, 1], 0, 0, []), []);
});

test("capture rejects malformed progress and player input", () => {
  const tokens = [[0], [0], [], []];
  assert.deepEqual(Rules.captureCandidates(tokens, [0, 13, 26, 39], [0, 1], 0, 51, []), []);
  assert.deepEqual(Rules.captureCandidates(tokens, [0, 13, 26, 39], [0, 1], 9, 0, []), []);
});


test("capture ignores fractional and out-of-range opponent progress", () => {
  const tokens = [[0, -1, -1, -1], [0.5, 51, 56, -1], [-1, -1, -1, -1], [-1, -1, -1, -1]];
  assert.deepEqual(Rules.captureCandidates(tokens, [0, 13, 26, 39], [0, 1], 0, 0, []), []);
});


test("landing square rejects invalid track positions", () => {
  assert.equal(Number.isNaN(Rules.landingSquare(52, 0)), true);
  assert.equal(Number.isNaN(Rules.landingSquare(1.5, 2)), true);
  assert.equal(Number.isNaN(Rules.landingSquare(0, 51)), true);
});

test("capture ignores invalid starts and duplicate active players", () => {
  const tokens = [[0, -1, -1, -1], [39, -1, -1, -1], [], []];
  assert.deepEqual(Rules.captureCandidates(tokens, [0, 13.5, 26, 39], [0, 1], 0, 0, []), []);
  assert.deepEqual(Rules.captureCandidates(tokens, [0, 13, 26, 39], [0, 1, 1], 0, 0, []), [{ player: 1, token: 0 }]);
});

test("capture safely ignores non-player entries", () => {
  const tokens = [[0, -1, -1, -1], [39, -1, -1, -1], [], []];
  assert.deepEqual(Rules.captureCandidates(tokens, [0, 13, 26, 39], [0, 1, 99, "2", null], 0, 0, []), [{ player: 1, token: 0 }]);
});


test("two-player mode uses opposite teams and four-player mode uses all teams", () => {
  assert.deepEqual(Rules.activePlayers(2), [0, 2]);
  assert.deepEqual(Rules.activePlayers(4), [0, 1, 2, 3]);
  assert.deepEqual(Rules.activePlayers(3), []);
});

test("a player wins only after all four tokens reach the finish", () => {
  assert.equal(Rules.hasWon([56, 56, 56, 56]), true);
  assert.equal(Rules.hasWon([56, 56, 55, 56]), false);
  assert.equal(Rules.hasWon([56, 56, 56]), false);
});

test("three consecutive sixes trigger a lost turn", () => {
  assert.equal(Rules.shouldLoseTurnForThreeSixes(2), false);
  assert.equal(Rules.shouldLoseTurnForThreeSixes(3), true);
  assert.equal(Rules.shouldLoseTurnForThreeSixes(0), false);
});

test("six, capture, or finishing grants another turn", () => {
  assert.equal(Rules.shouldRetainTurn(6, false, false), true);
  assert.equal(Rules.shouldRetainTurn(3, true, false), true);
  assert.equal(Rules.shouldRetainTurn(2, false, true), true);
  assert.equal(Rules.shouldRetainTurn(4, false, false), false);
});


test("valid saved game snapshots restore only known legal phases", () => {
  const base = { N: 4, MODE: "ai", act: [0, 1, 2, 3], tk: [[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]], cur: 0, phase: "roll", dv: 0, sixes: 1 };
  assert.equal(Rules.isValidSnapshot(base), true);
  assert.equal(Rules.isValidSnapshot({...base, phase: "move", dv: 6}), true);
  assert.equal(Rules.isValidSnapshot({...base, phase: "move", dv: 2}), false);
  assert.equal(Rules.isValidSnapshot({...base, phase: "roll", dv: 6}), false);
  assert.equal(Rules.isValidSnapshot({...base, sixes: 3}), false);
  assert.equal(Rules.isValidSnapshot({...base, cur: 9}), false);
  assert.equal(Rules.isValidSnapshot({...base, act: [0, 1, 2, 3], N: 2}), false);
});

test("saved games reject corrupt token rows and already-won finished states", () => {
  const base = { N: 2, MODE: "local", act: [0, 2], tk: [[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]], cur: 0, phase: "roll", dv: 0, sixes: 0 };
  assert.equal(Rules.isValidSnapshot(base), true);
  assert.equal(Rules.isValidSnapshot({...base, tk: [[56,56,56,56],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]]}), false);
  assert.equal(Rules.isValidSnapshot({...base, tk: [[-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]]}), false);
  assert.equal(Rules.isValidSnapshot({...base, phase: "anim"}), false);
});


test("AI threat analysis detects an opponent one to six steps away", () => {
  const tokens = [[10,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];
  assert.equal(Rules.isThreatened(tokens, [0,13,26,39], [0,1,2,3], 1, 0, []), true);
  assert.equal(Rules.isThreatened(tokens, [0,13,26,39], [0,1,2,3], 1, 7, []), false);
});

test("AI threat analysis respects safe squares and base exits", () => {
  const tokens = [[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]];
  assert.equal(Rules.isThreatened(tokens, [0,13,26,39], [0,1,2,3], 0, 13, []), true);
  assert.equal(Rules.isThreatened(tokens, [0,13,26,39], [0,1,2,3], 0, 13, [13]), false);
});
