// The adventure in terminal mode: the same game and the same saves as the
// screen on the terminal page (screen.js), in letters. Runs as a full-screen
// program of the terminal (src/scripts/terminal/programs.js explains ctx).
import { condition, figures, friends, now as turnOf } from '../../lib/adventure/combat.js';
import { BOSSES, darkness, deeds, front, hand, keys, newGame, night, party, QUESTS, revive, several, unlit, view, volunteers } from '../../lib/adventure/game.js';
import '../../lib/adventure/story/index.js';
import { errands } from '../../lib/adventure/story/journal.js';
import { LOCAL } from '../../lib/adventure/local-maps.js';
import { nightfall, textMap, textPlace } from '../../lib/adventure/maps.js';
import { ARMOR, bonus, CLASSES, GEAR, ITEMS, SPELLS, STATS, WEAPONS } from '../../lib/adventure/rules.js';
import { fileName, fromFile, KEEP_DAYS, readSaves, refresh, toFile, unlocked, writeSaves } from '../../lib/adventure/saves.js';
import { placeById } from '../../lib/adventure/world.js';
import { hasExtraLife, takeExtraLife } from '../../lib/lives.js';
import { C, line, runs, seg } from '../terminal/text.js';
import { cardFile, download } from './card.js';
import { ARROWS, bagLabel, flewAway, freeName, gifts, giverLine, graveLine, graves, HELP, holdTimers, LIT_MS, nextFront, NO_AIM, PARTY_HELP, pickAndSave, sodaLine, sodas, soundSwitch, tellGame, title, toward, usable, useNow } from './shared.js';

const NEWS = { good: C.exec, bad: C.err, big: C.head, dim: C.dim };
const signed = (n) => (n < 0 ? String(n) : `+${n}`);
function wrap(text, width) {
	const out = [''];
	for (const w of text.split(/\s+/)) {
		if (`${out[out.length - 1]} ${w}`.trim().length > width) out.push('');
		out[out.length - 1] = `${out[out.length - 1]} ${w}`.trim();
	}
	return out;
}

