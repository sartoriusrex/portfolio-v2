// The adventure's screen on the terminal page (issue #48). All rules and words
// are in src/lib/adventure; this only draws view() and passes choices to
// choose(). Opened by the terminal's menu (option 5) and by #adventure.
//
// Keys: number, or arrows and Enter, or a tap. M map, I bag, C character,
// J journal, S save, W who is in front (with several heroes), ? help, Esc back.

import './screen.css';
import { condition, figures, friends, now } from '../../lib/adventure/combat.js';
import { BOSSES, darkness, deeds, front, hand, keys, newGame, party, QUESTS, revive, several, unlit, view, volunteers } from '../../lib/adventure/game.js';
import '../../lib/adventure/story/index.js';
import { errands } from '../../lib/adventure/story/journal.js';
import { LOCAL } from '../../lib/adventure/local-maps.js';
import { paint, placeLegend, placePicture, regionPicture, worldPicture } from '../../lib/adventure/maps.js';
import { ARMOR, bonus, CLASSES, GEAR, ITEMS, SPELLS, STATS, WEAPONS } from '../../lib/adventure/rules.js';
import { fileName, fromFile, KEEP_DAYS, readSaves, refresh, toFile, unlocked, writeSaves } from '../../lib/adventure/saves.js';
import { placeById, REGIONS } from '../../lib/adventure/world.js';
import { hasExtraLife, takeExtraLife } from '../../lib/lives.js';
import { hasArt, picture as artwork } from './art.js';
import { cardFile, download, party as crew } from './card.js';
import { ARROWS, bagLabel, flewAway, freeName, gifts, giverLine, graveLine, graves, HELP, holdTimers, LIT_MS, nextFront, NO_AIM, PARTY_HELP, pickAndSave, sodaLine, sodas, soundSwitch, tellGame, title, toward, usable, useNow } from './shared.js';

/** Makes an element. Text always goes in as text, never as HTML. */
function el(tag, props = {}, ...kids) {
	const e = document.createElement(tag);
	for (const [k, v] of Object.entries(props)) {
		if (v === undefined || v === false) continue;
		if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
		else if (k === 'cls') e.className = v;
		else e.setAttribute(k, v === true ? '' : String(v));
	}
	e.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
	return e;
}
const signed = (n) => (n < 0 ? String(n) : `+${n}`);
const paragraphs = (text) => text.split(/\n\n+/).filter(Boolean).map((t) => el('p', {}, t));

