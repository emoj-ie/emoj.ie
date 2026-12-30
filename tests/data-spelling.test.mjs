import assert from "node:assert/strict";
import test from "node:test";
import { spelled } from "../site/data-pipeline/spelling.mjs";

const leon = {
  hexcode: "1F3F4-E0065-E0073-E0063-E006C-E007F",
  annotation: "castile and le\uFFFDn flag",
  tags: "",
  openmoji_tags: "castile and le\uFFFDn, leon",
};

test("the flag of Castile and León is spelled properly", () => {
  const fixed = spelled(leon);
  assert.equal(fixed.annotation, "castile and león flag");
  assert.equal(fixed.openmoji_tags, "castile and león, leon");
});

test("an unreadable character anywhere else is left to be reported", () => {
  const other = { ...leon, hexcode: "1F600", annotation: "caf\uFFFD" };
  assert.deepEqual(spelled(other), other);
  assert.equal(
    spelled({ ...leon, annotation: "x\uFFFDy" }).annotation,
    "x\uFFFDy",
  );
});
