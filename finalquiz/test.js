"use strict";

const assert = require("node:assert/strict");
const demo = require("./app.js");

const frequencies = demo.letterFrequency("my hovercraft is full of eels");
assert.equal(frequencies.a, 1);
assert.equal(frequencies.e, 3);
assert.equal(frequencies.f, 3);
assert.equal(frequencies.l, 3);
assert.equal(frequencies[" "], undefined);

const example = demo.EXAMPLES[0];
const weights0 = [0, 0, 0, 0, 0];
const weights1 = [1, 0, 0, 1, 1];
assert.equal(demo.dot(example, weights0), 0);
assert.equal(demo.dot(example, weights1), 2);
assert.deepEqual(demo.vectorAdd(weights0, example), [1, 0, 1, 0, 1]);
assert.deepEqual(demo.vectorSubtract(weights1, example), [0, 0, -1, 1, 0]);

const posterior = demo.bayesPosterior(1 / 100000, 0.95, 0.005);
assert.ok(Math.abs(posterior - 0.001896415774186787) < 1e-12);

const metrics = demo.classificationMetrics(4, 1, 2, 3);
assert.equal(metrics.precision, 0.8);
assert.ok(Math.abs(metrics.recall - 2 / 3) < 1e-12);
assert.ok(Math.abs(metrics.f1 - 8 / 11) < 1e-12);

assert.deepEqual(demo.reconstructWeight([0, 0, 0, 0], demo.EXAMPLES), [0, 0, 0, 0, 0]);
assert.deepEqual(demo.reconstructWeight([0, 1, 0, 0], demo.EXAMPLES), [1, 1, 0, 0, 0]);
assert.equal(demo.dot(demo.EXAMPLES[1], demo.EXAMPLES[0]), 1);

const probabilities = demo.softmax([1.2, 0.3]);
assert.ok(Math.abs(probabilities.reduce((sum, value) => sum + value, 0) - 1) < 1e-12);
assert.ok(probabilities[0] > probabilities[1]);

assert.equal(demo.QUESTIONS.length, 10);
assert.equal(demo.QUESTIONS.reduce((sum, question) => sum + question.points, 0), 100);
const scenes = demo.QUESTIONS.flatMap((question) => question.steps);
assert.equal(new Set(scenes).size, scenes.length);
for (const scene of scenes) {
  const html = demo.renderScene(scene);
  assert.match(html, /class="scene"/);
  assert.ok(!html.includes("Choose a problem"), `Missing scene renderer: ${scene}`);
}

console.log(`All tests passed across ${demo.QUESTIONS.length} questions and ${scenes.length} walkthrough steps.`);