let isOpen = false;
/** @param {{ onClose?: () => void }} [opts] */
export function openAdventure({ onClose } = {}) {
	if (isOpen) return;
	isOpen = true;
	const saves = readSaves();
	const release = holdTimers();
	/** @type {any} */
	let g = null;
	let slot = 0;
	let saved = true;
	/** What the screen shows: { draw, esc } */
	let page = null;
	/** A choice inside a choice: which enemy, which kind. */
	let ask = null;

	const root = el('section', { cls: 'tale', 'aria-label': 'The adventure' });
	const under = [...document.body.children].filter((x) => !x.hasAttribute('inert'));
	document.body.append(root);
	under.forEach((x) => x.setAttribute('inert', ''));
	document.documentElement.classList.add('tale-on');

	function close() {
		if (!isOpen) return;
		isOpen = false;
		document.removeEventListener('keydown', onKey, true);
		under.forEach((x) => x.removeAttribute('inert'));
		document.documentElement.classList.remove('tale-on');
		root.remove();
		release();
		onClose?.();
	}
	function save() {
		if (!g) return;
		saves.slots[slot] = g;
		saved = writeSaves(saves, slot);
	}
	const show = (p) => {
		page = p;
		draw();
	};

	// ------------------------------------------------------------ building blocks

	/** @type {HTMLButtonElement[]} */
	let buttons = [];
	/** Numbered choices. key: what to type (else the next free number). */
	function choices(list) {
		buttons = [];
		const taken = new Set(list.map((o) => o.key).filter(Boolean));
		let n = 0;
		return el('ol', { cls: 'tale-options' }, list.map((o) => {
			if (!o.key) do n += 1; while (taken.has(String(n)));
			const key = o.key ?? String(n);
			const b = /** @type {HTMLButtonElement} */ (el('button', { type: 'button', 'data-key': key, 'aria-disabled': Boolean(o.off) && 'true', onclick: () => !o.off && o.go() },
				el('span', { cls: 'tale-key', 'aria-hidden': 'true' }, key), el('span', { cls: 'tale-label' }, o.t, (o.note || o.off) && el('small', {}, ` ${[o.note, o.off].filter(Boolean).join('. ').replace('.. ', '. ')}`))));
			if (o.on) b.addEventListener('focus', o.on);
			// One highlight for the keys and the mouse. Browsers also report a mouse at rest when the page changes under it: that doesn't count.
			b.addEventListener('pointermove', (e) => {
				if (e.pointerType === 'mouse' && (e.movementX || e.movementY) && document.activeElement !== b) b.focus({ preventScroll: true });
			});
			buttons.push(b);
			return el('li', {}, b);
		}));
	}
	const bar = (label, now, max, cls) => el('span', { cls: `tale-bar ${cls}` }, el('i', { style: `width:${Math.max(0, Math.min(100, (now / max) * 100))}%`, 'aria-hidden': 'true' }), el('b', {}, `${label} ${now}/${max}`));
	function status(v) {
		const s = v.status;
		const day = [el('span', {}, `${s.gold} gold`), el('span', {}, `Day ${s.day}, ${String(s.hour).padStart(2, '0')}:00`)];
		// Several heroes: one line each, and a tap puts somebody in front. (A fight lists them anyway.)
		if (s.party.length && !g.battle) return el('header', { cls: 'tale-status' }, el('ul', { cls: 'tale-heroes', 'aria-label': 'Heroes. Pick who is in front' }, s.party.map((h) => el('li', { cls: h.on ? 'on' : '' },
			el('button', { type: 'button', 'aria-pressed': String(h.on), onclick: () => toFront(h.seat) }, el('span', { 'aria-hidden': 'true' }, h.on ? '► ' : '  '), `${h.name}, ${h.cls}, ${h.gold} gold`), bar('Health', h.hp, h.maxHp, 'hp'), bar('Magic', h.mp, h.maxMp, 'mp')))), el('span', {}, `Level ${s.level}`), day[1]);
		return el('header', { cls: 'tale-status' }, el('span', { cls: 'tale-name' }, `${s.name}, ${s.cls}, level ${s.level}`), bar('Health', s.hp, s.maxHp, 'hp'), bar('Magic', s.mp, s.maxMp, 'mp'), ...day);
	}
	function toFront(seat) {
		if (g.battle) return;
		ask = null;
		if (seat === undefined) nextFront(g);
		else front(g, seat);
		save();
		draw();
	}
	const TOOLS = [['m', 'Map', () => show(mapPage())], ['i', 'Bag', () => show(bagPage)], ['c', 'Character', () => show(sheetPage)], ['j', 'Journal', () => show(journalPage)], ['s', 'Save', () => show(savePage)], ['w', 'Who’s in front', () => toFront()], ['?', 'Help', () => show(helpPage)]];
	const toolsNow = () => TOOLS.filter(([k]) => k !== 'w' || (several(g) && !g.battle));
	const tools = () => el('nav', { cls: 'tale-tools', 'aria-label': 'Game' }, toolsNow().map(([k, t, f]) => el('button', { type: 'button', onclick: f }, el('kbd', { 'aria-hidden': 'true' }, k.toUpperCase()), ` ${t}`)));
	/** The picture that is on now: it goes on moving when the page is drawn again. */
	let shown = { id: '', c: /** @type {HTMLCanvasElement | null} */ (null) };
	function art(id, more) {
		if (shown.id !== id || !shown.c) shown = { id, c: artwork(id, more) };
		return shown.c;
	}
	const heading = (t) => el('h2', { tabindex: '-1' }, t);
	const news = (list) => list.length > 0 && el('div', { cls: 'tale-news' }, list.map((n) => el('p', { cls: n.c ?? '' }, n.t)));

	/** Drawing the big maps takes a moment, so they are kept. @type {Record<string, any>} */
	const pictures = {};
	const picture = (id) => {
		const dark = LOCAL[id] ? unlit(g, id) : [];
		return (pictures[`${id}${dark}`] ??= id === 'world' ? worldPicture() : LOCAL[id] && !id.startsWith('region:') ? placePicture(id, dark) : regionPicture(id.slice(7)));
	};
	/**
	 * A map with a pin. tap(id): a place or spot was tapped.
	 * @returns {{ box: HTMLElement, pin: (id?: string) => void }}
	 */
	function map(id, { here, tap, names = true } = {}) {
		const p = picture(id);
		const canvas = /** @type {HTMLCanvasElement} */ (el('canvas', { role: 'img', 'aria-label': `Map: ${p.title}` }));
		paint(canvas, p, { zoom: 2, names, here, graves: graves(g, saves), dark: LOCAL[id]?.rock ? 0 : darkness(g) });
		const mark = el('span', { cls: 'tale-pin', 'aria-hidden': 'true' });
		mark.hidden = true;
		const inner = el('div', { cls: `tale-map-inner${id === 'world' ? ' wide' : ''}` }, canvas, mark);
		const box = el('div', { cls: 'tale-map' }, inner);
		const pin = (to) => {
			const l = p.labels.find((x) => x.id === to);
			mark.hidden = !l;
			if (!l) return;
			mark.style.left = `${(l.x / p.pixels.w) * 100}%`;
			mark.style.top = `${(l.y / p.pixels.h) * 100}%`;
			if (inner.offsetWidth > box.clientWidth) box.scrollTo({ left: (l.x / p.pixels.w) * inner.offsetWidth - box.clientWidth / 2 });
		};
		if (tap)
			canvas.addEventListener('click', (e) => {
				const r = canvas.getBoundingClientRect();
				const [x, y] = [((e.clientX - r.left) / r.width) * p.pixels.w, ((e.clientY - r.top) / r.height) * p.pixels.h];
				// The labels sit at the foot of things: aim a little higher.
				const l = p.labels.filter((q) => q.id).map((q) => [Math.hypot(q.x - x, q.y - (id === 'world' ? 6 : 14) - y), q]).sort((a, b) => a[0] - b[0])[0];
				if (l && l[0] < 40) tap(l[1].id);
			});
		if (here) setTimeout(() => pin(names && id === 'world' ? here : undefined));
		return { box, pin };
	}

	// ------------------------------------------------------------ before the game

	const titlePage = {
		esc: close,
		draw: () => {
			refresh(saves);
			const games = saves.slots.map((s, i) => ({ s, i })).filter((x) => x.s);
			const free = saves.slots.findIndex((s) => !s);
			return [
				el('pre', { cls: 'tale-logo', 'aria-hidden': 'true' }, '      /\\                 /\\\n     /  \\_    __     ___/  \\\n    / ^    \\_/  \\___/   ^   \\\n   /   ^  ^   ^     ^  ^  ^  \\'),
				heading('The Black Dragon of the Devil’s Horns'),
				el('p', {}, 'A choose-your-own adventure with dice. It takes several hours, and most people lose the first time.'),
				choices([
					...games.map(({ s, i }) => ({ t: `Continue: ${title(s)}`, note: `day ${s.day}, level ${s.hero.level}, ${placeById[s.at]?.name ?? 'on the road'}${s.won ? ', won' : ''}`, go: () => play(i) })),
					{ t: 'Start a new adventure', off: free < 0 ? 'all three places are taken: delete one first' : '', go: () => show(newPage(free)) },
					{ t: 'Load a game from a file', off: free < 0 ? 'all three places are taken: delete one first' : '', go: () => load(free) },
					...(Object.keys(saves.wins).length ? [{ t: 'The user directory', note: 'your prize', go: () => (location.href = '/user-directory.html') }] : []),
					...(games.length ? [{ t: 'Delete a game', go: () => show(deletePage) }] : []),
					{ ...soundSwitch(saves, -1, draw), note: saves.sound ? '' : 'dice, hits, and a sad trombone' },
					{ t: 'Back to the terminal', go: close },
				]),
				el('p', { cls: 'dim' }, `Your games are saved in this browser after every choice, and kept for ${KEEP_DAYS / 30} months after you last played. Nothing leaves your browser. Some browsers (Safari) may forget sites you haven’t opened for a week: press S in the game to keep a copy as a file, or to move it to your phone.`),
			];
		},
	};
	const deletePage = {
		esc: () => show(titlePage),
		draw: () => [heading('Delete a game'), el('p', {}, 'Which one? It can’t be undone.'), choices([
			...saves.slots.map((s, i) => s && { t: `${title(s)}, day ${s.day}`, go: () => { saves.slots[i] = null; writeSaves(saves, i); show(titlePage); } }).filter(Boolean),
			{ t: 'None of them', go: () => show(titlePage) },
		])],
	};
	function load(into) {
		const input = /** @type {HTMLInputElement} */ (el('input', { type: 'file', accept: '.json,application/json' }));
		input.addEventListener('change', async () => {
			const file = input.files?.[0];
			const f = file && file.size < 2e6 ? fromFile(await file.text()) : { no: 'This file isn’t a saved adventure.' };
			if ('no' in f) return show({ esc: () => show(titlePage), draw: () => [heading('That didn’t work'), el('p', {}, f.no), choices([{ t: 'Back', go: () => show(titlePage) }])] });
			for (const [c, n] of Object.entries(f.wins)) saves.wins[c] = Math.max(saves.wins[c] ?? 0, n);
			saves.slots[into] = f.game;
			writeSaves(saves, into);
			play(into);
		});
		input.click();
	}
	function newPage(into) {
		let count = 1;
		/** The heroes that are finished. @type {{ name: string, cls: string, rolls: number[] }[]} */
		let made = [];
		let name = '';
		let cls = '';
		/** @type {number[]} */
		let rolls = [];
		const start = (c) => {
			cls = c;
			rolls = STATS.map(() => 1 + Math.floor(Math.random() * 6));
			show(rollPage);
		};
		/** The next hero, or the game. */
		const ready = () => {
			made.push({ name, cls, rolls });
			if (made.length === count) return begin();
			name = '';
			show(namePage);
		};
		const back = (page) => () => {
			const last = page === namePage && made.pop();
			if (last) ({ name, cls, rolls } = last), show(rollPage);
			else show(page === namePage ? countPage : page);
		};
		const begin = () => {
			const [first, ...others] = made;
			g = newGame({ ...first, others, seed: Math.floor(Math.random() * 2 ** 31) });
			refresh(saves);
			const free = saves.slots.findIndex((s) => !s);
			if (free < 0) {
				g = null;
				return show(titlePage);
			}
			slot = free;
			tellGame(g, saves);
			save();
			show(gamePage);
		};
		const countPage = {
			esc: () => show(titlePage),
			draw: () => [heading('How many heroes?'), el('p', {}, 'Everybody plays on this one device, and nobody has to share: one person can play all of them, too.'), choices([['One', 'you, and somebody the game plays for you'], ['Two', 'no extras, just the two of you'], ['Three', 'somebody will always be hungry'], ['Four', 'somebody will always be in the bathroom']].map(([t, note], i) => ({ t, note, go: () => { count = i + 1; made = []; name = ''; show(namePage); } })))],
		};
		const namePage = {
			esc: () => back(namePage)(),
			draw: () => {
				const input = /** @type {HTMLInputElement} */ (el('input', { type: 'text', maxlength: 20, id: 'tale-name', autocomplete: 'off', spellcheck: 'false', enterkeyhint: 'go' }));
				input.value = name;
				buttons = [];
				setTimeout(() => input.focus());
				return [heading(count > 1 ? `Hero ${made.length + 1} of ${count}` : 'A new adventure'), el('form', { cls: 'tale-form', onsubmit: (e) => { e.preventDefault(); name = freeName(input.value.trim().slice(0, 20), made.map((h) => h.name)); if (name) show(classPage); } }, el('label', { for: 'tale-name' }, 'What is your name?'), input, el('button', { type: 'submit' }, 'That’s my name')), el('p', { cls: 'dim' }, 'It stays in this browser. The dragon will know it anyway.')];
			},
		};
		const classPage = {
			esc: () => show(namePage),
			draw: () => {
				const can = unlocked(saves.wins);
				return [heading(`What are you, ${name}?`), choices(Object.entries(CLASSES).filter(([c]) => can.includes(c)).map(([c, k]) => ({ t: k.name, note: `${k.blurb} ${k.weak}`, go: () => start(c) }))), el('p', { cls: 'dim' }, can.includes('ventriloquist') ? 'That’s everybody.' : 'There are others. They’re waiting for you to win.')];
			},
		};
		const rollPage = {
			esc: () => show(classPage),
			draw: () => {
				const k = CLASSES[cls];
				return [heading(`${name} the ${k.name}`), el('p', {}, k.noDice ? 'No dice. Nobody dares to roll against that hair.' : 'One die for every ability:'), table(STATS.map((s, i) => [s, k.noDice ? String(k.stats[s]) : `${k.stats[s]} + ${rolls[i]} = ${k.stats[s] + rolls[i]}`, signed(bonus(k.stats[s] + (k.noDice ? 0 : rolls[i])))]), ['Ability', 'Value', 'Bonus']), choices([{ t: made.length + 1 < count ? 'Next hero' : 'Begin', go: ready }, ...(k.noDice ? [] : [{ t: 'Roll again', note: 'nobody is looking', go: () => start(cls) }]), { t: 'Somebody else', go: () => show(classPage) }])];
			},
		};
		return countPage;
	}
	function play(i) {
		refresh(saves);
		if (!saves.slots[i]) return show(titlePage);
		slot = i;
		ask = null;
		g = saves.slots[i];
		tellGame(g, saves);
		save();
		show(gamePage);
	}
	const table = (rows, head) => el('table', {}, el('thead', {}, el('tr', {}, head.map((h) => el('th', { scope: 'col' }, h)))), el('tbody', {}, rows.map((r) => el('tr', {}, r.map((c, i) => el(i ? 'td' : 'th', i ? {} : { scope: 'row' }, c))))));

	// ------------------------------------------------------------ the game

	function pick(i, more) {
		ask = null;
		saved = pickAndSave(saves, slot, i, more);
		const path = flewAway(saves, slot);
		if (path) {
			setTimeout(() => isOpen && (location.href = path), 2200);
			buttons = [];
			return show({ esc: () => {}, draw: () => [el('div', { cls: 'tale-end' }, heading('88 MILES PER HOUR'), el('p', {}, 'Two lines of fire on the road. Your game is saved right here. You, on the other hand...'))] });
		}
		show(gamePage);
	}
	const gamePage = {
		esc: () => (ask ? ((ask = null), draw()) : show(savePage)),
		draw: () => {
			const v = view(g);
			if (v.ending) return ending(v);
			if (v.fighters) return fight(v);
			if (ask) return whoPage(v);
			const go = (i) => (v.options[i].who ? ((ask = { i }), draw()) : pick(i));
			const travel = v.map;
			const town = g.scene === 'town';
			let m = null;
			const list = v.options.map((o, i) => ({
				t: o.t, note: o.note, off: o.off, key: o.spot ? String(o.spot) : undefined, go: () => go(i),
				on: travel && o.place ? () => m?.pin(o.place) : town && o.spot ? () => m?.pin(String(o.spot)) : undefined, id: o.place ?? (o.spot && String(o.spot)),
			}));
			const tap = (id) => {
				const i = v.options.findIndex((o) => (travel ? o.place : String(o.spot)) === id);
				if (i >= 0) go(i);
			};
			if (travel) m = map('world', { here: g.at, tap });
			else if (town) m = map(g.at, { tap, names: false });
			const words = el('div', { cls: 'tale-words' }, g.scene === 'won' && art('ending', crew(g)), v.art && art(v.art), heading(v.title), news(v.news), ...paragraphs(v.text), choices(list));
			if (travel) buttons.forEach((b, i) => (b.dataset.place = v.options[i].place ?? ''));
			return [status(v), el('div', { cls: m ? `tale-two${travel ? ' travel' : ''}` : '' }, m && m.box, words), tools()];
		},
	};
	/** Several heroes: who does it? */
	const whoPage = (v) => [status(v), heading('Who?'), el('p', { cls: 'big' }, v.options[ask.i].t), choices([...volunteers(g, ask.i).map((h) => ({ t: h.name, note: h.note, off: h.off, go: () => pick(ask.i, { who: h.seat }) })), { t: 'Something else', go: () => { ask = null; draw(); } }]), tools()];
	function fight(v) {
		const b = g.battle;
		const side = (list, label) => el('ul', { 'aria-label': label }, list.map((x) => el('li', { cls: x.hp > 0 ? '' : 'out' }, el('span', {}, x.name), bar('', x.hp, x.maxHp, 'hp'))));
		let list;
		if (b.over === 'lost' && hasExtraLife()) list = [{ t: 'Use your extra life', note: 'the green mushroom. Back on your feet, in the middle of the fight', go: () => { if (takeExtraLife()) revive(g); save(); draw(); } }, { t: `Keep it. ${v.options[0].t}`, go: () => pick(0) }];
		else if (ask) {
			const o = v.options[ask.i];
			const more = ask.more;
			if (o.kinds && !more.kind) list = Object.entries(o.kinds).map(([kind, t]) => ({ t, go: () => next(ask.i, { ...more, kind }) }));
			else if (o.friend) list = friends(b, o.id.split(':')[1]).map((x) => ({ t: x === now(b) ? `${x.name} (you)` : x.name, note: condition(x), go: () => pick(ask.i, { ...more, target: x.id }) }));
			else list = b.them.filter((x) => x.hp > 0).map((x) => ({ t: x.name, note: `${x.hp} health`, go: () => pick(ask.i, { ...more, target: x.id }) }));
			list.push({ t: 'Something else', go: () => { ask = null; draw(); } });
		} else list = v.options.map((o, i) => ({ t: o.t, note: o.note, off: o.off, go: () => next(i, {}) }));
		function next(i, more) {
			const o = v.options[i];
			if (o.kinds && !more.kind) return void ((ask = { i, more }), draw());
			// Nobody else there: no question.
			if (o.friend && friends(b, o.id.split(':')[1]).length > 1) return void ((ask = { i, more }), draw());
			// The kinds that hit everybody, or only you, need no enemy.
			if (o.aim && !NO_AIM.includes(more.kind)) return void ((ask = { i, more }), draw());
			pick(i, more);
		}
		const title = heading(ask ? 'Who, or how?' : b.over ? { won: 'You won', lost: 'You lost', ran: 'You got away' }[b.over] : v.turn ? `${v.turn}, it’s you. Round ${v.round}` : `A fight, round ${v.round}`);
		const sides = el('div', { cls: 'tale-sides' }, side(v.fighters.us, 'Your side'), side(v.fighters.them, 'The others'));
		// A boss has a picture. The choices go next to it, so that they stay on the screen.
		const body = hasArt(g.after?.fight)
			? [el('div', { cls: `tale-two tale-boss${v.round > 1 || ask ? ' later' : ''}` }, el('div', {}, title, art(g.after.fight), sides), el('div', {}, news(v.news), choices(list)))]
			: [title, sides, news(v.news), choices(list)];
		return [status(v), ...body, tools()];
	}
	/** The card of a finished game. @type {Map<any, Promise<File>>} */
	const cards = new Map();
	function ending(v) {
		const can = unlocked(saves.wins);
		const share = Boolean(navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }));
		// Made ahead of time: a phone only lets a page share right after a tap.
		const file = cards.get(g) ?? cardFile(g);
		cards.set(g, file);
		return [el('div', { cls: 'tale-end' }, art('ending', crew(g)), heading('YOU WON'), ...paragraphs(v.text), el('p', { cls: 'big' }, `Unlocked: the user directory, with everything there is to find on this site, and the Beefy Bard${can.includes('ventriloquist') ? ', and the Ventriloquist' : ''}${saves.wins.ventriloquist ? ', and Deus Mode, forever' : ''}.`)), choices([{ t: 'Keep a picture of it', note: 'your hero, your days, and your dumbest death', go: () => file.then(download, () => {}) }, ...(share ? [{ t: 'Share the picture', go: () => file.then((f) => navigator.share({ files: [f] })).catch(() => {}) }] : []), { t: 'Open the user directory', go: () => (location.href = '/user-directory.html') }, { t: 'Back to the start', go: () => show(titlePage) }, { t: 'Close', go: close }])];
	}

	// ------------------------------------------------------------ the pages behind the keys

	const backToGame = () => show(gamePage);
	/** The same page for the other heroes: they step to the front. */
	const others = (what = '') => (several(g) && !g.battle ? party(g).filter((h) => h !== g.hero).map((h) => ({ t: `${h.name}${what}`, note: `${h.gold} gold, ${CLASSES[h.cls].name}`, go: () => toFront(h.seat) })) : []);
	const back = [{ t: 'Back to the game', go: backToGame }];
	function mapPage(which) {
		const region = placeById[g.at]?.region;
		const at = which ?? (g.battle || g.trip ? 'world' : 'here');
		const id = at === 'world' ? 'world' : at === 'region' ? `region:${region}` : g.at;
		return {
			esc: backToGame,
			draw: () => {
				const fallen = graves(g, saves).reverse();
				const list = choices([...back, ...[['here', placeById[g.at]?.name], ['region', REGIONS.find((r) => r.id === region)?.name], ['world', 'The whole peninsula']].filter(([k, n]) => k !== at && n && (k !== 'region' || g.at !== 'citadel')).map(([k, n]) => ({ t: n, go: () => show(mapPage(k)) }))]);
				return [heading(picture(id).title), map(id, { here: at === 'here' ? undefined : g.at, names: at !== 'here' }).box, at === 'here' && el('ol', { cls: 'tale-legend' }, placeLegend(g.at).map((l) => el('li', {}, `${l.name}. ${l.note}`))), list, ...(at === 'world' && fallen.length ? [el('h3', {}, fallen.length === 1 ? 'The stone on the map' : 'The stones on the map'), el('ul', {}, fallen.map((s) => el('li', {}, graveLine(s))))] : [])];
			},
		};
	}
	const bagPage = {
		esc: backToGame,
		draw: () => {
			const h = g.hero;
			const items = Object.entries(h.items).filter(([i, n]) => n > 0 && ITEMS[i]);
			return [heading(several(g) ? `${h.name}’s bag` : 'Your bag'), el('p', {}, `${h.gold} gold. Weapon: ${WEAPONS[h.weapon.id].name}${h.weapon.up ? ` +${h.weapon.up}` : ''}. Armor: ${ARMOR[h.armor.id].name}${h.armor.up ? ` +${h.armor.up}` : ''}.`),
				h.gear.length > 0 && el('ul', {}, h.gear.map((x) => el('li', {}, `${GEAR[x].name}. ${GEAR[x].note}`))),
				sodaLine(g) && el('p', { role: 'status' }, sodaLine(g)),
				el('p', { cls: 'dim' }, items.length ? 'Pick something to use it now. In a fight you use things from the list there.' : 'There’s nothing else in it but sand.'),
				choices([...back, ...items.map(([i, n]) => ({ t: bagLabel(h, i, n), note: ITEMS[i].note, off: usable(g, i) ? '' : 'not now', go: () => { useNow(g, i); save(); draw(); } })), ...sodas(g, () => (save(), draw())), ...(several(g) && !g.battle && gifts(g).length ? [{ t: 'Give something to a partner', go: () => show(givePage()) }] : []), ...others('’s bag')])];
		},
	};
	/** Giving something away: first what, then to whom. */
	function givePage(gift, said = '') {
		return {
			esc: () => show(gift ? givePage() : bagPage),
			draw: () => (gift
				? [heading('Who gets it?'), el('p', { cls: 'big' }, gift.t), choices([...party(g).filter((h) => h !== g.hero).map((h) => ({ t: h.name, note: CLASSES[h.cls].name, go: () => { hand(g, gift.id, h.seat, gift.n); save(); show(givePage(undefined, `${gift.t}: ${h.name} has it now.`)); } })), { t: 'Keep it', go: () => show(givePage()) }])]
				: [heading(`What does ${g.hero.name} give away?`), said && el('p', { cls: 'good' }, said), choices([{ t: 'Back to the bag', go: () => show(bagPage) }, ...gifts(g).map((x) => ({ t: x.t, note: x.note, go: () => show(givePage(x)) }))])]).filter(Boolean),
		};
	}
	const sheetPage = {
		esc: backToGame,
		draw: () => {
			const h = g.hero;
			const f = figures(h);
			return [heading(`${h.name} the ${CLASSES[h.cls].name}, level ${h.level}`), el('p', {}, `Health ${h.hp}/${f.maxHp}, magic ${h.mp}/${f.maxMp}, armor class ${f.ac}, ${signed(f.hit)} to hit, ${f.dice.join('d')}${signed(f.plus)} damage. ${Math.round(f.takes * 100)}% of the damage gets through your armor.`), table(STATS.map((s) => [s, String(f.stats[s]), signed(bonus(f.stats[s]))]), ['Ability', 'Value', 'Bonus']), el('ul', {}, h.spells.map((s) => el('li', {}, `${SPELLS[s].name} (${SPELLS[s].mana} magic). ${SPELLS[s].note}`))), giverLine(g) && el('p', { cls: 'good' }, giverLine(g)), choices([...back, ...others()])].filter(Boolean);
		},
	};
	const journalPage = {
		esc: backToGame,
		draw: () => {
			const line = (k, name, state) => el('li', { cls: state === 'done' ? 'good' : state === 'lost' ? 'dim' : '' }, `${name}${{ done: ': done', lost: ': lost' }[state] ?? ''}`);
			const quests = Object.entries(QUESTS).filter(([k]) => ['done', 'lost'].includes(g.quests[k]));
			const open = errands(g);
			const beaten = Object.entries(BOSSES).filter(([k]) => g.bosses[k]);
			return [heading('Journal'), el('p', {}, `The black dragon lives on the tallest peak of the Devil’s Horns. To get up there you need two keys (you have ${keys(g)}) and at least three finished quests. The more you have done, the better your chances: so far you have done ${deeds(g)} ${deeds(g) === 1 ? 'thing' : 'things'} people sing about.`),
				giverLine(g) && el('p', { cls: 'good' }, giverLine(g)),
				el('h3', {}, 'Open quests'), open.length ? el('ul', {}, open.map((q) => el('li', {}, el('strong', {}, `${q.name}.`), ` ${q.next}`, q.time && el('span', { cls: q.urgent ? 'bad' : 'dim' }, ` ${q.time}`)))) : el('p', { cls: 'dim' }, 'None right now. Ask around in taverns, or look at a notice board.'),
				quests.length > 0 && el('h3', {}, 'Finished quests'), quests.length > 0 && el('ul', {}, quests.map(([k, n]) => line(k, n, g.quests[k]))),
				beaten.length > 0 && el('h3', {}, 'Beaten'), beaten.length > 0 && el('ul', {}, beaten.map(([k, n]) => line(k, n, 'done'))),
				el('h3', {}, 'Clues'), g.clues.length ? el('ul', {}, g.clues.map((c) => el('li', {}, c.text))) : el('p', { cls: 'dim' }, 'None yet. People talk in taverns and carriages.'), choices(back)];
		},
	};
	const savePage = {
		esc: backToGame,
		draw: () => {
			const name = fileName(g);
			const file = new File([toFile(g, saves.wins)], name, { type: 'application/json' });
			const share = Boolean(navigator.canShare?.({ files: [file] }));
			return [heading('Save'), el('p', {}, saved ? `Saved. This browser keeps it for ${KEEP_DAYS / 30} months after you last played.` : 'This browser doesn’t let the game save anything (storage is blocked). Keep a file, or it’s gone when you close the page.'), el('p', {}, 'With a file you can go on in another browser, or on your phone: choose “Load a game from a file” there.'), choices([...back,
				{ t: 'Download it as a file', go: () => { const a = /** @type {HTMLAnchorElement} */ (el('a', { href: URL.createObjectURL(file), download: name })); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); } },
				...(share ? [{ t: 'Send it to yourself', note: 'mail, messages, AirDrop', go: () => navigator.share({ files: [file], title: 'My adventure' }).catch(() => {}) }] : []),
				{ t: 'Leave the game', note: 'you can go on later', go: () => { g = null; show(titlePage); } }])];
		},
	};
	const helpPage = {
		esc: backToGame,
		draw: () => [heading('Help'), el('ul', {}, [...HELP, ...(several(g) ? PARTY_HELP : [])].map((t) => el('li', {}, t))), choices([...back, soundSwitch(saves, slot, draw)])],
	};

	// ------------------------------------------------------------ drawing and keys

	function draw() {
		root.replaceChildren(...page.draw().filter(Boolean));
		root.scrollTop = 0;
		const h = /** @type {HTMLElement|null} */ (root.querySelector('h2'));
		if (!root.querySelector('form')) h?.focus({ preventScroll: true });
	}
	let typed = '';
	let typing = 0;
	function press(key) {
		const b = buttons.find((x) => x.dataset.key === key);
		if (!b) return;
		b.focus();
		if (b.getAttribute('aria-disabled')) return;
		lit = window.setTimeout(() => {
			lit = 0;
			if (isOpen && b.isConnected) b.click();
		}, LIT_MS);
	}
	/** Somebody pressed a number: its choice lights up for a moment. */
	let lit = 0;
	function onKey(e) {
		if (!isOpen || e.ctrlKey || e.metaKey || e.altKey) return;
		const field = e.target instanceof HTMLInputElement;
		if (e.key === 'Escape') {
			e.preventDefault();
			e.stopPropagation();
			clearTimeout(lit);
			lit = 0;
			return page.esc();
		}
		if (field) return;
		// The choice is made, it only shows for a moment longer.
		if (lit) {
			e.preventDefault();
			return e.stopPropagation();
		}
		// Nothing typed here reaches the page underneath (the cheat codes check for themselves: screenTaken in secrets/fx.js).
		if (e.key.length === 1) e.stopPropagation();
		if (e.repeat && (e.key === 'Enter' || e.key === ' ')) return e.preventDefault();
		if (/^\d$/.test(e.key)) {
			e.preventDefault();
			clearTimeout(typing);
			typed += e.key;
			const now = typed;
			buttons.find((b) => b.dataset.key === now)?.focus();
			// "1" may become "12": wait a moment, if there is such a choice.
			if (buttons.some((b) => b.dataset.key !== now && b.dataset.key?.startsWith(now))) typing = window.setTimeout(() => { typed = ''; press(now); }, 600);
			else {
				typed = '';
				press(now);
			}
			return;
		}
		if (e.key === 'Enter' && typed) {
			e.preventDefault();
			clearTimeout(typing);
			const now = typed;
			typed = '';
			return press(now);
		}
		if (e.key === 'Enter' && !(document.activeElement instanceof HTMLButtonElement) && buttons.length === 1) {
			e.preventDefault();
			return buttons[0].click();
		}
		const arrow = ARROWS[e.key];
		if (arrow && buttons.length) {
			e.preventDefault();
			if (page === gamePage && g.scene === 'travel') {
				const id = toward(buttons.map((b) => b.dataset.place ?? '').filter(Boolean), document.activeElement?.dataset?.place || g.at, arrow);
				return buttons.find((b) => id && b.dataset.place === id)?.focus();
			}
			const i = buttons.indexOf(/** @type {any} */ (document.activeElement));
			const by = arrow[0] + arrow[1];
			return buttons[i < 0 ? (by > 0 ? 0 : buttons.length - 1) : (i + by + buttons.length) % buttons.length].focus();
		}
		const tool = g && ![titlePage, deletePage].includes(page) && toolsNow().find(([k]) => k === e.key.toLowerCase());
		if (tool) {
			e.preventDefault();
			/** @type {() => void} */ (tool[2])();
		}
	}
	document.addEventListener('keydown', onKey, true);
	show(titlePage);
}
