// Checks the holidays and the holiday shelf of Ye Olde Shoppe (issue #123).
// Run: node scripts/shop-test.mjs
import assert from 'node:assert/strict';

const box = new Map();
globalThis.localStorage = /** @type {any} */ ({ getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, String(v)), removeItem: (k) => box.delete(k) });
const { easter, holiday, holidays, holidaysAt } = await import('../src/lib/holidays.js');
const { ITEMS, inventory } = await import('../src/lib/inventory.js');
const { POLICIES } = await import('../src/lib/insurance.js');
const S = await import('../src/lib/shop.js');
const { earn, gold } = await import('../src/lib/purse.js');

// Easter Sundays, from the calendar.
for (const [y, m, d] of [[2024, 3, 31], [2025, 4, 20], [2026, 4, 5], [2027, 3, 28], [2028, 4, 16], [2029, 4, 1], [2030, 4, 21], [2038, 4, 25], [2049, 4, 18]]) assert.deepEqual(easter(y), [m, d], String(y));
const text = (d) => `${d.getMonth() + 1}/${d.getDate()}`;
const all = Object.fromEntries(holidays(2027).map((h) => [h.id, `${text(h.from)}-${text(h.to)}`]));
assert.deepEqual(all, {
	newyear: '12/31-1/1', berchtold: '1/1-1/2', mlk: '1/18-1/18', presidents: '2/15-2/15', easter: '3/26-3/29', ascension: '5/6-5/6', whit: '5/17-5/17',
	memorial: '5/31-5/31', juneteenth: '6/19-6/19', july4: '7/4-7/4', national: '8/1-8/1', labor: '9/6-9/6', halloween: '10/31-10/31', veterans: '11/11-11/11',
	thanksgiving: '11/25-11/25', blackfriday: '11/26-11/26', nicholas: '12/6-12/6', christmas: '12/24-12/25', stephen: '12/25-12/26',
});
const on = (y, m, d, before = 0) => holidaysAt(new Date(y, m - 1, d), before).map((h) => h.id).sort();
assert.deepEqual(on(2027, 1, 1), ['berchtold', 'newyear']);
assert.deepEqual(on(2027, 12, 25), ['christmas', 'stephen']);
assert.deepEqual(on(2027, 12, 31), ['newyear']);
assert.deepEqual(on(2027, 12, 30, 2), ['berchtold', 'newyear']);
assert.deepEqual(on(2027, 7, 29, 2), []);
assert.deepEqual(on(2027, 7, 30, 2), ['national']);
assert.deepEqual(on(2027, 8, 2, 2), []);
assert.equal(holidaysAt(new Date(2027, 11, 31))[0].year, 2028);
// No sale on days that are only Swiss.
assert.deepEqual([[8, 1], [12, 6], [12, 26], [1, 2], [3, 26], [7, 4], [12, 25], [12, 31]].map(([m, d]) => holiday(new Date(2027, m - 1, d))), ['', '', '', '', '', 'the Fourth of July', 'Christmas', 'New Year’s']);

// Every holiday has something, and nothing is for a holiday that doesn't exist.
const ids = holidays(2027).map((h) => h.id);
for (const id of ids) assert.ok(S.SPECIALS.some((x) => x.on.includes(id)), id);
for (const x of S.SPECIALS) for (const id of x.on) assert.ok(ids.includes(id), `${x.id}: ${id}`);
for (const h of holidays(2027).filter((x) => x.country === 'ch')) for (const id of ['policy', 'zurich']) assert.ok(S.SPECIALS.find((x) => x.id === id)?.on.includes(h.id), h.id);

// The rate is the same all day, moves from day to day, and is never in anybody's favor.
const seen = new Set();
for (let day = 20000; day < 20400; day++) {
	const r = S.rates(day);
	assert.deepEqual(r, S.rates(day));
	assert.ok(r.$ >= 1 && r.$ <= 1.6 && r.CHF >= 1.15 && r.CHF <= 1.8);
	seen.add(r.CHF);
}
assert.ok(seen.size > 30);

// Buying everything, on its own day. The clock is moved, not the shop.
const Real = Date;
const at = (y, m, d) => {
	const now = new Real(y, m - 1, d, 12).getTime();
	globalThis.Date = /** @type {any} */ (class extends Real {
		constructor(...a) { a.length ? super(.../** @type {[any]} */ (a)) : super(now); }
		static now() { return now; }
	});
};
at(2027, 9, 20);
assert.deepEqual(S.specials(), []);
earn(1e7);
for (const h of holidays(2027).filter((x) => x.id !== 'newyear')) {
	at(2027, h.from.getMonth() + 1, h.from.getDate());
	for (const x of S.specials()) {
		if (S.hasSpecial(x)) continue;
		const [had, cans, cost] = [gold(), S.cans()[x.id] ?? 0, S.changed(x)];
		assert.ok(cost.all > x.cost * S.rates()[x.money]);
		assert.deepEqual(S.buySpecial(x.id).wrong, undefined, x.id);
		assert.equal(had - gold(), cost.all, x.id);
		if (x.n) assert.equal(S.cans()[x.id], cans + x.n, x.id);
		else if (!['box', 'policy', 'zurich'].includes(x.id)) {
			assert.ok(ITEMS[x.id] && inventory().includes(x.id), x.id);
			assert.equal(S.buySpecial(x.id).wrong, 'out');
		}
	}
}
assert.ok(S.hasZurich() && S.useZurich() && !S.hasZurich() && !S.useZurich());
assert.equal(S.glassesYear(), 2027);
// Leftovers: four days.
at(2027, 11, 25);
S.addCans(['leftovers'], 4);
at(2027, 11, 28);
assert.ok(S.cans().leftovers);
at(2027, 11, 29);
assert.ok(!S.cans().leftovers);
// Next year's glasses are new ones.
at(2028, 1, 1);
assert.ok(!S.hasSpecial({ id: 'glasses' }));
// Insurance never pays more than it cost.
at(2027, 8, 1);
for (const p of POLICIES) {
	if (!S.policies()[p.id]) continue;
	const price = S.policies()[p.id];
	const had = gold();
	const c = S.claim(p.id);
	assert.ok(c && c.paid < price / 2 && gold() - had === c.paid);
	assert.equal(S.claim(p.id), null);
}
assert.ok(S.buySpecial('lamp').wrong === 'out', 'only around its holiday');
console.log('ok: holidays, rates, and everything on the holiday shelf');
