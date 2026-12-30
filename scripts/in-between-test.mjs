// Pictures between two steps (src/scripts/roll/in-between.js): half way there, and the rules never notice.
import assert from 'node:assert/strict';
import { inBetween, third } from '../src/scripts/roll/in-between.js';

const s = { ship: { x: 10, y: 5 }, shots: [{ x: 0, y: 100 }] };
const between = inBetween((keep) => {
	keep(s.ship, 'x', 'y');
	for (const p of s.shots) keep(p, 'x', 'y');
});
const seen = (part) => {
	let is;
	between.draw(part, () => (is = structuredClone(s)));
	return is;
};
assert.deepEqual(seen(0.5), s, 'nothing before the first step');
between.note();
s.ship.x = 14;
s.shots[0].y = 0; // over the edge
s.shots.push({ x: 7, y: 7 }); // new
const after = structuredClone(s);
assert.equal(seen(0).ship.x, 10);
assert.equal(seen(0.25).ship.x, 11);
assert.equal(seen(1).ship.x, 14);
assert.equal(seen(0.5).shots[0].y, 0, 'a jump is not a move');
assert.deepEqual(seen(0.5).shots[1], { x: 7, y: 7 }, 'what is new is where it is');
assert.deepEqual(s, after, 'everything is back');
assert.throws(() => between.draw(0.5, () => { throw new Error('no'); }));
assert.deepEqual(s, after, 'also when drawing fails');
between.forget();
assert.deepEqual(seen(0.5), after);
assert.equal(third(1.3), 4 / 3);
console.log('in between: ok');
