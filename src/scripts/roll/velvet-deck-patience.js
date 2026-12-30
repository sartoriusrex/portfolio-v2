import { vault } from '../../lib/vault.js';
import { summonGoat } from './goat.js';
import { goatComes } from './goat-time.js';
import { DOOM_AT, bestOn, helpFor, keepPerLevel, levelMark, levelOf, levelPicker, toShow } from './levels.js';
import { hidePrize, runEnded } from './prize.js';
import { canMark } from './drinks.js';
import { COLA_BUFF } from '../../lib/soda.js';
import { dismissOn, holdQuiet, releaseQuiet } from '../secrets/fx.js';
import { shareScore } from './share.js';
import { noteGameWon } from '../../lib/achievements.js';
import { FACE_URLS, BACK_URL, GOLD_BACK_URL, cardName, isRed, rankOf, suitOf } from './velvet-deck-patience-cards.js';

let level = 'medium';
// Deus Mode, but never on impossible.
const { deusActive, onDeusChange, goldenPaddle, bailOut, soda } = helpFor(() => level, 'velvet-deck-patience');

/*
	The levels. open: every card is dealt face up. draw: this many, no choice.
	rounds: how often you may go through the stock. Impossible also has no undo,
	one wrong move ends the game, and so does the clock after a minute (DOOM_AT).
	Medium is the game as it was before there were levels.
*/
const LEVEL = {
	easy: { open: true, rounds: Infinity },
	medium: { rounds: Infinity },
	hard: { draw: 3, rounds: 3 },
	impossible: { draw: 3, rounds: 1 },
};

/*
	Solitaire (Klondike): stock, waste, 4 foundations, 7 tableau piles.

	- Cards are 52 persistent <button>s, one per card, living inside 13 pile
	  containers (so Tab walks the piles in order). Moves animate with FLIP.
	- Pointer: drag a card (and everything on it), tap to auto-move it to the
	  best spot, double-click for a foundation. Keyboard: Enter (a click with
	  detail 0) picks up and drops, arrows move between piles.
	- Score = seconds to win (LOWER is better), kept (until 30 days after the last visit) in
	  localStorage "velvet-deck-patience.scores" as [{score, at, draw, level}].
*/

const SLUG = 'velvet-deck-patience';
const SCORE_KEY = `${SLUG}.scores`;
const SCORES_KEPT = 10; // per level
const SCORES_SHOWN = 5;

const FOUNDS = ['f0', 'f1', 'f2', 'f3'];
const TABLEAU = ['t0', 't1', 't2', 't3', 't4', 't5', 't6'];
const PILES = ['stock', 'waste', ...FOUNDS, ...TABLEAU];
const TOP_ROW = ['stock', 'waste', null, 'f0', 'f1', 'f2', 'f3'];
const colOf = (key) => (key[0] === 't' ? +key[1] : TOP_ROW.indexOf(key));
const pileName = (key) =>
	key === 'stock' ? 'stock' : key === 'waste' ? 'waste' : key[0] === 'f' ? `foundation ${+key[1] + 1}` : `pile ${+key[1] + 1}`;

const root = document.documentElement;
const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
const board = $('sol-board');
const tableEl = $('sol-table');
const timeEl = $('sol-time');
const movesEl = $('sol-moves');
const liveEl = $('sol-live');
const newBtn = $('sol-new');
const undoBtn = /** @type {HTMLButtonElement} */ ($('sol-undo'));
const drawBtn = $('sol-draw');
const pauseBtn = /** @type {HTMLButtonElement} */ ($('sol-pause'));
const hintBtn = $('sol-hint');
const pausedEl = $('sol-paused');
const resumeBtn = $('sol-resume');
const restartBtn = $('sol-restart');
const winEl = $('sol-win');
const winTitle = $('sol-win-title');
const winResult = $('sol-win-result');
const againBtn = $('sol-again');
const shareBtn = $('sol-share');
const scoreList = $('sol-score-list');
const scoreEmpty = $('sol-score-empty');

const motionOff = () => root.classList.contains('motion-off');

// ---------- state ----------

/** turns: how often the waste was turned over. @type {{piles: Record<string, number[]>, up: boolean[], draw: number, moves: number, turns: number}} */
let g;
let history = [];
let drawMode = 1;
let seed = 0;
let started = false;
let won = false;
let lost = false; // impossible only
let paused = false;
let autoRunning = false;
let elapsed = 0;
let runningSince = 0;
let saved = 0; // ms a soda takes off the time (or adds: less than 0)
let moreRounds = 0; // Good Health: one more time through the stock
/** @type {{key: string, i: number} | null} */
let held = null;
let ticker = 0;
let goatTimer = 0;
let autoTimer = 0;
let hintTimer = 0;
let lastWin = { secs: 0, moves: 0 };
/** last card focused in each pile (roving focus inside a tableau pile) */
const kbFocus = {};

