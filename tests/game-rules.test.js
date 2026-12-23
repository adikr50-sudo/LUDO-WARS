import test from "node:test";
import assert from "node:assert/strict";
import {legalMoves,landing,SAFE,COLORS,NAMES} from "../game-rules.js";
test("four warrior teams and colors are defined",()=>{assert.equal(COLORS.length,4);assert.equal(NAMES.length,4);});
test("a six launches a warrior from base",()=>{assert.deepEqual(legalMoves([-1,-1,-1,-1],6),[0,1,2,3]);});
test("a non-six cannot launch from base",()=>{assert.deepEqual(legalMoves([-1,-1],3),[]);});
test("legal progress does not overshoot finish",()=>{assert.deepEqual(legalMoves([54,55,56,-1],2),[0,1]);assert.deepEqual(legalMoves([55,54,-1,-1],2),[0,1]);});
test("landing wraps around the 52-square track",()=>{assert.equal(landing(49,5),2);});
test("safe squares are defined",()=>{assert.ok(SAFE.includes(0));assert.ok(SAFE.includes(26));});