export async function adventure(ctx) {
	const saves = readSaves();
	/** @type {any} */
	let g = null;
	let slot = 0;
	let saved = true;
	let ask = null;
	let chosen = 0;
	/** What is on the screen: () => { head, body: [text, color][], map?, opts, esc, field? } */
	let page = titlePage;
	/** @type {ReturnType<typeof titlePage>} */
	let now = page();
	let typed = '';
	let timer = 0;
	let quit = false;
	/** Where to scroll at the next drawing: a new page starts at the top, arrows follow the choice. @type {'' | 'top' | 'choice'} */
	let move = 'top';
	let row = 0;
	const show = (p) => {
		page = p;
		move = 'top';
		chosen = 0;
		typed = '';
	};
	const release = holdTimers();
	const back = { t: 'Back to the game', go: () => show(gamePage) };
	const toGame = () => show(gamePage);

	// ------------------------------------------------------------ pages

	function titlePage() {
		if (!g) refresh(saves);
		const games = saves.slots.map((s, i) => ({ s, i })).filter((x) => x.s);
		const free = saves.slots.findIndex((s) => !s);
		const full = free < 0 ? 'all three places are taken: delete one first' : '';
		return {
			head: 'The Black Dragon of the Devil’s Horns',
			body: [['A choose-your-own adventure with dice. It takes several hours, and most people lose the first time.'], [`Your games are saved in this browser after every choice, and kept for ${KEEP_DAYS / 30} months after you last played. Some browsers (Safari) may forget sites you haven’t opened for a week: S in the game saves a file.`, C.dim]],
			opts: [
				...games.map(({ s, i }) => ({ t: `Continue: ${title(s)}`, note: `day ${s.day}, level ${s.hero.level}`, go: () => ((slot = i), (g = s), (ask = null), tellGame(g, saves), show(gamePage)) })),
				{ t: 'Start a new adventure', off: full, go: () => show(countPage) },
				{ t: 'Load a game from a file', off: full, go: () => load(free) },
				...(games.length ? [{ t: 'Delete a game', go: () => show(deletePage) }] : []),
				...(Object.keys(saves.wins).length ? [{ t: 'The user directory (your prize)', go: () => ctx.leave('/user-directory.html') }] : []),
				{ ...soundSwitch(saves, -1), note: saves.sound ? '' : 'dice, hits, and a sad trombone' },
				{ t: 'Back to Linux', go: () => (quit = true) },
			],
			esc: () => (quit = true),
		};
	}
	function deletePage() {
		return { head: 'Delete a game', body: [['Which one? It can’t be undone.']], esc: () => show(titlePage), opts: [...saves.slots.map((s, i) => s && { t: `${title(s)}, day ${s.day}`, go: () => ((saves.slots[i] = null), writeSaves(saves, i), show(titlePage)) }).filter(Boolean), { t: 'None of them', go: () => show(titlePage) }] };
	}
	function load(into) {
		const input = document.createElement('input');
		input.type = 'file';
		input.accept = '.json,application/json';
		input.onchange = async () => {
			const file = input.files?.[0];
			const f = file && file.size < 2e6 ? fromFile(await file.text()) : { no: 'This file isn’t a saved adventure.' };
			if (!('no' in f)) {
				for (const [c, n] of Object.entries(f.wins)) saves.wins[c] = Math.max(saves.wins[c] ?? 0, n);
				saves.slots[into] = g = f.game;
				slot = into;
				tellGame(g, saves);
				writeSaves(saves, slot);
				show(gamePage);
			} else show(() => ({ head: 'That didn’t work', body: [[f.no]], opts: [{ t: 'Back', go: () => show(titlePage) }], esc: () => show(titlePage) }));
			ctx.redraw('Loaded.');
		};
		input.click();
	}
	let name = '';
	let cls = '';
	let rolls = [];
	let count = 1;
	let made = [];
	const countPage = () => ({ head: 'How many heroes?', body: [['Everybody plays on this one device. One person can play all of them, too.']], esc: () => show(titlePage), opts: ['One', 'Two', 'Three', 'Four'].map((t, i) => ({ t, go: () => ((count = i + 1), (made = []), (name = ''), show(namePage)) })) });
	const named = () => ((name = freeName(name.trim(), made.map((h) => h.name))), show(classPage));
	function begin() {
		made.push({ name, cls, rolls });
		if (made.length < count) return (name = ''), show(namePage);
		const [first, ...others] = made;
		g = newGame({ ...first, others, seed: Math.floor(Math.random() * 2 ** 31) });
		refresh(saves);
		slot = saves.slots.findIndex((s) => !s);
		if (slot < 0) {
			g = null;
			return show(titlePage);
		}
		saves.slots[slot] = g;
		tellGame(g, saves);
		saved = writeSaves(saves, slot);
		show(gamePage);
	}
	function backToLast() {
		const last = made.pop();
		if (!last) return show(countPage);
		({ name, cls, rolls } = last);
		show(rollPage);
	}
	/** Phones only open a keyboard for a real text field, and there is none on a full screen. */
	function typeName() {
		name = (prompt('What is your name?', name) ?? '').trim().slice(0, 20);
		if (name) named();
	}
	function namePage() {
		return { head: count > 1 ? `Hero ${made.length + 1} of ${count}: what is your name?` : 'What is your name?', field: true, body: [['It stays in this browser. The dragon will know it anyway.', C.dim]], opts: matchMedia('(pointer: coarse)').matches ? [{ t: 'Tap here to type it', go: typeName }] : [], esc: backToLast };
	}
	function classPage() {
		return { head: `What are you, ${name}?`, body: [], esc: () => show(namePage), opts: Object.entries(CLASSES).filter(([c]) => unlocked(saves.wins).includes(c)).map(([c, k]) => ({ t: k.name, note: `${k.blurb} ${k.weak}`, go: () => ((cls = c), reroll(), show(rollPage)) })) };
	}
	const reroll = () => (rolls = STATS.map(() => 1 + Math.floor(Math.random() * 6)));
	function rollPage() {
		const k = CLASSES[cls];
		const own = STATS.map((s, i) => k.stats[s] + (k.noDice ? 0 : rolls[i]));
		return {
			head: `${name} the ${k.name}`, esc: () => show(classPage), body: STATS.map((s, i) => [`${s.padEnd(14)}${String(own[i]).padStart(3)}   ${signed(bonus(own[i]))}`, undefined, true]),
			opts: [
				{ t: made.length + 1 < count ? 'Next hero' : 'Begin', go: begin },
				...(k.noDice ? [] : [{ t: 'Roll again', note: 'nobody is looking', go: reroll }]),
				{ t: 'Somebody else', go: () => show(classPage) },
			],
		};
	}
	const pick = (i, more) => {
		ask = null;
		saved = pickAndSave(saves, slot, i, more);
		const path = flewAway(saves, slot);
		if (path) return ctx.leave(path);
		show(gamePage);
	};
	function gamePage() {
		const v = view(g);
		const s = v.status;
		const all = (g.battle ? [] : s.party).map((h) => `${h.on ? '>' : ' '} ${`${h.name}, ${h.cls}, ${h.gold} gold`.padEnd(46)} Health ${`${h.hp}/${h.maxHp}`.padEnd(8)} Magic ${h.mp}/${h.maxMp}`);
		const top = `${all.length ? '' : `${s.name}, ${s.cls}, `}level ${s.level}${all.length ? '' : `   Health ${s.hp}/${s.maxHp}   Magic ${s.mp}/${s.maxMp}`}${all.length ? '' : `   ${s.gold} gold`}   Day ${s.day}, ${String(s.hour).padStart(2, '0')}:00`;
		const news = v.news.map((n) => [n.t, NEWS[n.c] ?? C.white]);
		const esc = () => (ask ? (ask = null) : show(savePage));
		if (v.ending) return { head: '*** YOU WON ***', body: [...v.text.split('\n\n').map((t) => [t]), [`Unlocked: the user directory and the Beefy Bard${saves.wins.bard ? ', the Ventriloquist' : ''}${saves.wins.ventriloquist ? ', and Deus Mode, forever' : ''}.`, C.head]], opts: [{ t: 'Keep a picture of it', note: 'a file: your hero, your days, and your dumbest death', go: () => void cardFile(g).then(download, () => {}) }, { t: 'Open the user directory', go: () => ctx.leave('/user-directory.html') }, { t: 'Back to the start', go: () => show(titlePage) }], esc: () => show(titlePage) };
		if (v.fighters) {
			const b = g.battle;
			const side = (x) => [`${x.name.padEnd(30)} ${'#'.repeat(Math.ceil((x.hp / x.maxHp) * 20)).padEnd(20, '.')} ${x.hp}/${x.maxHp}`, x.hp > 0 ? (x.side === 'us' ? C.exec : C.orange) : C.dim, true];
			const next = (i, more) => {
				const o = v.options[i];
				if ((o.kinds && !more.kind) || (o.friend && friends(b, o.id.split(':')[1]).length > 1) || (o.aim && !NO_AIM.includes(more.kind))) ask = { i, more };
				else pick(i, more);
				chosen = 0;
			};
			let opts;
			if (b.over === 'lost' && hasExtraLife()) opts = [{ t: 'Use your extra life', note: 'the green mushroom', go: () => { if (takeExtraLife()) revive(g); writeSaves(saves, slot); } }, { t: `Keep it. ${v.options[0].t}`, go: () => pick(0) }];
			else if (ask) {
				const { i, more } = ask;
				const o = v.options[i];
				opts = o.kinds && !more.kind ? Object.entries(o.kinds).map(([kind, t]) => ({ t, go: () => next(i, { ...more, kind }) })) : o.friend ? friends(b, o.id.split(':')[1]).map((x) => ({ t: x === turnOf(b) ? `${x.name} (you)` : x.name, note: condition(x), go: () => pick(i, { ...more, target: x.id }) })) : b.them.filter((x) => x.hp > 0).map((x) => ({ t: x.name, note: `${x.hp} health`, go: () => pick(i, { ...more, target: x.id }) }));
				opts.push({ t: 'Something else', go: () => (ask = null) });
			} else opts = v.options.map((o, i) => ({ ...o, go: () => next(i, {}) }));
			return { top, all, head: ask ? 'Who, or how?' : b.over ? { won: 'You won', lost: 'You lost', ran: 'You got away' }[b.over] : v.turn ? `${v.turn}, it’s you. Round ${v.round}` : `A fight, round ${v.round}`, body: [...v.fighters.us.map(side), ...v.fighters.them.map(side), [' '], ...news], opts, esc, game: true };
		}
		if (ask) {
			const { i } = ask;
			return { top, all, head: 'Who?', body: [[v.options[i].t, C.head]], opts: [...volunteers(g, i).map((h) => ({ t: h.name, note: h.note, off: h.off, go: () => pick(i, { who: h.seat }) })), { t: 'Something else', go: () => ((ask = null), (chosen = 0)) }], esc, game: true };
		}
		const map = v.map ? 'world' : g.scene === 'town' ? g.at : undefined;
		return { top, all, head: v.title, map, travel: v.map, body: [...news, ...v.text.split('\n\n').filter(Boolean).map((t) => [t])], opts: v.options.map((o, i) => ({ ...o, key: o.spot ? String(o.spot) : undefined, go: () => (o.who ? ((ask = { i }), (chosen = 0)) : pick(i)) })), esc, game: true };
	}
	const mapPage = (world) => () => ({ head: world ? 'The peninsula' : placeById[g.at].name, map: world ? 'world' : g.at, all: world, body: world ? graves(g, saves).reverse().map((s) => [`† ${graveLine(s)}`, C.dim]) : LOCAL[g.at].spots.map((s, i) => [`${i + 1}  ${s[5]}. ${s[6]}`]), opts: [back, world ? { t: 'Here', go: () => show(mapPage(false)) } : { t: 'The whole peninsula', go: () => show(mapPage(true)) }], esc: toGame });
	function bagPage() {
		const h = g.hero;
		return {
			head: several(g) ? `${h.name}’s bag` : 'Your bag', esc: toGame, body: [[`${h.gold} gold. Weapon: ${WEAPONS[h.weapon.id].name} +${h.weapon.up}. Armor: ${ARMOR[h.armor.id].name} +${h.armor.up}.`], ...h.gear.map((x) => [`${GEAR[x].name}. ${GEAR[x].note}`]), ...(sodaLine(g) ? [[sodaLine(g), C.exec]] : [])],
			opts: [back, ...Object.entries(h.items).filter(([i, n]) => n > 0 && ITEMS[i]).map(([i, n]) => ({ t: bagLabel(h, i, n), note: ITEMS[i].note, off: usable(g, i) ? '' : 'not now', go: () => { useNow(g, i); writeSaves(saves, slot); } })), ...sodas(g, () => writeSaves(saves, slot)), ...(several(g) && !g.battle && gifts(g).length ? [{ t: 'Give something to a partner', go: () => show(givePage()) }] : []), ...others('’s bag')],
		};
	}
	const others = (what = '') => (several(g) && !g.battle ? party(g).filter((h) => h !== g.hero).map((h) => ({ t: `${h.name}${what}`, note: `${h.gold} gold, ${CLASSES[h.cls].name}`, go: () => (front(g, h.seat), writeSaves(saves, slot)) })) : []);
	const givePage = (gift, said = '') => () => (gift
		? { head: 'Who gets it?', body: [[gift.t, C.head]], esc: () => show(givePage()), opts: [...party(g).filter((h) => h !== g.hero).map((h) => ({ t: h.name, note: CLASSES[h.cls].name, go: () => (hand(g, gift.id, h.seat, gift.n), writeSaves(saves, slot), show(givePage(undefined, `${gift.t}: ${h.name} has it now.`))) })), { t: 'Keep it', go: () => show(givePage()) }] }
		: { head: `What does ${g.hero.name} give away?`, body: said ? [[said, C.exec]] : [], esc: () => show(bagPage), opts: [{ t: 'Back to the bag', go: () => show(bagPage) }, ...gifts(g).map((x) => ({ t: x.t, note: x.note, go: () => show(givePage(x)) }))] });
	function sheetPage() {
		const h = g.hero;
		const f = figures(h);
		return { head: `${h.name} the ${CLASSES[h.cls].name}, level ${h.level}`, esc: toGame, opts: [back, ...others()], body: [[`Armor class ${f.ac}, ${signed(f.hit)} to hit, ${f.dice.join('d')}${signed(f.plus)} damage. ${Math.round(f.takes * 100)}% of the damage gets through your armor.`], ...STATS.map((s) => [`${s.padEnd(14)}${String(f.stats[s]).padStart(3)}   ${signed(bonus(f.stats[s]))}`, undefined, true]), [' '], ...h.spells.map((s) => [`${SPELLS[s].name} (${SPELLS[s].mana} magic). ${SPELLS[s].note}`]), ...(giverLine(g) ? [[' '], [giverLine(g), C.exec]] : [])] };
	}
	function journalPage() {
		const open = errands(g);
		const over = [...Object.entries(QUESTS).filter(([k]) => ['done', 'lost'].includes(g.quests[k])).map(([k, n]) => (g.quests[k] === 'done' ? [`[x] ${n}`, C.exec] : [`[-] ${n}`, C.dim])), ...Object.entries(BOSSES).filter(([k]) => g.bosses[k]).map(([, n]) => [`[x] ${n}`, C.exec])];
		return {
			head: 'Journal', esc: toGame, opts: [back],
			body: [
				[`To get up to the dragon you need two keys (you have ${keys(g)}) and at least three finished quests. So far you have done ${deeds(g)} ${deeds(g) === 1 ? 'thing' : 'things'} people sing about.`],
				...(giverLine(g) ? [[giverLine(g), C.exec]] : []),
				['Open quests', C.head], ...(open.length ? open.flatMap((q) => [[`[ ] ${q.name}. ${q.next}`, C.white], ...(q.time ? [[`    ${q.time}`, q.urgent ? C.err : C.dim]] : [])]) : [['None right now. Ask around in taverns, or look at a notice board.', C.dim]]),
				...(over.length ? [[' ', C.dim], ['Finished', C.head]] : []), ...over,
				[' ', C.dim], ['Clues', C.head], ...(g.clues.length ? g.clues.map((c) => [`* ${c.text}`]) : [['No clues yet. People talk in taverns and carriages.', C.dim]]),
			],
		};
	}
	function savePage() {
		return {
			head: 'Save', esc: toGame, body: [[saved ? `Saved. This browser keeps it for ${KEEP_DAYS / 30} months after you last played.` : 'This browser doesn’t let the game save anything (storage is blocked). Keep a file.']],
			opts: [back, { t: 'Download it as a file', note: 'load it in another browser, or on your phone', go: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([toFile(g, saves.wins)], { type: 'application/json' })); a.download = fileName(g); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000); } }, { t: 'Leave the game', note: 'you can go on later', go: () => ((g = null), (ask = null), show(titlePage)) }],
		};
	}
	const helpPage = () => ({ head: 'Help', body: [...HELP, ...(several(g) ? PARTY_HELP : [])].map((t) => [`* ${t}`]), opts: [back, soundSwitch(saves, slot)], esc: toGame });
	const TOOLS = { m: mapPage(true), i: bagPage, c: sheetPage, j: journalPage, s: savePage, '?': helpPage };

	// ------------------------------------------------------------ drawing and keys

	const numbered = (opts) => {
		const taken = opts.map((o) => o.key).filter(Boolean);
		let n = 0;
		return opts.map((o) => {
			if (!o.key) do n += 1; while (taken.includes(String(n)));
			return { ...o, key: o.key ?? String(n) };
		});
	};
	const chars = (rows) => rows.map((r) => runs(r));
	function drawMap(p, cols) {
		const dark = darkness(g);
		const sky = dark ? [line(night(g) ? 'It’s night.' : g.hour < 12 ? 'The sun is coming up.' : 'It’s getting dark.', C.dim)] : [];
		if (p.map !== 'world') return [...(LOCAL[p.map].rock ? [] : sky), ...chars(nightfall(textPlace(p.map, unlit(g, p.map)), LOCAL[p.map].rock ? 0 : dark))];
		const marks = p.travel ? Object.fromEntries(now.opts.filter((o) => o.place).map((o) => [o.place, o.key])) : undefined;
		const m = textMap(undefined, { cols: Math.min(cols, 100), here: g.at, marks, lit: now.opts[chosen]?.place, graves: graves(g, saves) });
		return [...sky, ...chars(nightfall(m.rows, dark)), ...(p.all ? wrap(m.list.map((l) => `${l.n} ${l.name}`).join('   '), cols).map((t) => line(t, C.dim)) : [])];
	}
	function draw({ cols }) {
		const w = Math.min(cols - 1, 90);
		now = page();
		now.opts = numbered(now.opts);
		chosen = Math.min(chosen, Math.max(0, now.opts.length - 1));
		const out = [];
		if (now.all?.length) out.push(...now.all.map((t) => line(t, t[0] === '>' ? C.head : C.dim)));
		if (now.top) out.push(...wrap(now.top.replace(/ {3}/g, ' | '), w).map((t) => line(t, C.dim)), line());
		if (now.map) out.push(...drawMap(now, cols - 1), line());
		out.push(...wrap(now.head, w).map((t) => line(t, C.pink)), line());
		for (const [t, c, raw] of now.body) {
			out.push(...(raw ? [line(t, c)] : wrap(t, w).map((x) => line(x, c))));
			if (!raw && !c) out.push(line());
		}
		if (now.field) out.push([seg('> ', C.head), seg(`${name}_`, C.white)], line());
		if (!now.field) out.push(line());
		now.opts.forEach((o, i) => {
			const on = i === chosen;
			if (on) row = out.length;
			const color = o.off ? C.dim : C.link;
			wrap(`${o.t}${o.note || o.off ? ` (${[o.note, o.off].filter(Boolean).join('. ').replace('.. ', '. ')})` : ''}`, w - 6).forEach((t, k) => out.push([seg(k ? '     ' : `${on ? '>' : ' '}${o.key.padStart(2)}  `, on ? C.head : C.dim, { key: o.key }), seg(t, on ? C.white : color, { key: o.key })]));
		});
		out.push(line(), line(now.field ? 'Type your name, then Enter. Esc goes back.' : `Number, or arrows and Enter.${now.game ? ' M map, I bag, C character, J journal, S save, ? help.' : ''}${now.all?.length && !g.battle ? ' W changes who is in front.' : ''} Esc ${now.game ? 'saves and leaves' : 'goes back'}.`, C.dim));
		return out;
	}
	function press(key) {
		typed = '';
		const i = now.opts.findIndex((x) => x.key === key);
		if (i < 0) return;
		// Lit for a moment, then it happens.
		chosen = i;
		move = 'choice';
		if (now.opts[i].off) return;
		const o = now.opts[i];
		lit = window.setTimeout(() => {
			lit = 0;
			o.go();
			// "Back to Linux": key() ends the program.
			if (quit) ctx.press('');
			else ctx.redraw(said());
		}, LIT_MS);
	}
	let lit = 0;
	const said = () => {
		const p = page();
		return `${p.head}. ${p.body.map((b) => b[0]).join(' ')} ${numbered(p.opts).map((o) => `${o.key}: ${o.t}`).join('. ')}`;
	};
	/** @param {string} k @param {KeyboardEvent} [e] */
	function key(k, e) {
		if (quit) return true;
		if (lit && k !== 'Escape') return;
		clearTimeout(lit);
		lit = 0;
		clearTimeout(timer);
		if (k === 'Escape') now.esc();
		else if (now.field && !e && /^\d$/.test(k)) press(k);
		else if (now.field) {
			if (k === 'Enter') name.trim() && named();
			else if (k === 'Backspace') name = name.slice(0, -1);
			else if (k.length === 1 && name.length < 20) name += k;
			else return;
			if (k !== 'Enter') return;
		} else if (/^\d+$/.test(k)) {
			typed += k;
			const all = typed;
			// "1" may become "12". A tap sends the whole number.
			if (e && now.opts.some((o) => o.key !== all && o.key.startsWith(all))) {
				const i = now.opts.findIndex((o) => o.key === all);
				if (i >= 0) (chosen = i), (move = 'choice');
				timer = window.setTimeout(() => {
					press(all);
					ctx.redraw();
				}, 600);
				return;
			}
			press(all);
		} else if (k === 'Enter') {
			if (e?.repeat) return;
			if (typed) press(typed);
			else if (now.opts[chosen] && !now.opts[chosen].off) now.opts[chosen].go();
		} else if (ARROWS[k]) {
			typed = '';
			move = 'choice';
			if (now.travel) {
				const id = toward(now.opts.map((o) => o.place).filter(Boolean), now.opts[chosen]?.place ?? g.at, ARROWS[k]);
				if (id) chosen = now.opts.findIndex((o) => o.place === id);
			} else chosen = (chosen + ARROWS[k][0] + ARROWS[k][1] + now.opts.length) % now.opts.length;
			return;
		} else if (g && k.toLowerCase() === 'w' && several(g) && !g.battle) (ask = null), nextFront(g), writeSaves(saves, slot);
		else if (g && TOOLS[k.toLowerCase()]) show(TOOLS[k.toLowerCase()]);
		else return;
		if (quit) return true;
		ctx.redraw(said());
	}
	try {
		await ctx.screen({
			label: 'The adventure', fit: false, scrolls: true, draw, key,
			scrollTo: () => {
				const to = move === 'top' ? 0 : move ? row : undefined;
				move = '';
				return to;
			},
			buttons: [['Up', 'ArrowUp'], ['Down', 'ArrowDown'], ['Enter', 'Enter'], ['Map', 'm'], ['Bag', 'i'], ['Hero', 'c'], ['Journal', 'j'], ['Save', 's'], ['Who', 'w'], ['Back', 'Escape']],
		});
	} finally {
		clearTimeout(timer);
		clearTimeout(lit);
		release();
	}
	ctx.out('You close the book. The dragon is still up there.');
}