function mulberry32(a) {
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function randomSeed() {
	try {
		return crypto.getRandomValues(new Uint32Array(1))[0];
	} catch {
		return Math.floor(Math.random() * 2 ** 32);
	}
}

function emptyPiles() {
	return Object.fromEntries(PILES.map((k) => [k, []]));
}

function deal(s = randomSeed()) {
	seed = s >>> 0;
	const rng = mulberry32(seed);
	const deck = [...Array(52).keys()];
	for (let i = 51; i > 0; i--) {
		const j = Math.floor(rng() * (i + 1));
		[deck[i], deck[j]] = [deck[j], deck[i]];
	}
	const piles = emptyPiles();
	const up = Array(52).fill(false);
	const { open, draw = drawMode } = LEVEL[level];
	let k = 0;
	for (let row = 0; row < 7; row++) {
		for (let col = row; col < 7; col++) {
			const id = deck[k++];
			piles[`t${col}`].push(id);
			if (open || col === row) up[id] = true;
		}
	}
	piles.stock = deck.slice(k);
	g = { piles, up, draw, moves: 0, turns: 0 };
	runId = Date.now();
	resetRun();
}

// True once a Divine hint was shown this game (⚡ in the best list).
let hinted = false;
// Tells one game's entry in the score list from the next.
let runId = 0;

function resetRun() {
	hinted = false;
	history = [];
	started = won = lost = paused = autoRunning = false;
	elapsed = runningSince = saved = moreRounds = 0;
	soda.newRun();
	held = null;
	clearInterval(ticker);
	clearTimeout(autoTimer);
}

// ---------- rules ----------

const top = (key, st = g) => {
	const p = st.piles[key];
	return p.length ? p[p.length - 1] : -1;
};

/** The cards you would pick up by grabbing pile[key][idx], or null. */
function runFrom(key, idx, st = g) {
	const p = st.piles[key];
	if (key === 'stock' || idx < 0 || idx >= p.length || !st.up[p[idx]]) return null;
	if (key[0] !== 't') return idx === p.length - 1 ? [p[idx]] : null;
	for (let i = idx; i < p.length - 1; i++) {
		const a = p[i];
		const b = p[i + 1];
		if (!st.up[b] || isRed(a) === isRed(b) || rankOf(a) !== rankOf(b) + 1) return null;
	}
	return p.slice(idx);
}

function canDrop(cards, to, from, st = g) {
	if (!cards || !cards.length || to === from) return false;
	const base = cards[0];
	const t = top(to, st);
	if (to[0] === 'f') {
		if (cards.length !== 1) return false;
		if (t < 0) return rankOf(base) === 1;
		return suitOf(t) === suitOf(base) && rankOf(base) === rankOf(t) + 1;
	}
	if (to[0] === 't') {
		if (t < 0) return rankOf(base) === 13;
		return st.up[t] && isRed(t) !== isRed(base) && rankOf(t) === rankOf(base) + 1;
	}
	return false;
}

function foundationFor(id, from = null, st = g) {
	return FOUNDS.find((f) => canDrop([id], f, from, st)) ?? null;
}

const isWon = (st = g) => FOUNDS.reduce((s, f) => s + st.piles[f].length, 0) === 52;

function snapshot() {
	return { piles: Object.fromEntries(PILES.map((k) => [k, [...g.piles[k]]])), up: [...g.up], moves: g.moves, turns: g.turns };
}

function move(from, idx, to) {
	const cards = runFrom(from, idx);
	if (!cards || !canDrop(cards, to, from)) return null;
	history.push(snapshot());
	g.piles[from].splice(idx);
	g.piles[to].push(...cards);
	let revealed = -1;
	if (from[0] === 't') {
		const t = top(from);
		if (t >= 0 && !g.up[t]) {
			g.up[t] = true;
			revealed = t;
		}
	}
	g.moves++;
	return { cards, revealed };
}

/** Is there anything left to draw, or to turn over? */
const canDraw = (st = g) => st.piles.stock.length > 0 || (st.piles.waste.length > 0 && st.turns + 1 < LEVEL[level].rounds + moreRounds);

/** Good Health: one more turn, although there is none left. */
const forgiven = () => g.piles.waste.length > 0 && soda.is('Good Health');

function drawStock(st = g) {
	const s = st.piles.stock;
	const w = st.piles.waste;
	if (!canDraw(st)) return null;
	const drawn = [];
	if (s.length) {
		const k = Math.min(st.draw, s.length);
		for (let i = 0; i < k; i++) {
			const id = /** @type {number} */ (s.pop());
			st.up[id] = true;
			w.push(id);
			drawn.push(id);
		}
	} else {
		st.turns++;
		while (w.length) {
			const id = /** @type {number} */ (w.pop());
			st.up[id] = false;
			s.push(id);
		}
	}
	return { drawn };
}

/** Best spot for a tap: a foundation, else a tableau pile with cards, else an empty one. */
function bestTarget(key, i) {
	const cards = runFrom(key, i);
	if (!cards) return null;
	if (cards.length === 1 && key[0] !== 'f') {
		const f = foundationFor(cards[0], key);
		if (f) return f;
	}
	let empty = null;
	for (const t of TABLEAU) {
		if (!canDrop(cards, t, key)) continue;
		if (g.piles[t].length) return t;
		// A King that already sits at the bottom of its pile has nowhere better to be.
		if (!empty && !(key[0] === 't' && i === 0)) empty = t;
	}
	return empty;
}

/** The deepest card of a pile you can pick up, with everything on it. */
const firstUp = (key, st = g) => st.piles[key].findIndex((_, i) => runFrom(key, i, st));

/** Deus Mode: one sensible legal move, or a draw, or null. */
function findHint() {
	for (const k of ['waste', ...TABLEAU]) {
		const t = top(k);
		if (t < 0) continue;
		const f = foundationFor(t, k);
		if (f) return { from: k, i: g.piles[k].length - 1, to: f };
	}
	// Moves that turn a face-down card over (or free a column for a King).
	for (const k of TABLEAU) {
		const fu = firstUp(k);
		if (fu <= 0) continue;
		const run = runFrom(k, fu);
		for (const t of TABLEAU) if (canDrop(run, t, k)) return { from: k, i: fu, to: t };
	}
	if (top('waste') >= 0) {
		for (const t of TABLEAU) if (canDrop([top('waste')], t, 'waste')) return { from: 'waste', i: g.piles.waste.length - 1, to: t };
	}
	for (const k of TABLEAU) {
		const p = g.piles[k];
		if (!p.length || firstUp(k) !== 0 || rankOf(p[0]) === 13) continue;
		const run = runFrom(k, 0);
		for (const t of TABLEAU) if (g.piles[t].length && canDrop(run, t, k)) return { from: k, i: 0, to: t };
	}
	if (canDraw() || forgiven()) return { draw: true };
	return null;
}

/** When everything is face up and the stock is empty: the moves that finish it, or null. */
function autoPlan() {
	if (g.piles.stock.length) return null;
	if (TABLEAU.some((k) => g.piles[k].some((id) => !g.up[id]))) return null;
	const sim = { piles: Object.fromEntries(PILES.map((k) => [k, [...g.piles[k]]])), up: [...g.up], draw: g.draw, moves: 0, turns: g.turns };
	const steps = [];
	let idle = 0;
	while (!isWon(sim)) {
		let moved = false;
		for (const k of ['waste', ...TABLEAU]) {
			const t = top(k, sim);
			if (t < 0) continue;
			const f = foundationFor(t, k, sim);
			if (f) {
				sim.piles[k].pop();
				sim.piles[f].push(t);
				steps.push({ from: k, to: f });
				moved = true;
				break;
			}
		}
		if (moved) {
			idle = 0;
			continue;
		}
		const left = sim.piles.stock.length + sim.piles.waste.length;
		if (!left || ++idle > 2 * left + 4) return null;
		if (!drawStock(sim)) return null;
		steps.push({ draw: true });
	}
	return steps;
}

// ---------- DOM ----------

const pileEls = {};
const slotEls = {};
const cardEls = [];

for (const key of PILES) {
	const pel = document.createElement('div');
	pel.className = `sol-pile sol-pile-${key[0]}`;
	pel.setAttribute('role', 'group');
	pel.setAttribute('aria-label', key[0] === 't' ? `Pile ${+key[1] + 1}` : pileName(key)[0].toUpperCase() + pileName(key).slice(1));
	const slot = document.createElement('button');
	slot.type = 'button';
	slot.className = 'sol-slot';
	slot.dataset.pile = key;
	slot.tabIndex = -1;
	const mark = document.createElement('span');
	mark.setAttribute('aria-hidden', 'true');
	mark.textContent = key[0] === 'f' ? 'A' : key[0] === 't' ? 'K' : '';
	slot.append(mark);
	pel.append(slot);
	board.append(pel);
	pileEls[key] = pel;
	slotEls[key] = slot;
}
for (let id = 0; id < 52; id++) {
	const el = document.createElement('button');
	el.type = 'button';
	el.className = 'sol-card';
	el.dataset.id = String(id);
	el.tabIndex = -1;
	cardEls.push(el);
}

/** @type {{w: number, gap: number, cw: number, ch: number, fu: number, fd: number, topY: number, left: number}} */
let M;
function measure() {
	const w = board.clientWidth || 300;
	const gap = Math.max(4, Math.round(w * 0.016));
	// Fill the width on phones, but cap the size on big screens (and short
	// ones), so a long pile still fits on screen. The board centers itself.
	const cap = Math.max(40, Math.min(76, Math.floor((innerHeight * 0.17) / 1.4)));
	const cw = Math.min(cap, Math.floor((w - 6 * gap) / 7));
	const ch = Math.round(cw * 1.4);
	M = {
		w,
		gap,
		cw,
		ch,
		fu: Math.round(ch * 0.27),
		fd: Math.round(ch * 0.11),
		topY: ch + gap * 3,
		left: Math.floor((w - (7 * cw + 6 * gap)) / 2),
	};
	board.style.setProperty('--cw', `${cw}px`);
	board.style.setProperty('--ch', `${ch}px`);
}

function offsetIn(key, i) {
	const p = g.piles[key];
	if (key[0] === 't') {
		let y = 0;
		for (let j = 0; j < i; j++) y += g.up[p[j]] ? M.fu : M.fd;
		return { x: 0, y };
	}
	if (key === 'waste' && g.draw === 3) {
		const k = Math.max(0, i - (p.length - 3));
		return { x: Math.round(k * M.cw * 0.45), y: 0 };
	}
	return { x: 0, y: 0 };
}

function label(id, key, i) {
	if (!g.up[id]) return `Face-down card, ${pileName(key)}`;
	let s = `${cardName(id)}, face up, ${pileName(key)}`;
	const n = g.piles[key].length;
	if (key[0] === 't' && i < n - 1) s += `, under ${n - 1 - i} card${n - 1 - i === 1 ? '' : 's'}`;
	return s;
}

function slotLabel(key) {
	const n = g.piles[key].length;
	if (key === 'stock') {
		const w = g.piles.waste.length;
		if (n) return `Stock, ${n} card${n === 1 ? '' : 's'} left. Draw ${Math.min(g.draw, n)}${soda.is('Sharp Eyes') ? `. Next: ${cardName(top('stock'))}` : ''}`;
		if (w && !canDraw() && !forgiven()) return 'Stock empty, and no turns left';
		if (w) return `Stock empty. Turn the waste over (${w} card${w === 1 ? '' : 's'})`;
		return 'Stock and waste empty';
	}
	if (key === 'waste') return 'Waste, empty';
	if (key[0] === 'f') return `Foundation ${+key[1] + 1}, empty. Aces go here`;
	return `Pile ${+key[1] + 1}, empty. Kings go here`;
}

/** The one element in a pile that Tab stops on. */
function stopFor(key) {
	if (key === 'stock') return slotEls.stock;
	const p = g.piles[key];
	if (!p.length) return slotEls[key];
	const k = kbFocus[key];
	if (k !== undefined && p.includes(k) && g.up[k]) return cardEls[k];
	return cardEls[p[p.length - 1]];
}

function updateTabStops() {
	for (const key of PILES) {
		const stop = stopFor(key);
		slotEls[key].tabIndex = stop === slotEls[key] ? 0 : -1;
		for (const id of g.piles[key]) cardEls[id].tabIndex = cardEls[id] === stop ? 0 : -1;
	}
}

/**
 * Put every card where the state says. Cards that moved glide from where they
 * were (FLIP). focus: an element, or {pile} for that pile's tab stop.
 */
function render({ animate = true, focus = null } = {}) {
	const back = goldenPaddle() ? GOLD_BACK_URL : BACK_URL;
	const active = document.activeElement;
	const hadFocus = active instanceof HTMLElement && board.contains(active) ? active : null;
	const anim = animate && !motionOff();
	const want = new Map();
	for (const key of PILES) g.piles[key].forEach((id, i) => want.set(id, { key, i, ...offsetIn(key, i) }));

	const firsts = new Map();
	if (anim) {
		for (const [id, w] of want) {
			const el = cardEls[id];
			if (!el.isConnected) continue;
			if (el.parentNode !== pileEls[w.key] || el.dataset.x !== String(w.x) || el.dataset.y !== String(w.y) || el.style.transform) {
				firsts.set(id, el.getBoundingClientRect());
			}
		}
	}

	// Only the debug hook deals fewer than 52 cards; drop the leftovers.
	for (let id = 0; id < 52; id++) if (!want.has(id) && cardEls[id].isConnected) cardEls[id].remove();

	// Never shorter than the empty piles: after a win there are no cards left on them.
	let height = M.topY + M.ch;
	for (const key of PILES) {
		const pel = pileEls[key];
		const c = colOf(key);
		pel.style.left = `${M.left + c * (M.cw + M.gap)}px`;
		pel.style.top = `${key[0] === 't' ? M.topY : 0}px`;
		const ids = g.piles[key];
		const inOrder = pel.children.length === ids.length + 1 && ids.every((id, i) => pel.children[i + 1] === cardEls[id]);
		if (!inOrder) for (const id of ids) pel.append(cardEls[id]);
		ids.forEach((id, i) => {
			const el = cardEls[id];
			const w = want.get(id);
			el.style.left = `${w.x}px`;
			el.style.top = `${w.y}px`;
			el.dataset.x = String(w.x);
			el.dataset.y = String(w.y);
			el.dataset.pile = key;
			el.dataset.i = String(i);
			el.style.zIndex = String(i + 1);
			el.style.transform = '';
			el.style.backgroundImage = `url("${g.up[id] || (key === 'stock' && i === ids.length - 1 && soda.is('Sharp Eyes')) ? FACE_URLS[id] : back}")`;
			el.classList.toggle('sol-up', g.up[id]);
			el.inert = key === 'stock';
			el.classList.toggle('sol-held', !!held && held.key === key && i >= held.i);
			el.setAttribute('aria-label', label(id, key, i));
		});
		const slot = slotEls[key];
		slot.hidden = key !== 'stock' && ids.length > 0;
		slot.classList.toggle('sol-slot-cover', key === 'stock' && ids.length > 0);
		slot.classList.toggle('sol-slot-recycle', key === 'stock' && !ids.length && (canDraw() || forgiven()));
		slot.setAttribute('aria-label', slotLabel(key));
		if (key[0] === 't' && ids.length) height = Math.max(height, M.topY + offsetIn(key, ids.length - 1).y + M.ch);
	}
	board.style.height = `${height + M.gap}px`;
	board.classList.toggle('sol-holding', !!held);

	updateTabStops();
	let f = focus && !(focus instanceof HTMLElement) ? stopFor(focus.pile) : focus || hadFocus;
	if (f && f.classList.contains('sol-card') && (!f.isConnected || !g.up[+f.dataset.id])) f = stopFor(f.dataset.pile ?? 'stock');
	if (f && f !== document.activeElement) focusEl(f, f === hadFocus);

	if (firsts.size) {
		const flying = [];
		for (const [id, r0] of firsts) {
			const el = cardEls[id];
			const r1 = el.getBoundingClientRect();
			const dx = r0.left - r1.left;
			const dy = r0.top - r1.top;
			if (!dx && !dy) continue;
			el.style.transition = 'none';
			el.style.transform = `translate(${dx}px, ${dy}px)`;
			el.classList.add('sol-flying');
			flying.push(el);
		}
		if (flying.length) {
			void board.offsetWidth;
			for (const el of flying) {
				el.style.transition = 'transform 190ms cubic-bezier(.2,.7,.3,1)';
				el.style.transform = '';
			}
			setTimeout(() => {
				for (const el of flying) {
					el.style.transition = '';
					el.classList.remove('sol-flying');
				}
			}, 220);
		}
	}
}

function focusEl(el, quiet = false) {
	if (el.classList.contains('sol-card')) kbFocus[el.dataset.pile ?? ''] = +el.dataset.id;
	updateTabStops();
	el.focus({ preventScroll: quiet });
}

board.addEventListener('focusin', (e) => {
	const el = /** @type {HTMLElement} */ (e.target);
	if (el.classList.contains('sol-card') && g.up[+el.dataset.id]) {
		kbFocus[el.dataset.pile ?? ''] = +el.dataset.id;
		updateTabStops();
	}
});

// ---------- actions ----------

function announce(msg) {
	liveEl.textContent = '';
	setTimeout(() => {
		liveEl.textContent = msg;
	}, 50);
}

function busy(on) {
	soda.run(on);
	if (on) holdQuiet('velvet-deck-patience');
	else releaseQuiet('velvet-deck-patience');
}

const inProgress = () => started && !won && !lost && !autoRunning;

function doMove(from, i, to, { focus = null } = {}) {
	const r = move(from, i, to);
	if (!r) return false;
	const more = r.cards.length > 1 ? ` and ${r.cards.length - 1} more` : '';
	announce(`${cardName(r.cards[0])}${more} to ${pileName(to)}.${r.revealed >= 0 ? ` Turned over ${cardName(r.revealed)}.` : ''}`);
	afterAction(focus === 'moved' ? cardEls[r.cards[0]] : focus);
	return true;
}

function doDraw() {
	if (!canDraw() && g.piles.waste.length && soda.once('Good Health', 'Go on, one more time through the stock.')) moreRounds++;
	// Nothing left to draw and nothing left to move: that would be it.
	else if (!canDraw() && g.piles.waste.length && !findHint() && bailOut()) moreRounds++;
	if (!canDraw()) {
		nudge(slotEls.stock);
		announce('Nothing left to draw.');
		return;
	}
	history.push(snapshot());
	const r = /** @type {{drawn: number[]}} */ (drawStock());
	g.moves++;
	announce(r.drawn.length ? `Drew ${r.drawn.map(cardName).join(', then ')}.` : 'Turned the waste over.');
	afterAction(null);
}

function afterAction(focus) {
	if (!started) {
		hidePrize();
		started = true;
		busy(true);
		tStart();
		startTicker();
	}
	burpCards();
	held = null;
	clearHint();
	render({ focus });
	updateStatus();
	if (isWon()) return win();
	const plan = autoPlan();
	if (plan) runAuto(plan);
}

/** Big Burp: turns over the last face-down card of every pile. Undo doesn't turn them back. */
function burpCards() {
	const down = TABLEAU.map((k) => g.piles[k].findLast((id) => !g.up[id])).filter((id) => id !== undefined);
	if (!down.length || !soda.once('Big Burp', 'The cards didn’t see that coming.')) return;
	for (const st of [g, ...history]) for (const id of down) st.up[id] = true;
}

/** Luck was opened in the middle of a game: the next deal is a kind one, even if the can is empty by then. */
let owed = false;
/** This deal was one. */
let kind = false;
const lucky = () => soda.is('Luck') || (owed && level !== 'impossible');

/** Luck: of 12 deals, the one with the aces and twos closest to the top. */
function kindSeed() {
	let best = { seed: 0, cost: Infinity };
	for (let n = 0; n < 12; n++) {
		const seed = randomSeed();
		deal(seed);
		const cost = TABLEAU.reduce((sum, k) => sum + g.piles[k].reduce((c, id, i, p) => c + (rankOf(id) <= 2 ? p.length - 1 - i : 0), 0), 0);
		if (cost < best.cost) best = { seed, cost };
	}
	return best.seed;
}

function runAuto(steps) {
	autoRunning = true;
	tStop();
	updateStatus();
	announce('Everything is face up. Finishing it for you.');
	const step = () => {
		const s = steps.shift();
		if (!s) {
			autoRunning = false;
			win();
			return;
		}
		if (s.draw) drawStock();
		else g.piles[s.to].push(/** @type {number} */ (g.piles[s.from].pop()));
		g.moves++;
		if (motionOff()) {
			step();
			return;
		}
		render();
		updateStatus();
		autoTimer = setTimeout(step, 95);
	};
	if (motionOff()) {
		step();
		render({ animate: false });
		updateStatus();
	} else autoTimer = setTimeout(step, 150);
}

function undo() {
	if (level === 'impossible' || !history.length || won || lost || autoRunning || paused) return;
	const s = history.pop();
	g.piles = s.piles;
	g.up = s.up;
	g.moves = s.moves;
	g.turns = s.turns;
	held = null;
	clearHint();
	render();
	updateStatus();
	announce('Undone.');
}

function cancelHold(msg) {
	if (!held) return;
	held = null;
	render({ animate: false });
	if (msg) announce(msg);
}

function nudge(el) {
	el.classList.remove('sol-nudge');
	void el.offsetWidth;
	el.classList.add('sol-nudge');
	setTimeout(() => el.classList.remove('sol-nudge'), 320);
}

function describeTop(key) {
	const t = top(key);
	return t >= 0 ? cardName(t) : `empty ${pileName(key)}`;
}

/** Enter / Space (or a screen reader click): pick up, drop, draw. */
function keyAction(key, i) {
	if (held) {
		const h = held;
		if (key === h.key) {
			cancelHold('Put back.');
			return;
		}
		const cards = runFrom(h.key, h.i);
		if (!cards || !canDrop(cards, key, h.key)) {
			if (level === 'impossible') return lose(`${cardName(cards ? cards[0] : 0)} can't go on ${describeTop(key)}.`);
			announce(`${cardName(cards ? cards[0] : 0)} can't go on ${describeTop(key)}. Pick another pile, or Escape to put it back.`);
			return;
		}
		held = null;
		doMove(h.key, h.i, key, { focus: 'moved' });
		return;
	}
	if (key === 'stock') {
		doDraw();
		return;
	}
	if (i < 0) {
		announce(`${slotLabel(key)}.`);
		return;
	}
	const cards = runFrom(key, i);
	if (!cards) {
		announce("That card can't be picked up.");
		return;
	}
	held = { key, i };
	render({ animate: false });
	const more = cards.length > 1 ? ` and ${cards.length - 1} more` : '';
	announce(`Picked up ${cardName(cards[0])}${more}. Move to a pile and press Enter to drop it there. Escape puts it back.`);
}

let lastTap = { t: 0, x: 0, y: 0, id: -1 };

function tapAction(key, i, e, el) {
	cancelHold();
	if (key === 'stock') {
		doDraw();
		return;
	}
	if (i < 0) return;
	const id = g.piles[key][i];
	const now = performance.now();
	// Second click of a double-click: the dblclick handler deals with it.
	if (now - lastTap.t < 320 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 14) return;
	lastTap = { t: now, x: e.clientX, y: e.clientY, id };
	if (!g.up[id]) return;
	const target = bestTarget(key, i);
	if (target) doMove(key, i, target);
	else {
		if (level === 'impossible') return lose(`${cardName(id)} had nowhere to go.`);
		nudge(el);
		announce(`No move for ${cardName(id)}.`);
	}
}

let suppressClickUntil = 0;

board.addEventListener('click', (e) => {
	const el = /** @type {HTMLElement | null} */ (/** @type {HTMLElement} */ (e.target).closest('.sol-card, .sol-slot'));
	if (!el || paused || won || lost || autoRunning) return;
	if (performance.now() < suppressClickUntil) return;
	const key = el.dataset.pile ?? '';
	const i = el.classList.contains('sol-card') ? +(el.dataset.i ?? -1) : -1;
	if (e.detail === 0) keyAction(key, i);
	else tapAction(key, i, e, el);
});

board.addEventListener('dblclick', (e) => {
	e.preventDefault();
	if (paused || won || lost || autoRunning) return;
	const id = lastTap.id;
	if (id < 0 || performance.now() - lastTap.t > 700) return;
	if (!(/** @type {HTMLElement} */ (e.target).closest('.sol-card')) || Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) > 14) return;
	const key = PILES.find((k) => g.piles[k].includes(id));
	if (!key || key[0] === 'f' || top(key) !== id || !g.up[id]) return;
	const f = foundationFor(id, key);
	if (f) doMove(key, g.piles[key].length - 1, f);
});

