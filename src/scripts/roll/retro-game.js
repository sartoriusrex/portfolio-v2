// What the retro games share: states, loop, sound, keys, on-screen buttons, scores, gold, the
// Goat, and everything that helps a player (Deus Mode, sodas...). A game brings its rules (a
// module without a page, so a bot can test it) and its drawing; the page is RetroGame.astro.

import { vault } from '../../lib/vault.js';
import { noteGameEnded, noteGamePlayed } from '../../lib/achievements.js';
import { summonGoat } from './goat.js';
import { goatComes, playClock } from './goat-time.js';
import { bestOn, helpFor, keepPerLevel, levelMark, levelPicker, toShow } from './levels.js';
import { paddleMark } from './golden-paddle.js';
import { hidePrize, runDropped, runEnded } from './prize.js';
import { canMark } from './drinks.js';
import { bringIntoView, isTouch, slideAnywhere, steerAnywhere, wireTouchPause } from './touch.js';
import { holdQuiet, releaseQuiet } from '../secrets/fx.js';
import { shareScore } from './share.js';
import { slowMark } from './slow-mark.js';
import { inBetween } from './in-between.js';
import { hearThisPage, siteSoundOff } from '../site-sound.js';

const SCORES_KEPT = 10; // per level
const SCORES_SHOWN = 5;
const STEP = 1 / 60;
const $ = (/** @type {string} */ id) => document.getElementById(`rg-${id}`);

/** Animations are paused: no blinking, no wobbling. */
export const motionIsOff = () => document.documentElement.classList.contains('motion-off');

// ---------- sound (synthesized) ----------

let audio = null;
let soundOn = !siteSoundOff();
function ensureAudio() {
	if (!soundOn) return;
	try {
		audio ??= new (window.AudioContext || /** @type {any} */ (window).webkitAudioContext)();
		audio.resume?.();
	} catch {}
}
/** One note. to: slides there; at: seconds from now. */
export function tone(freq, dur, { type = /** @type {OscillatorType} */ ('square'), vol = 0.08, to = 0, at = 0 } = {}) {
	if (!soundOn || !audio) return;
	const t0 = audio.currentTime + at;
	const osc = audio.createOscillator();
	const gain = audio.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, t0);
	if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
	gain.gain.setValueAtTime(vol, t0);
	gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
	osc.connect(gain).connect(audio.destination);
	osc.start(t0);
	osc.stop(t0 + dur + 0.02);
}
/** Notes one after the other, `gap` seconds apart. */
export const tune = (/** @type {number[]} */ notes, gap, dur, o = {}) => notes.forEach((f, i) => tone(f, dur, { ...o, at: i * gap }));

