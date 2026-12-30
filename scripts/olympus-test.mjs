// What Olympus wants before Deus Mode (src/lib/achievements.js): npm run check:olympus
import assert from 'node:assert/strict';

const store = new Map();
globalThis.localStorage = {
	getItem: (k) => store.get(k) ?? null,
	setItem: (k, v) => void store.set(k, String(v)),
	removeItem: (k) => void store.delete(k),
};
globalThis.dispatchEvent ??= () => true;
globalThis.CustomEvent ??= class {};

const a = await import('../src/lib/achievements.js');
const { vault } = await import('../src/lib/vault.js');
const { games, goalText } = await import('../src/lib/games.js');
const { FOUND_WORDS } = await import('../src/lib/found-words.js');
const set = (key, value) => vault.setItem(key, JSON.stringify(value));
const run = (score, level, more = {}) => ({ score, at: 1, level, ...more });
const olympus = (more) => set('secrets.olympus', { secrets: [], played: [], won: [], terminal: false, unlocked: 0, zeusPending: false, ...more });
const all = a.PLAY_GAMES.map((g) => g.slug);
const secrets = a.SECRETS.slice(0, a.SECRETS_NEEDED);

// Every game but the two that have to be won has a goal.
assert.equal(a.PLAY_GAMES.length, games.length - 2);
for (const g of a.PLAY_GAMES) assert.ok(g.goal === 'win' || g.goal > 0, `${g.slug} has no goal in games.js`);
assert.ok(a.PLAY_GAMES.every((g) => goalText(g)));
assert.equal(a.SECRETS_NEEDED, Math.floor(a.SECRETS.length * 0.7));
// The inventory has words for every secret.
assert.deepEqual(Object.keys(FOUND_WORDS).sort(), [...a.SECRETS].sort());

// Nothing found.
assert.equal(a.olympusStatus().all, false);
assert.equal(a.olympusTodo().length, 6);

// Progress from before: runs that were only in the scores count, and so do their goals.
set('itchy-sweater-vigil.scores', [run(99999, 'medium')]);
assert.deepEqual([a.olympusStatus().played, a.olympusStatus().wins], [1, 1]);
set('itchy-sweater-vigil.scores', [{ score: 99999, at: 1 }]); // before there were levels: medium
assert.equal(a.olympusStatus().wins, 1);
// Not on easy, not in Deus Mode, not below the goal, and Paddle Fury has to be won.
for (const e of [run(99999, 'easy'), run(99999, 'hard', { deus: true }), run(10, 'hard')]) {
	set('itchy-sweater-vigil.scores', [e]);
	assert.deepEqual([a.olympusStatus().played, a.olympusStatus().wins], [1, 0]);
}
set('paddle-fury-twentyone.scores', [run(30, 'medium')]);
assert.equal(a.olympusStatus().wins, 0);
set('paddle-fury-twentyone.scores', [run(18, 'medium', { won: true })]);
assert.equal(a.olympusStatus().wins, 1);
store.clear();

// A good run is remembered when the scores are forgotten. A win on hard needs no goal.
set('banana-raptor-sprint.scores', [run(90, 'medium')]);
a.noteGameEnded('banana-raptor-sprint', { level: 'medium' });
a.noteGameEnded('drowsy-cushion-parade', { level: 'hard', won: true });
a.noteGameEnded('grudge-gouda-rooftops', { level: 'hard', won: true, deus: true });
store.delete('banana-raptor-sprint.scores');
assert.equal(a.olympusStatus().wins, 2);
store.clear();

// The last thing unlocks it, whatever it is.
const nearly = { terminal: true, played: all, won: ['queen-spade-heartbreak', 'velvet-deck-patience', ...all.slice(0, 2)], secrets };
olympus(nearly);
assert.deepEqual(a.olympusTodo(), ['win or score high in 3 of them, on medium or harder (2/3)']);
assert.equal(a.noteGameEnded(all[2], { level: 'medium', won: true }), true);
assert.ok(a.olympusUnlocked() && a.zeusPending());
olympus({ ...nearly, won: [...nearly.won, all[2]], secrets: secrets.slice(1) });
assert.equal(a.noteSecret(secrets[0]), true);
// A run that was dropped for a new one reached the last goal.
olympus(nearly);
set(`${all[4]}.scores`, [run(99999, 'medium')]);
assert.equal(a.noteGamePlayed(all[0]), true);
store.clear();

// Whoever has it keeps it: by the old rules, or from the terminal alone.
olympus({ unlocked: 5, played: all.slice(0, 5), secrets: a.SECRETS.slice(0, 10) });
assert.ok(a.olympusUnlocked() && a.olympusStatus().unlocked);
assert.equal(a.noteSecret(a.SECRETS[12]), false);
assert.equal(a.olympusUnlockedAt(), 5);
store.clear();
set('green-glass-terminal.progress', { deus: 7 });
assert.equal(a.olympusUnlockedAt(), 7);

console.log(`ok: ${a.PLAY_GAMES.length} games, ${a.SECRETS_NEEDED} of ${a.SECRETS.length} secrets`);