// ---------- drag and drop ----------

let drag = null;

board.addEventListener('pointerdown', (e) => {
	if (e.button !== 0 || paused || won || lost || autoRunning || drag) return;
	const el = /** @type {HTMLElement | null} */ (/** @type {HTMLElement} */ (e.target).closest('.sol-card'));
	if (!el) return;
	const key = el.dataset.pile ?? '';
	const i = +(el.dataset.i ?? -1);
	const cards = runFrom(key, i);
	if (!cards) return;
	drag = { key, i, cards, els: cards.map((c) => cardEls[c]), x0: e.clientX, y0: e.clientY, pid: e.pointerId, moved: false };
	try {
		el.setPointerCapture(e.pointerId);
	} catch {}
});

board.addEventListener('pointermove', (e) => {
	if (!drag || e.pointerId !== drag.pid) return;
	const dx = e.clientX - drag.x0;
	const dy = e.clientY - drag.y0;
	if (!drag.moved) {
		if (Math.hypot(dx, dy) < 6) return;
		drag.moved = true;
		cancelHold();
		clearHint();
		for (const el of drag.els) el.classList.add('sol-dragging');
	}
	e.preventDefault();
	for (const el of drag.els) el.style.transform = `translate(${dx}px, ${dy}px)`;
});

function overlap(a, b) {
	const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
	const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
	return w > 0 && h > 0 ? w * h : 0;
}

