// The Digital Knot, the game: shows a scene, lets the visitor click its four objects or
// highlight its quotes, and moves them along. Nothing on screen says where an object leads.
import { SCENES, FRONT, OUT, EXIT, KINDS } from '../../lib/knot/scenes.js';
import { addToken, finish, finished, leave, moveTo, whereAmI } from '../../lib/knot/token.js';
import { CHEAT_INFO } from '../../lib/cheat-info.js';
import { SECRET_INFO } from '../../lib/secret-info.js';
import { W, H, Layer, bakeScene, paint } from './pixel.js';

const FRAME_MS = 60;
const PRESS_MS = 500; // a long press
const NEAR_PX = 28; // this close to a quote counts as on it

const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));
const main = $('knot'), pan = $('pan'), stage = $('stage'), quotes = $('quotes'), found = $('found'), motionBtn = $('motion');
const root = document.documentElement;
const motionOff = () => root.classList.contains('motion-off');

// Each level's pictures load when somebody gets there.
const ART = import.meta.glob('./art/level-*.js');

let id = '';
let view = null;
let busy = false;

// ---------------------------------------------------------------- secrets

let foundTimer = 0;
/** What this scene hides, as nodes for the note at the top. */
function secretText(name) {
	const code = CHEAT_INFO[name];
	const el = document.createElement('span');
	if (code) el.append('You found a cheat code: ', Object.assign(document.createElement('code'), { textContent: code[0] }), ` (${code[1]}).`);
	else el.append(`You found a secret. ${SECRET_INFO[name] ?? ''}`);
	return el;
}
/** What this scene gives away for one thing you do: 'text' or one of KINDS. A scene can hold two. */
function hidden(how) {
	const scene = SCENES[id];
	return [scene, scene.also].find((s) => s?.secret && s.how === how)?.secret ?? '';
}
function reveal(how) {
	const secret = hidden(how);
	if (!secret) return;
	found.replaceChildren(secretText(secret));
	found.classList.add('on');
	clearTimeout(foundTimer);
	foundTimer = window.setTimeout(() => found.classList.remove('on'), 9000);
}

// ---------------------------------------------------------------- moving

async function choose(k) {
	if (busy) return;
	const scene = SCENES[id];
	const to = scene.things[k][1];
	if (to === FRONT) {
		// Back out of the very first scene: the token comes back too.
		leave();
		addToken();
		location.href = '/';
		return;
	}
	if (to === OUT) return over("You've been kicked out. Try again.", hidden(KINDS[k]));
	if (to === EXIT) {
		finish();
		leave();
		// replace: the browser's Back button must not lead back into the last scene.
		location.replace('/the-digital-knot-exit.html');
		return;
	}
	reveal(KINDS[k]);
	moveTo(to);
	await show(to);
}

/** The end of a try. */
function over(title, secret) {
	leave();
	view = null;
	found.classList.remove('on');
	const box = document.createElement('div');
	box.className = 'out';
	const h = Object.assign(document.createElement('h1'), { textContent: title, tabIndex: -1 });
	const link = Object.assign(document.createElement('a'), { href: '/', textContent: 'Back to the front page' });
	const p = document.createElement('p');
	p.append(link);
	box.append(h);
	if (secret) {
		const s = document.createElement('p');
		s.append(secretText(secret));
		box.append(s);
	}
	box.append(p);
	main.classList.remove('more-l', 'more-r');
	main.replaceChildren(box);
	h.style.outline = 'none';
	h.focus();
}

/** For those who got out before: what every object does and means, in the console. */
function explain(scene) {
	const does = (k, to) => (to === OUT ? 'kicks you out' : to === EXIT ? 'THE WAY OUT' : to === FRONT ? 'back to the front page' : `${['forward', 'back', 'sideways', 'gently back'][k]} to ${to}, ${SCENES[to].films.join(' / ')}`);
	const how = { text: 'highlight a quote', on: scene.things[0][0], back: scene.things[1][0], side: scene.things[2][0], out: scene.things[3][0] };
	const lines = scene.things.map(([name, to, why], k) => `${name}: ${does(k, to)}.\n    ${why}`);
	const secrets = [scene, scene.also].filter((s) => s?.secret).map((s) => `Something is hidden here: ${how[s.how]}.`);
	console.log(`%c${id}  ${scene.films.join(' / ')}%c\n\n${[...lines, ...secrets].join('\n\n')}`, 'font-size:16px;font-weight:bold', '');
}

// ---------------------------------------------------------------- a scene