/**
 * @param {{
 *   slug: string,
 *   newRun: (level: string, o?: any) => any,
 *   update: (s: any, dt: number) => void,
 *   draw: (g: CanvasRenderingContext2D, s: any, o: { running: boolean, time: number, still: boolean }) => void,
 *   stats: (s: any, level: string) => Record<string, string>,
 *   sounds: Record<string, () => void>,
 *   tell?: (what: string, x: any, s: any) => string | void,
 *   keys: Record<string, string>,
 *   press: (s: any, key: string) => void,
 *   swipes?: boolean | 'once',
 *   swiping?: (s: any) => void,
 *   codes?: Record<string, (s: any) => boolean>,
 *   tap?: string,
 *   slide?: (s: any, o: { to?: number, by?: number }) => void,
 *   aim?: (s: any, x: number, y: number, fire: boolean, down: boolean) => void,
 *   worth?: (s: any) => boolean,
 *   pick?: (s: any, x: number, y: number, other: boolean) => void,
 *   repeats?: boolean,
 *   smooth?: number,
 *   moving?: (s: any, keep: (thing: any, ...keys: string[]) => void) => void,
 *   hello: (s: any) => string,
 *   title: (s: any) => string,
 *   reached: (s: any) => string,
 *   share: (points: string, s: any) => string,
 *   goat: string,
 *   drank?: (buff: string, s: any) => void,
 *   debug?: Record<string, (s: any) => void>,
 * }} game
 *   A run is { state: 'running' or 'over', score, lives, won, paddle, ... }.
 *   newRun gets { help, tell, lives (more or fewer than usual), paddle, held }: help as in
 *   retro-rules.js, held: the keys that are down.
 *   tell(what, x) says what happened: plays sounds[what]; what it returns is read out loud.
 *   'over' ends the run. keys: key (lowercase) → name; the buttons' names are the same ones.
 *   swipes: a finger anywhere on the screen steers (up, down, left, right); 'once': a long swipe
 *   is still one press, and swiping says that the finger still moves. tap: the key that a short tap presses then.
 *   codes: cheat codes that do something in this game, during a run (not on impossible). They
 *   return false if not now.
 *   slide: something moves sideways: the mouse is at x (to), or a finger anywhere on the screen
 *   went so far (by), in the canvas's pixels. A click or a short tap presses the key in tap.
 *   aim: the mouse or a finger is there, in the canvas's pixels. fire: it was pressed. down: it
 *   still is; held has 'aim' until it lets go.
 *   worth: false if a long run was only waiting: no gold for that.
 *   pick: a click or a tap, when it is over. other: the right button, or a long tap.
 *   repeats: a key that stays down keeps pressing.
 *   smooth: for things that fly: update runs once per picture (dt is never more than 1/60), as often
 *   as the screen shows one, and every pixel of the canvas is divided into so many.
 *   moving: the same without a change to the rules, for what is fast: calls keep(thing, 'x', 'y')
 *   for everything that is drawn in between two steps (in-between.js).
 *   reached: "maze 3", after the points.
 */