function dropTarget(d) {
	const r = d.els[0].getBoundingClientRect();
	let best = null;
	let bestArea = 0;
	for (const key of [...FOUNDS, ...TABLEAU]) {
		if (!canDrop(d.cards, key, d.key)) continue;
		const t = top(key);
		const zone = (t >= 0 ? cardEls[t] : slotEls[key]).getBoundingClientRect();
		const area = overlap(r, zone);
		if (area > bestArea) {
			bestArea = area;
			best = key;
		}
	}
	return best;
}

/** The other pile a card was dropped on, where it doesn't fit. Next to the piles is fine. */
function wrongPile(d) {
	const r = d.els[0].getBoundingClientRect();
	const need = (r.width * r.height) / 3;
	return [...FOUNDS, ...TABLEAU].find((key) => key !== d.key && overlap(r, (top(key) >= 0 ? cardEls[top(key)] : slotEls[key]).getBoundingClientRect()) > need) ?? null;
}

function endDrag(e, cancelled) {
	if (!drag || e.pointerId !== drag.pid) return;
	const d = drag;
	drag = null;
	if (!d.moved) return;
	// The mouse click that ends a drag is not a tap.
	suppressClickUntil = performance.now() + 80;
	for (const el of d.els) el.classList.remove('sol-dragging');
	const target = cancelled ? null : dropTarget(d);
	const wrong = !target && !cancelled && level === 'impossible' ? wrongPile(d) : null;
	if (!target || !doMove(d.key, d.i, target)) render();
	if (wrong) lose(`${cardName(d.cards[0])} can't go on ${describeTop(wrong)}.`);
}