async function show(next) {
	busy = true;
	const level = parseInt(next, 10);
	const load = ART[`./art/level-${level}.js`];
	const make = load ? /** @type {any} */ (await load()).default[next] : null;
	id = next;
	const scene = SCENES[id];
	getSelection()?.removeAllRanges();
	stage.replaceChildren();
	const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
	canvas.setAttribute('role', 'img');
	canvas.setAttribute('aria-label', scene.setting);
	stage.append(canvas);
	const art = make ? make() : { bg: new Layer().rect(0, 0, W, H, '#14142a').text('NOT DRAWN YET', 108, 60, '#ffe45c', 2), layers: [], anim: null };
	const v = { g: canvas.getContext('2d'), ...bakeScene(art) };

	// The buttons, left to right: their order must not give away which is which.
	const spots = [];
	for (const k of v.layers) {
		if (k.o === undefined) continue;
		const glow = new Layer();
		glow.px.set(k.l.px);
		glow.edge('#ffe45c').edge('#ffe45c');
		k.glow = glow.bake();
		spots.push({ o: k.o, b: k.l.box() });
	}
	if (!make) scene.things.forEach((t, o) => spots.push({ o, b: { x: 20 + o * 75, y: 100, w: 60, h: 40 } }));
	spots.sort((a, b) => a.b.x - b.b.x);
	for (const { o, b } of spots) {
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.setAttribute('aria-label', scene.things[o][0]);
		if (!make) Object.assign(btn, { textContent: scene.things[o][0] }).style.outline = '2px solid #ffe45c';
		btn.style.cssText += `left:${((b.x + b.w / 2) / W) * 100}%;top:${((b.y + b.h / 2) / H) * 100}%;width:${(b.w / W) * 100}%;height:${(b.h / H) * 100}%`;
		btn.onpointerenter = btn.onfocus = () => ((v.hot = o), still());
		btn.onpointerleave = btn.onblur = () => ((v.hot = -1), still());
		btn.onclick = () => choose(o);
		stage.append(btn);
	}

	quotes.replaceChildren(
		...scene.quotes.map(([, text]) => {
			const q = document.createElement('q');
			q.textContent = text;
			q.tabIndex = 0;
			return q;
		}),
	);
	view = v;
	draw();
	if (finished()) explain(scene);
	pan.scrollLeft = (pan.scrollWidth - pan.clientWidth) * (art.start ?? 0.5);
	main.classList.add('fresh');
	edges();
	canvas.tabIndex = -1;
	canvas.style.outline = 'none';
	canvas.focus({ preventScroll: true });
	busy = false;
}

let clock = 1;
function draw() {
	if (view) paint(view.g, view, clock);
}
/** With animations paused nothing redraws by itself, but the outline still has to. */
const still = () => motionOff() && draw();

let last = 0;
function frame(now) {
	if (motionOff()) return;
	if (now - last >= FRAME_MS) {
		clock += Math.min(0.1, (now - last) / 1000);
		last = now;
		draw();
	}
	requestAnimationFrame(frame);
}

const syncMotion = () => {
	motionBtn.textContent = motionOff() ? 'Play animations' : 'Pause animations';
	motionBtn.setAttribute('aria-pressed', String(motionOff()));
};
motionBtn.addEventListener('click', () => {
	root.classList.toggle('motion-off');
	try {
		localStorage.setItem('motion', motionOff() ? 'off' : 'on');
	} catch {}
	syncMotion();
	if (!motionOff()) requestAnimationFrame(frame);
});

// ---------------------------------------------------------------- swiping

function edges() {
	const room = pan.scrollWidth - pan.clientWidth;
	main.style.setProperty('--pic', `${pan.clientHeight}px`);
	document.querySelectorAll('.edge').forEach((e) => (/** @type {HTMLElement} */ (e).style.top = `${pan.offsetTop}px`));
	main.classList.toggle('more-l', room > 4 && pan.scrollLeft > 4);
	main.classList.toggle('more-r', room > 4 && pan.scrollLeft < room - 4);
}
pan.addEventListener('scroll', edges, { passive: true });
pan.addEventListener('touchmove', () => main.classList.remove('fresh'), { passive: true });
addEventListener('resize', edges);

// ---------------------------------------------------------------- highlighting

/** The quote under this point, or close to it. */
function quoteNear(x, y) {
	let best = null, far = NEAR_PX;
	for (const q of quotes.children) {
		for (const r of q.getClientRects()) {
			const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
			if (d <= far) [best, far] = [q, d];
		}
	}
	return best;
}
function highlight(q) {
	const range = document.createRange();
	range.selectNodeContents(q);
	const s = getSelection();
	s?.removeAllRanges();
	s?.addRange(range);
	reveal('text');
}
// With a mouse: select the text as anywhere else.
document.addEventListener('selectionchange', () => {
	const s = getSelection();
	if (view && s && !s.isCollapsed && quotes.contains(s.anchorNode)) reveal('text');
});
// With a finger: our own long press, so that only the nearest quote is ever selected.
let press = 0, from = [0, 0];
const lift = () => clearTimeout(press);
main.addEventListener('touchstart', (e) => {
	lift();
	if (e.touches.length !== 1 || !view) return;
	const { clientX: x, clientY: y } = e.touches[0];
	from = [x, y];
	const q = quoteNear(x, y);
	if (q) press = window.setTimeout(() => highlight(q), PRESS_MS);
}, { passive: true });
main.addEventListener('touchmove', (e) => {
	const t = e.touches[0];
	if (Math.hypot(t.clientX - from[0], t.clientY - from[1]) > 10) lift();
}, { passive: true });
for (const type of ['touchend', 'touchcancel']) main.addEventListener(type, lift, { passive: true });
// The phone's own long-press menu would select more than the quote.
main.addEventListener('contextmenu', (e) => {
	if (view && matchMedia('(pointer: coarse)').matches) e.preventDefault();
});
// Tapping a quote twice, or Enter on it, does the same.
quotes.addEventListener('dblclick', (e) => {
	const q = e.target instanceof Element ? e.target.closest('q') : null;
	if (q) highlight(q);
});
quotes.addEventListener('keydown', (e) => {
	if (e.key === 'Enter' && e.target instanceof HTMLElement && e.target.tagName === 'Q') highlight(e.target);
});

// ---------------------------------------------------------------- start

syncMotion();
const start = whereAmI();
if (start) {
	show(start).then(() => requestAnimationFrame(frame));
} else location.replace('/');
// Coming back with the browser's Back button after leaving: not without a token.
addEventListener('pageshow', (e) => {
	if (e.persisted && !whereAmI()) location.replace('/');
});