export function retroGame(game) {
	const { slug, update } = game;
	const SCORE_KEY = `${slug}.scores`;
	// The level of this run (between runs: the one picked). On impossible, no help works.
	let level = 'medium';
	const { deusActive, invulnerable, bulletTimeActive, goldenPaddle, lifeLost, takeExtraLife, soda } = helpFor(() => level, slug);

	const box = $('game');
	const canvas = /** @type {HTMLCanvasElement} */ ($('canvas'));
	const ctx = canvas.getContext('2d');
	const [WIDE, HIGH] = [canvas.width, canvas.height];
	const fine = game.smooth ?? 1;
	if (fine > 1) Object.assign(canvas, { width: WIDE * fine, height: HIGH * fine });
	const pads = $('pads');
	const overlays = { start: $('start'), paused: $('paused'), over: $('over') };
	const resumeButton = $('resume-button');
	const againButton = $('again-button');
	const shareButton = $('share-button');
	const soundButton = $('sound');

	const showSound = () => {
		soundButton.setAttribute('aria-pressed', String(soundOn));
		soundButton.textContent = soundOn ? 'Sound: on' : 'Sound: off';
	};
	showSound();
	soundButton.addEventListener('click', () => {
		soundOn = !soundOn;
		showSound();
		if (!soundOn) return;
		hearThisPage();
		ensureAudio();
	});

	/** The keys and buttons that are down. @type {Set<string>} */
	const held = new Set();
	const help = {
		deus: deusActive,
		safe: invulnerable,
		slow: () => (bulletTimeActive() ? 0.45 : 1) * soda.world(),
		speed: () => soda.speed(),
		points: () => soda.score(),
		is: (/** @type {string} */ buff) => soda.is(buff),
		once: (/** @type {string} */ buff, /** @type {string} */ text) => soda.once(buff, text),
		spareLife: takeExtraLife,
	};
	function tell(/** @type {string} */ what, /** @type {any} */ x) {
		game.sounds[what]?.();
		const text = game.tell?.(what, x, s);
		if (text) announce(text);
		if (what === 'over') over();
	}

	// ---------- states ----------

	let state = 'idle';
	/** @type {any} */
	let s = game.newRun(level); // behind the Start button
	let goatTimer = 0;
	let raf = 0;
	let last = 0;
	let acc = 0;
	let time = 0;
	/** What a picture usually takes, and how far the game is behind the clock, in seconds. */
	let usual = STEP;
	let behind = 0;
	/** Browsers round their clocks, and pictures come late: steps of the same size look smoother. */
	function evenly(/** @type {number} */ dt) {
		if (dt > 0.05) {
			behind = 0;
			return dt;
		}
		usual += (dt - usual) * 0.05;
		behind += dt;
		const step = Math.max(0, usual + (behind - usual) * 0.1);
		behind -= step;
		return step;
	}
	const score = () => Math.round(s.score);
	const clock = playClock();
	const between = inBetween((keep) => game.moving?.(s, keep));

	function busy(/** @type {boolean} */ on) {
		held.clear();
		// What slides goes farther than the mouse: two of them would only confuse.
		if (game.slide) canvas.style.cursor = on ? 'none' : '';
		clock.run(on);
		soda.run(on);
		if (on) holdQuiet(slug);
		else releaseQuiet(slug);
	}
	const show = (/** @type {string} */ name) => Object.entries(overlays).forEach(([k, el]) => (el.hidden = k !== name));

	function start() {
		clearTimeout(goatTimer);
		ensureAudio();
		hidePrize();
		level = picker.level;
		clock.reset();
		soda.newRun();
		s = game.newRun(level, { help, tell, held, lives: lifeLost() ? -1 : 0, paddle: goldenPaddle() });
		s.deus = s.slowed = false;
		noteGamePlayed(slug);
		state = 'running';
		busy(true);
		show('');
		bringIntoView(box, pads);
		// All of the game belongs on screen, also on a computer.
		const at = box.getBoundingClientRect();
		if (at.top < 0 || (!isTouch() && at.bottom > innerHeight)) box.scrollIntoView({ block: 'center' });
		box.focus({ preventScroll: true });
		announce(game.hello(s));
		updateText();
		loop();
	}
	function pause() {
		state = 'paused';
		busy(false);
		cancelAnimationFrame(raf);
		show('paused');
		resumeButton.focus({ preventScroll: true });
		announce('Paused.');
	}
	function resume() {
		if (state !== 'paused') return;
		state = 'running';
		busy(true);
		show('');
		box.focus({ preventScroll: true });
		loop();
	}
	/** Drop this run and start a new one, on the level picked. What was reached so far still counts. */
	function restart() {
		if (s.score > 0) recordScore();
		runDropped(level, clock.ms());
		start();
	}
	function over() {
		state = 'over';
		busy(false);
		cancelAnimationFrame(raf);
		const before = bestOn(loadScores(), level)?.score ?? 0;
		recordScore();
		runEnded(level, clock.ms(), s.won || (clock.ms() >= 60000 && (game.worth?.(s) ?? true)));
		noteGameEnded(slug, { level, won: s.won, deus: s.deus });
		const points = `${score().toLocaleString('en-US')} points`;
		const best = score() > before ? 'New best!' : `Best: ${before.toLocaleString('en-US')}`;
		$('over-title').textContent = game.title(s);
		$('result').textContent = `${points}, ${game.reached(s)}. ${best}`;
		announce(`${s.won ? 'You win!' : 'Game over.'} ${points}, ${game.reached(s)}. ${best}`);
		show('over');
		againButton.focus({ preventScroll: true });
		updateText();
		render();
		if (!goatComes(level, s.won)) return;
		goatTimer = window.setTimeout(() => state === 'over' && summonGoat({ from: slug, caption: game.goat, onClose: () => againButton.focus({ preventScroll: true }) }), 2200);
	}

	function loop() {
		last = performance.now();
		acc = 0;
		between.forget();
		cancelAnimationFrame(raf);
		raf = requestAnimationFrame(frame);
	}
	function frame(/** @type {number} */ now) {
		if (state !== 'running') return;
		const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
		acc += game.smooth ? evenly(dt) : dt;
		time += dt;
		last = now;
		if (deusActive() || invulnerable()) s.deus = true;
		if (bulletTimeActive()) s.slowed = true;
		while ((game.smooth ? acc > 0 : acc >= STEP) && state === 'running') {
			const step = Math.min(acc, STEP);
			if (game.moving) between.note();
			update(s, step);
			acc -= step;
		}
		if (state !== 'running') return;
		updateText();
		between.draw(acc / STEP, render);
		raf = requestAnimationFrame(frame);
	}
	const render = () => {
		ctx.imageSmoothingEnabled = false;
		ctx.setTransform(fine, 0, 0, fine, 0, 0);
		game.draw(ctx, s, { running: state === 'running', time, still: motionIsOff(), slow: bulletTimeActive() });
	};

	// ---------- input ----------

	const press = (/** @type {string} */ key) => {
		if (state !== 'running') return;
		held.add(key);
		game.press(s, key);
	};
	document.addEventListener('keydown', (e) => {
		if (e.ctrlKey || e.altKey || e.metaKey) return;
		const at = document.activeElement;
		const key = e.key.toLowerCase();
		if (state === 'running') {
			if (Object.hasOwn(game.keys, key) && (box.contains(at) || pads.contains(at) || at === document.body)) {
				e.preventDefault();
				if (!e.repeat || game.repeats) press(game.keys[key]);
				else held.add(game.keys[key]); // still down after a pause
			} else if (key === 'escape' || key === 'p') {
				e.preventDefault();
				pause();
			}
		} else if (e.target === box && key === 'enter') {
			e.preventDefault();
			if (state === 'paused') resume();
			else start();
		}
	});
	document.addEventListener('keyup', (e) => held.delete(game.keys[e.key.toLowerCase()]));
	addEventListener('blur', () => held.clear());

	if (game.swipes) {
		steerAnywhere({
			running: () => state === 'running',
			steer: (dir) => (game.swipes === 'once' && held.has(dir) ? game.swiping?.(s) : press(dir)),
			letGo: (dir) => held.delete(dir),
			tap:
				game.tap &&
				(() => {
					press(game.tap);
					held.delete(game.tap);
				}),
		});
	}

	if (game.slide) {
		const scale = () => WIDE / canvas.getBoundingClientRect().width;
		// From the middle, the mouse only needs two thirds of the way to a wall.
		const mouse = (/** @type {number} */ x) => WIDE / 2 + (x - WIDE / 2) * 1.5;
		const tap = () => {
			press(game.tap);
			held.delete(game.tap);
		};
		// A finger only needs a good half of the way: phones are narrow.
		slideAnywhere({ running: () => state === 'running', slide: (dx) => game.slide(s, { by: dx * scale() * 1.8 }), tap });
		document.addEventListener('pointermove', (e) => {
			if (e.pointerType === 'mouse' && state === 'running') game.slide(s, { to: mouse((e.clientX - canvas.getBoundingClientRect().left) * scale()) });
		});
		box.addEventListener('pointerdown', (e) => {
			if (e.pointerType === 'mouse' && !e.button && state === 'running' && !/** @type {Element} */ (e.target).closest('button')) tap();
		});
	}

	if (game.aim) {
		const point = (/** @type {PointerEvent} */ e, fire = false) => {
			if (state !== 'running' || /** @type {Element} */ (e.target).closest('button')) return;
			const r = canvas.getBoundingClientRect();
			game.aim(s, ((e.clientX - r.left) / r.width) * WIDE, ((e.clientY - r.top) / r.height) * HIGH, fire, e.buttons === 1);
		};
		box.addEventListener('pointermove', (e) => point(e));
		box.addEventListener('pointerdown', (e) => {
			if (e.button) return; // not the left one
			point(e, true);
			if (state === 'running' && !/** @type {Element} */ (e.target).closest('button')) held.add('aim');
		});
		for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, () => held.delete('aim'));
	}

	if (game.pick) {
		/** The finger or button that is down. */
		let down = null;
		const done = (/** @type {boolean} */ other) => {
			const { x, y } = down;
			clearTimeout(down.timer);
			down = null;
			if (state !== 'running') return;
			const r = canvas.getBoundingClientRect();
			game.pick(s, ((x - r.left) / r.width) * WIDE, ((y - r.top) / r.height) * HIGH, other);
		};
		box.addEventListener('pointerdown', (e) => {
			if (state !== 'running' || e.button === 1 || !e.isPrimary || /** @type {Element} */ (e.target).closest('button')) return;
			clearTimeout(down?.timer);
			down = { x: e.clientX, y: e.clientY, id: e.pointerId, other: e.button === 2, timer: 0 };
			if (e.pointerType === 'mouse') return;
			down.timer = window.setTimeout(() => {
				navigator.vibrate?.(20);
				done(true);
			}, 380);
		});
		box.addEventListener('pointerup', (e) => {
			if (down?.id === e.pointerId) done(down.other);
		});
		const drop = () => {
			clearTimeout(down?.timer);
			down = null;
		};
		// Moved away: changed their mind.
		box.addEventListener('pointermove', (e) => {
			if (down?.id === e.pointerId && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) drop();
		});
		box.addEventListener('pointercancel', drop);
		box.addEventListener('contextmenu', (e) => state === 'running' && e.preventDefault());
	}

	for (const button of /** @type {NodeListOf<HTMLElement>} */ (pads.querySelectorAll('button[data-key]'))) {
		const key = button.dataset.key;
		button.addEventListener('pointerdown', (e) => {
			e.preventDefault(); // the focus stays where it is
			press(key);
		});
		for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, () => held.delete(key));
		button.addEventListener('contextmenu', (e) => e.preventDefault()); // a long press
		button.addEventListener('click', (e) => {
			if (e.detail !== 0) return; // by keyboard
			press(key);
			setTimeout(() => held.delete(key), 150);
		});
	}

	addEventListener('cheatran', (e) => {
		if (level === 'impossible' || (state !== 'running' && state !== 'paused')) return;
		if (game.codes?.[/** @type {CustomEvent} */ (e).detail]?.(s)) s.coded = true;
	});

	$('start-button').addEventListener('click', start);
	againButton.addEventListener('click', start);
	resumeButton.addEventListener('click', resume);
	$('restart-button').addEventListener('click', restart);
	wireTouchPause($('pause'), () => state === 'running', pause);
	shareButton.addEventListener('click', () => shareScore(shareButton, game.share(`${score().toLocaleString('en-US')} points`, s)));
	document.addEventListener('visibilitychange', () => document.hidden && state === 'running' && pause());

	// ---------- text, scores ----------

	/** @type {Record<string, string>} */
	const text = {};
	function updateText() {
		const now = { score: score().toLocaleString('en-US'), lives: invulnerable() ? '∞' : String(s.lives), ...game.stats(s, level) };
		for (const [id, value] of Object.entries(now)) if (text[id] !== value) $(id).textContent = text[id] = value;
	}
	function announce(/** @type {string} */ msg) {
		const live = $('live');
		live.textContent = '';
		setTimeout(() => (live.textContent = msg), 50);
	}
	function loadScores() {
		try {
			const list = JSON.parse(vault.getItem(SCORE_KEY) || '[]');
			if (!Array.isArray(list)) return [];
			return keepPerLevel(
				list.filter((e) => e && typeof e.score === 'number' && typeof e.at === 'number' && e.at <= Date.now() + 60000).sort((a, b) => b.score - a.score),
				SCORES_KEPT,
			);
		} catch {
			return [];
		}
	}
	function recordScore() {
		const mine = { score: score(), at: Date.now(), level, ...(s.deus && { deus: true }), ...(s.slowed && { slow: true }), ...(s.paddle && { gold: true }), ...(s.coded && { code: true }), ...soda.mark() };
		const list = keepPerLevel([...loadScores(), mine].sort((a, b) => b.score - a.score), SCORES_KEPT);
		try {
			vault.setItem(SCORE_KEY, JSON.stringify(list));
		} catch {}
		renderScores(list);
	}
	const days = (/** @type {number} */ at) => {
		const n = Math.floor((Date.now() - at) / 864e5);
		return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`;
	};
	function deusMark() {
		const span = document.createElement('span');
		span.title = 'Scored in Deus Mode';
		span.innerHTML = '<span aria-hidden="true"> ⚡</span><span class="roll-sr-only"> (Deus Mode)</span>';
		return span;
	}
	function codeMark() {
		const span = document.createElement('span');
		span.title = 'Scored with a cheat code';
		span.innerHTML = '<span aria-hidden="true"> 🤫</span><span class="roll-sr-only"> (cheat code)</span>';
		return span;
	}
	function renderScores(list = loadScores()) {
		$('score-empty').hidden = list.length > 0;
		$('score-list').replaceChildren(
			...toShow(list, SCORES_SHOWN).map((e) => {
				const li = document.createElement('li');
				li.append(`${e.score.toLocaleString('en-US')} points, ${days(e.at)}`, levelMark(e), ...[e.deus && deusMark(), e.slow && slowMark(), e.gold && paddleMark(), e.can && canMark(), e.code && codeMark()].filter(Boolean));
				return li;
			}),
		);
	}

	const picker = levelPicker(
		slug,
		(l) => {
			level = l;
			s = game.newRun(level);
			state = 'idle';
			show('start');
			updateText();
			render();
		},
		{
			playing: () => state === 'running' || state === 'paused',
			pause: () => state === 'running' && pause(),
			restart,
			resumeButton,
			drank: (buff) => game.drank?.(buff, s),
		},
	);
	level = picker.level;
	s = game.newRun(level);
	updateText();
	renderScores();
	render();

	// How smooth is it on this screen? Only in development: ?fps
	if (import.meta.env.DEV && new URLSearchParams(location.search).has('fps')) {
		const meter = document.createElement('pre');
		meter.style.cssText = 'position:fixed;z-index:99;top:8px;left:8px;margin:0;padding:8px 10px;background:#000;color:#7f7;font:14px/1.5 monospace;pointer-events:none';
		document.body.append(meter);
		/** @type {number[]} */
		let gaps = [];
		let before = 0;
		const look = (/** @type {number} */ now) => {
			if (before) gaps.push(now - before);
			before = now;
			if (gaps.reduce((a, b) => a + b, 0) > 2000) {
				const list = [...gaps].sort((a, b) => a - b);
				const half = list[list.length >> 1];
				meter.textContent = `pictures per second: ${Math.round(1000 / (list.reduce((a, b) => a + b, 0) / list.length))}\nlate pictures:       ${Math.round((100 * list.filter((g) => g > half * 1.6).length) / list.length)}%\nlongest wait:        ${Math.round(list[list.length - 1])} ms\n${state === 'running' ? 'playing' : 'not playing'}`;
				gaps = [];
			}
			requestAnimationFrame(look);
		};
		requestAnimationFrame(look);
	}

	if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
		/** @type {any} */ (window).retroDebug = {
			get run() {
				return s;
			},
			/** Plays on without drawing. */
			skip: (/** @type {number} */ sec) => {
				for (let i = 0; i < sec * 60 && state === 'running'; i++) update(s, STEP);
				render();
			},
			...Object.fromEntries(Object.entries(game.debug ?? {}).map(([k, fn]) => [k, () => fn(s)])),
		};
	}
}