board.addEventListener('pointerup', (e) => endDrag(e, false));
board.addEventListener('pointercancel', (e) => endDrag(e, true));

// ---------- keyboard ----------

function focusPile(key) {
	focusEl(stopFor(key));
}

document.addEventListener('keydown', (e) => {
	const t = /** @type {HTMLElement} */ (e.target);
	if (t.closest('input, textarea, select, [contenteditable="true"]') || e.altKey) return;
	if (document.querySelector('.goat-layer')) return;
	const onBoard = board.contains(t);
	const el = onBoard ? /** @type {HTMLElement | null} */ (t.closest('.sol-card, .sol-slot')) : null;
	const k = e.key;
	if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') {
		if (!inProgress() || paused) return;
		e.preventDefault();
		undo();
		return;
	}
	if (e.ctrlKey || e.metaKey) return;
	if (k === 'p' || k === 'P') {
		if (paused) resume();
		else if (inProgress()) pause();
		else return;
		e.preventDefault();
		return;
	}
	if (k === 'Escape') {
		if (held) cancelHold('Put back.');
		else if (inProgress() && !paused) pause();
		else return;
		e.preventDefault();
		return;
	}
	if ((k === 'u' || k === 'U') && onBoard) {
		e.preventDefault();
		undo();
		return;
	}
	if (!el || paused || won || lost || autoRunning) return;
	const key = el.dataset.pile ?? '';
	const i = el.classList.contains('sol-card') ? +(el.dataset.i ?? -1) : -1;
	const p = g.piles[key];
	switch (k) {
		case 'ArrowLeft':
		case 'ArrowRight': {
			const row = key[0] === 't' ? TABLEAU : TOP_ROW;
			let c = colOf(key);
			const d = k === 'ArrowLeft' ? -1 : 1;
			do c = (c + d + 7) % 7;
			while (!row[c]);
			focusPile(/** @type {string} */ (row[c]));
			break;
		}
		case 'ArrowUp':
			if (key[0] !== 't') return;
			if (i > 0 && g.up[p[i - 1]]) focusEl(cardEls[p[i - 1]]);
			else focusPile(TOP_ROW[colOf(key)] ?? 'waste');
			break;
		case 'ArrowDown':
			if (key[0] !== 't') focusPile(`t${colOf(key)}`);
			else if (i >= 0 && i < p.length - 1) focusEl(cardEls[p[i + 1]]);
			else return;
			break;
		case 'f':
		case 'F': {
			const id = top(key);
			const f = id >= 0 && key[0] !== 'f' && key !== 'stock' && g.up[id] ? foundationFor(id, key) : null;
			if (f) doMove(key, p.length - 1, f, { focus: { pile: key } });
			else announce(id >= 0 && key !== 'stock' ? `${cardName(id)} can't go to a foundation yet.` : 'Nothing to send to a foundation here.');
			break;
		}
		default:
			return;
	}
	e.preventDefault();
});

// ---------- timer, pause ----------

function tStart() {
	if (!runningSince && !document.hidden) runningSince = performance.now();
}
function tStop() {
	if (runningSince) {
		elapsed += performance.now() - runningSince;
		runningSince = 0;
	}
}
const clockText = () => fmt(Math.max(0, Math.floor((elapsedNow() - saved) / 1000))) + (level === 'impossible' ? ` / ${fmt(DOOM_AT)}` : '');
const elapsedNow = () => elapsed + (runningSince ? performance.now() - runningSince : 0);

function fmt(secs) {
	const h = Math.floor(secs / 3600);
	const m = Math.floor((secs % 3600) / 60);
	const s = secs % 60;
	const ss = String(s).padStart(2, '0');
	return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}

function startTicker() {
	clearInterval(ticker);
	let last = performance.now();
	ticker = setInterval(() => {
		const now = performance.now();
		if (runningSince) saved += Math.min(1000, now - last) * (soda.is('Reflexes') ? 0.12 : soda.is('Refresh') ? 0.1 : soda.is(COLA_BUFF) ? -0.1 : 0);
		last = now;
		timeEl.textContent = clockText();
		if (level === 'impossible' && inProgress() && elapsedNow() >= DOOM_AT * 1000) lose('A minute is up. The house wins.');
	}, 250);
}

function updateStatus() {
	const { draw, rounds } = LEVEL[level];
	timeEl.textContent = clockText();
	movesEl.textContent = String(g.moves);
	undoBtn.disabled = level === 'impossible' || !history.length || won || lost || autoRunning || paused;
	pauseBtn.disabled = !inProgress();
	pauseBtn.textContent = paused ? 'Resume' : 'Pause';
	pauseBtn.setAttribute('aria-pressed', String(paused));
	drawBtn.disabled = Boolean(draw);
	const left = rounds + moreRounds - 1 - g.turns;
	if (draw) drawBtn.textContent = `Draw: ${draw} cards, ${left > 0 ? `${left} turn${left === 1 ? '' : 's'} left` : 'last round'}`;
	else drawBtn.textContent = `Draw: ${drawMode} card${drawMode === 1 ? '' : 's'}${drawMode !== g.draw ? ' (next game)' : ''}`;
}

function pause() {
	if (!inProgress() || paused) return;
	paused = true;
	tStop();
	busy(false);
	held = null;
	pausedEl.hidden = false;
	board.inert = true;
	tableEl.classList.add('sol-is-paused');
	updateStatus();
	resumeBtn.focus({ preventScroll: true });
	announce('Paused. The clock is stopped.');
}

function resume() {
	if (!paused) return;
	paused = false;
	pausedEl.hidden = true;
	board.inert = false;
	tableEl.classList.remove('sol-is-paused');
	tStart();
	busy(true);
	render({ animate: false });
	updateStatus();
	focusPile('stock');
	announce('Back to it. The clock is running.');
}

document.addEventListener('visibilitychange', () => {
	if (document.hidden) pause();
	syncDeus();
});

pauseBtn.addEventListener('click', () => (paused ? resume() : pause()));
resumeBtn.addEventListener('click', resume);
restartBtn.addEventListener('click', restart);
undoBtn.addEventListener('click', undo);
newBtn.addEventListener('click', () => newGame());
againBtn.addEventListener('click', () => newGame());
drawBtn.addEventListener('click', () => {
	drawMode = drawMode === 1 ? 3 : 1;
	if (!started) {
		g.draw = drawMode;
		render({ animate: false });
		announce(`Drawing ${drawMode} at a time.`);
	} else announce(`Drawing ${drawMode} at a time from your next game.`);
	updateStatus();
});
shareBtn.addEventListener('click', () => {
	if (lost) shareScore(shareBtn, `I lasted ${fmt(lastWin.secs)} in Solitaire on impossible 🃏 Can you beat it? (No.)`);
	else shareScore(shareBtn, `I won Solitaire on ${level} in ${fmt(lastWin.secs)} (${lastWin.moves} moves) 🃏 Can you beat my time?`);
});

// ---------- Deus Mode: divine hint ----------

function syncDeus() {
	hintBtn.hidden = !deusActive();
	if (hintBtn.hidden) clearHint();
}
onDeusChange(syncDeus);

function clearHint() {
	clearTimeout(hintTimer);
	for (const el of board.querySelectorAll('.sol-hint')) el.classList.remove('sol-hint');
}

hintBtn.addEventListener('click', () => {
	syncDeus();
	if (!deusActive() || won || lost || autoRunning || paused) return;
	clearHint();
	hinted = true;
	const h = findHint();
	if (!h) {
		announce('Divine hint: even the gods see no move. Try Undo, or a new game.');
		return;
	}
	if (h.draw) {
		slotEls.stock.classList.add('sol-hint');
		announce(g.piles.stock.length ? 'Divine hint: draw from the stock.' : 'Divine hint: turn the waste over.');
	} else {
		const cards = /** @type {number[]} */ (runFrom(h.from, h.i));
		for (const id of cards) cardEls[id].classList.add('sol-hint');
		const t = top(h.to);
		(t >= 0 ? cardEls[t] : slotEls[h.to]).classList.add('sol-hint');
		announce(`Divine hint: ${cardName(cards[0])} to ${pileName(h.to)}${t >= 0 ? `, on the ${cardName(t)}` : ''}.`);
	}
	hintTimer = setTimeout(clearHint, 3500);
});

// ---------- win ----------

function win() {
	won = true;
	autoRunning = false;
	tStop();
	busy(false);
	clearInterval(ticker);
	const secs = Math.max(1, Math.round((elapsed - saved) / 1000));
	lastWin = { secs, moves: g.moves };
	const before = loadScores();
	const prevBest = bestOn(
		before.filter((e) => !e.lost),
		level,
	)?.score ?? Infinity;
	recordScore(secs);
	runEnded(level, elapsed, true);
	// The Goat may come 6.5 s later; Zeus (if this unlocks him) waits for it.
	noteGameWon(SLUG, { zeusAfter: 7500 });
	const isBest = secs < prevBest;
	winTitle.textContent = 'You win!';
	winResult.textContent =
		`${fmt(secs)} (${secs} second${secs === 1 ? '' : 's'}), ${g.moves} moves.` +
		(isBest ? ' New best!' : ` Best: ${fmt(prevBest)}.`);
	winEl.hidden = false;
	updateStatus();
	render({ animate: false });
	againBtn.focus();
	announce(`You win! ${winResult.textContent}`);
	if (!motionOff()) startCascade();
	clearTimeout(goatTimer);
	// The Goat only comes for a win on hard.
	if (!goatComes(level, true)) return;
	goatTimer = setTimeout(
		() => {
			if (!won) return;
			stopCascade();
			summonGoat({
				from: SLUG,
				caption: 'Even the Goat plays Solitaire.',
				onClose: () => againBtn.focus({ preventScroll: true }),
			});
		},
		motionOff() ? 3000 : 6500,
	);
}

/** Impossible only: a wrong move, or a minute on the clock. */
function lose(why) {
	if (!inProgress() && started) return;
	started = true;
	recordUnfinished();
	lost = true;
	drag = held = null;
	tStop();
	busy(false);
	clearInterval(ticker);
	clearHint();
	const secs = Math.floor(elapsed / 1000);
	lastWin = { secs, moves: g.moves };
	winTitle.textContent = 'Game over';
	winResult.textContent = `${why} ${fmt(secs)}, ${g.moves} move${g.moves === 1 ? '' : 's'}.`;
	winEl.hidden = false;
	for (const el of cardEls) el.classList.remove('sol-dragging');
	render({ animate: false });
	updateStatus();
	againBtn.focus();
	announce(`Game over. ${winResult.textContent}`);
}

/** From the pause screen, or for another level. */
function restart() {
	newGame();
	focusPile('stock');
}

function newGame(s) {
	const wasInBoardOrWin = winEl.contains(document.activeElement) || board.contains(document.activeElement);
	clearTimeout(goatTimer);
	clearHint();
	stopCascade(true);
	recordUnfinished();
	if (started && !won && !lost) runEnded(level, elapsedNow(), false);
	level = picker.level;
	kind = s === undefined && lucky();
	deal(kind ? kindSeed() : s);
	if (kind) owed = false;
	syncDeus();
	busy(false);
	winEl.hidden = true;
	pausedEl.hidden = true;
	board.inert = false;
	tableEl.classList.remove('sol-is-paused');
	for (const el of cardEls) el.style.visibility = '';
	for (const k of Object.keys(kbFocus)) delete kbFocus[k];
	render({ animate: false });
	updateStatus();
	if (wasInBoardOrWin) focusPile('stock');
	announce(`New game. Drawing ${g.draw} at a time. The clock starts with your first move.`);
}

// The classic victory: cards bounce off the foundations and leave trails.
const TRAILS_MS = 2000; // how long the trails stay after the last card
let cascade = null;

function startCascade() {
	stopCascade(true);
	const canvas = document.createElement('canvas');
	canvas.className = 'sol-cascade';
	canvas.setAttribute('aria-hidden', 'true');
	const dpr = Math.min(2, devicePixelRatio || 1);
	const W = innerWidth;
	const H = innerHeight;
	canvas.width = Math.round(W * dpr);
	canvas.height = Math.round(H * dpr);
	document.body.append(canvas);
	const ctx = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
	ctx.scale(dpr, dpr);
	const imgs = FACE_URLS.map((u) => {
		const im = new Image();
		im.src = u;
		return im;
	});
	const order = [];
	for (let r = 13; r >= 1; r--) for (const f of FOUNDS) for (const id of g.piles[f]) if (rankOf(id) === r) order.push(id);
	const c = { canvas, raf: 0, active: [], next: 0, lastLaunch: -1e9, last: 0, timer: 0, undismiss: () => {} };
	cascade = c;
	// Not right away: the second half of a double-click on the last card doesn't count.
	c.timer = setTimeout(() => (c.undismiss = dismissOn(() => stopCascade())), 500);
	const frame = (t) => {
		if (cascade !== c) return;
		if (motionOff()) return stopCascade();
		const dt = Math.min(0.05, c.last ? (t - c.last) / 1000 : 0.016);
		c.last = t;
		if (c.next < order.length && t - c.lastLaunch > 130) {
			const id = order[c.next];
			if (imgs[id].complete) {
				const el = cardEls[id];
				const r = el.getBoundingClientRect();
				el.style.visibility = 'hidden';
				const dir = Math.random() < 0.5 ? -1 : 1;
				c.active.push({ img: imgs[id], x: r.left, y: r.top, w: r.width, h: r.height, vx: dir * (150 + Math.random() * 280), vy: -Math.random() * 520 });
				c.next++;
				c.lastLaunch = t;
			}
		}
		for (const p of c.active) {
			p.vy += 2200 * dt;
			p.x += p.vx * dt;
			p.y += p.vy * dt;
			if (p.y + p.h > H) {
				p.y = H - p.h;
				p.vy = -p.vy * 0.74;
			}
			ctx.drawImage(p.img, p.x, p.y, p.w, p.h);
		}
		c.active = c.active.filter((p) => p.x + p.w > 0 && p.x < W);
		if (c.next < order.length || c.active.length) c.raf = requestAnimationFrame(frame);
		else c.timer = setTimeout(stopCascade, TRAILS_MS);
	};
	c.raf = requestAnimationFrame(frame);
}

function stopCascade(now = false) {
	const c = cascade;
	if (!c) return;
	cascade = null;
	cancelAnimationFrame(c.raf);
	clearTimeout(c.timer);
	c.undismiss();
	for (const el of cardEls) el.style.visibility = '';
	if (now || motionOff()) c.canvas.remove();
	else {
		c.canvas.classList.add('sol-cascade-out');
		setTimeout(() => c.canvas.remove(), 600);
	}
}

// ---------- scores (seconds; lower is better) ----------
// Wins first, fastest on top; then unfinished games ({ lost: true, cards }), most
// cards on the four piles on top. id: one entry per game.
const byRank = (a, b) => Number(Boolean(a.lost)) - Number(Boolean(b.lost)) || (a.lost ? (b.cards ?? 0) - (a.cards ?? 0) : a.score - b.score);

let scores = loadScores();

function loadScores() {
	let list = [];
	let raw = null;
	try {
		raw = vault.getItem(SCORE_KEY);
		const parsed = raw ? JSON.parse(raw) : [];
		if (Array.isArray(parsed)) list = parsed;
	} catch {
		list = [];
	}
	const now = Date.now();
	const fresh = keepPerLevel(
		list
			.filter((e) => e && typeof e.score === 'number' && e.score > 0 && typeof e.at === 'number' && e.at <= now + 60000)
			.sort(byRank),
		SCORES_KEPT,
	);
	if (raw !== null && JSON.stringify(fresh) !== raw) save(fresh);
	return fresh;
}

function save(list) {
	try {
		if (list.length) vault.setItem(SCORE_KEY, JSON.stringify(list));
		else vault.removeItem(SCORE_KEY);
	} catch {
		// storage blocked: wins just won't stick around
	}
}

function recordScore(score, cards = null) {
	scores = loadScores().filter((e) => e.id !== runId);
	const e = { score, at: Date.now(), draw: g.draw, id: runId, level };
	if (hinted) e.deus = true;
	Object.assign(e, kind ? { can: true } : soda.mark());
	if (cards !== null) Object.assign(e, { lost: true, cards });
	scores.push(e);
	scores.sort(byRank);
	scores = keepPerLevel(scores, SCORES_KEPT);
	save(scores);
	renderScores();
}

/** Giving up (a new deal, or leaving the page): it still counts as played. */
function recordUnfinished() {
	if (!started || won || lost) return;
	const cards = PILES.filter((k) => k[0] === 'f').reduce((n, k) => n + g.piles[k].length, 0);
	recordScore(Math.max(1, Math.round((elapsedNow() - saved) / 1000)), cards);
}
addEventListener('pagehide', recordUnfinished);

function when(at) {
	const days = Math.floor((Date.now() - at) / 86400000);
	if (days <= 0) return 'today';
	if (days === 1) return 'yesterday';
	return `${days} days ago`;
}

function renderScores() {
	scoreList.replaceChildren(
		...toShow(scores, SCORES_SHOWN).map((e) => {
			const li = document.createElement('li');
			li.textContent = `${e.lost ? `${e.cards ?? 0} of 52 cards, not finished` : fmt(e.score)}${e.draw === 3 && !LEVEL[levelOf(e)].draw ? ' (draw 3)' : ''}, ${when(e.at)}`;
			li.append(levelMark(e));
			if (e.deus) {
				const mark = document.createElement('span');
				mark.title = 'Won with a Divine hint';
				mark.setAttribute('aria-hidden', 'true');
				mark.textContent = ' ⚡';
				const sr = document.createElement('span');
				sr.className = 'roll-sr-only';
				sr.textContent = ' (Deus Mode)';
				li.append(mark, sr);
			}
			if (e.can) li.append(canMark());
			return li;
		}),
	);
	scoreEmpty.hidden = scores.length > 0;
}

// ---------- boot ----------

// Picked before the first move; another one halfway means a new game.
const picker = levelPicker(
	SLUG,
	() => {
		if (!started) newGame();
		else stopCascade();
	},
	{ playing: () => started && !won && !lost, pause, restart, resumeButton: resumeBtn, drank: (buff) => {
		if (buff === 'Luck' && !started) return newGame();
		owed ||= buff === 'Luck';
		render({ animate: false });
	} },
);
level = picker.level;

measure();
kind = lucky();
deal(kind ? kindSeed() : undefined);
render({ animate: false });
updateStatus();
renderScores();
syncDeus();

let lastW = board.clientWidth;
new ResizeObserver(() => {
	if (board.clientWidth === lastW) return;
	lastW = board.clientWidth;
	measure();
	render({ animate: false });
}).observe(board);

if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
	// Test hook, only with ?debug in the URL.
	const id = (suit, rank) => suit * 13 + rank - 1;
	window.solDebug = {
		get state() {
			return JSON.parse(
				JSON.stringify({ piles: g.piles, up: g.up, draw: g.draw, moves: g.moves, turns: g.turns, level, started, won, lost, paused, autoRunning, held, history: history.length, seed, elapsed: elapsedNow() }),
			);
		},
		deal: (s) => newGame(s),
		/** piles: {key: ids}; up: ids that are face up (default: every card not in the stock). */
		setState(piles, up) {
			newGame();
			g.piles = { ...emptyPiles(), ...JSON.parse(JSON.stringify(piles)) };
			g.up = Array(52).fill(false);
			for (const k of PILES) if (k !== 'stock') for (const c of g.piles[k]) g.up[c] = true;
			if (up) {
				g.up.fill(false);
				for (const c of up) g.up[c] = true;
			}
			render({ animate: false });
			updateStatus();
		},
		/** Everything on the foundations except a Queen on a face-down King, and three Kings. */
		nearWin() {
			const f = (s, to) => Array.from({ length: to }, (_, r) => id(s, r + 1));
			this.setState(
				{ f0: f(0, 12), f1: f(1, 12), f2: f(2, 12), f3: f(3, 11), t0: [id(0, 13), id(3, 12)], t1: [id(1, 13)], t2: [id(2, 13)], t3: [id(3, 13)] },
				[...f(0, 12), ...f(1, 12), ...f(2, 12), ...f(3, 11), id(3, 12), id(1, 13), id(2, 13), id(3, 13)],
			);
		},
		canDrop: (cards, to, from) => canDrop(cards, to, from),
		bestTarget: (key, i) => bestTarget(key, i),
		hint: () => findHint(),
		cardName: (c) => cardName(c),
		el: (c) => cardEls[c],
		slot: (key) => slotEls[key],
		setElapsed(ms) {
			tStop();
			elapsed = ms;
			if (inProgress() && !paused) tStart();
		},
	};
}
