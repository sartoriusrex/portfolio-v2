// The programs in the terminal's Roll rooms: a text version of what each page
// does. Nothing moves by itself. The games stay on the normal website;
// their ./play offers to take you there.
//
// A program is async (ctx) => void. ctx:
//   out(...lines)             print (a string, a Line, or a Doc)
//   ask(prompt, opts)         a line of input
//   screen({ draw, key, buttons, label })   full screen: draw() returns lines,
//                             ctrl: ['s'] also sends Ctrl+S, as "^s";
//                             key(k) reacts to a key, and returns true to quit
//   redraw(news)              draw the full screen again (news: read out loud)
//   press(k)                  a key for the full screen, as if somebody had pressed it
//   leave(path)               close the terminal and go to a page
// Ctrl+C stops any of them.

import { noteSecret } from '../../lib/achievements.js';
import { breatheIn } from '../../lib/gas.js';
import { randomCatFact } from '../../lib/cat-facts.js';
import { CHEERS, Door, JOKES, pickOne, QUESTIONS, react, REPLY_WIN, RIDDLES, RIMSHOTS, solves } from '../../lib/dos-content.ts';
import { FACTS, factFor } from '../../lib/poop-facts.js';
import { FINAL, JOKES as PRANKS, VIRUS } from '../../lib/prank-lines.js';
import {
	encodeWav, INSTRUMENTS, KEY_MIDI, loadRecording, masterChain, MAX_SOUNDS, noteName, playNote, renderRecording, ROWS, saveRecording,
} from '../roll/alphabet-kazoo-orchestra.js';
import { chirp, dunDunDunn, hiss } from '../roll/eggs/sfx.js';
import { audio, noise, playFile, tone } from '../secrets/fx.js';
import { loading } from '../loading.js';
import { artOf, C, line, page, pixelsOf, runs, seg } from './text.js';

const url = (slug) => `/${slug}.html`;
const art = (rows, c) => ({ art: true, lines: rows.map((r) => line(r, c)) });

/** @param {Blob} blob @param {string} name */
function download(blob, name) {
	const a = document.createElement('a');
	a.href = URL.createObjectURL(blob);
	a.download = name;
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

/** "word word word" broken at a width. */
function wrap(text, width) {
	const out = [''];
	for (const w of text.split(/\s+/)) {
		if ((out[out.length - 1] + ' ' + w).trim().length > width) out.push('');
		out[out.length - 1] = (out[out.length - 1] + ' ' + w).trim();
	}
	return out;
}

const shuffled = (list) =>
	list
		.map((v) => [Math.random(), v])
		.sort((a, b) => a[0] - b[0])
		.map(([, v]) => v);

// ---------------------------------------------------------------- the games

/** @param {{ slug: string, title: string }} roll */
export const gameNote = ({ slug, title }) => async (ctx) => {
	ctx.out(line(`${title} needs more than letters: it only runs on the normal website.`, C.head));
	const a = await ctx.ask('Leave the terminal and play it there? [y/N] ');
	if (/^y/i.test(a.trim())) ctx.leave(url(slug));
	else ctx.out('Staying in. Probably wise.');
};

// ---------------------------------------------------------------- home

export async function catFact(ctx) {
	ctx.out(art([' /\\_/\\', '( o.o )', ' > ^ <'], C.orange), line('Thank you for subscribing to Cat Facts!', C.head), randomCatFact());
}

export const D20 = art([
	'            _-_',
	"         _-'/ \\'-_",
	"      _-'  /   \\  '-_",
	"    -'----/-----\\----'-",
	'    |\\   /       \\   /|',
	'    | \\ /   2 0   \\ / |',
	'    |  X-----------X  |',
	'    | / \\         / \\ |',
	'    |/   \\       /   \\|',
	"    '-_   \\     /   _-'",
	"       '-_ \\   / _-'",
	"          '-\\_/-'",
	'',
	'         INSERT  COIN',
	'         (./cat-fact)',
], C.link);

// ---------------------------------------------------------------- contact

export async function email(ctx) {
	ctx.out(line('To: dmai.developer@gmail.com', C.dim));
	const subject = await ctx.ask('Subject: ');
	ctx.out(line('Type your message. An empty line finishes it.', C.dim));
	const body = [];
	for (;;) {
		const l = await ctx.ask('> ');
		if (!l.trim()) break;
		body.push(l);
	}
	const href = `mailto:dmai.developer@gmail.com?subject=${encodeURIComponent(subject || 'Hello from the terminal')}&body=${encodeURIComponent(body.join('\n'))}`;
	ctx.out([seg('Nothing is sent yet. '), seg('Open it in your email app', C.link, { href })]);
}

export async function question(ctx) {
	const form = (await page('/contact.html')).querySelector('.section--contact form');
	const choices = [...(form?.querySelectorAll('.input-group') ?? [])].map((g) => ({
		value: g.querySelector('input')?.value ?? '',
		label: g.querySelector('label')?.textContent?.trim() ?? '',
	}));
	for (const p of form?.querySelectorAll('legend p') ?? []) ctx.out(line(p.textContent?.trim(), C.head));
	choices.forEach((c, i) => ctx.out(`  ${i + 1}  ${c.label}`));
	const n = Number(await ctx.ask(`That's my final answer (1-${choices.length}): `));
	const picked = choices[n - 1];
	if (!picked) return ctx.out('That was not one of the options. The Centaurs win.');
	ctx.out(
		art(['   ,_,', '  (o,o)', '__(   )__', '\\ /\\/\\/ /', ' \\_____/'], C.head),
		'An egg hatches. There is an address in it:',
		[seg('dmai.developer@gmail.com', C.link, { href: `mailto:dmai.developer@gmail.com?subject=i-chose-${picked.value}` })],
	);
}

// ---------------------------------------------------------------- 1 the almanac

export async function calendar(ctx) {
	const day = new Date();
	day.setHours(12, 0, 0, 0);
	const W = 44;
	const row = (t, c) => [seg('| ', C.dim), seg(t.padEnd(W), c), seg(' |', C.dim)];
	await ctx.screen({
		label: 'Poop-a-Day calendar',
		buttons: [
			['Tear off', 'Enter'],
			['Quit', 'q'],
		],
		draw: () => {
			const i = factFor(day);
			const [, head, rest] = /<b>(.*?)<\/b>(.*)/.exec(FACTS[i]) ?? ['', '', FACTS[i]];
			const bar = line(`+${'-'.repeat(W + 2)}+`, C.dim);
			const body = wrap(head + rest, W);
			return [
				line(' o   o   o   o   o   o   o   o   o   o   o   o', C.dim),
				bar,
				row('POOP-A-DAY', C.orange),
				row(day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }), C.head),
				row(`Poop fact #${i + 1} of ${FACTS.length}`, C.dim),
				row(''),
				...body.map((t) => row(t, C.white)),
				...Array.from({ length: Math.max(0, 7 - body.length) }, () => row('')),
				bar,
				line(),
				line('Enter tears off a page. q puts the calendar back.', C.dim),
			];
		},
		key: (k) => {
			if (k === 'q' || k === 'Escape') return true;
			if (k === 'Enter' || k === ' ' || k === 'ArrowRight') {
				noise({ dur: 0.25, vol: 0.2, type: 'highpass', freq: 1800 });
				day.setDate(day.getDate() + 1);
			}
		},
	});
}

export async function swat(ctx) {
	noteSecret('almanac-fly');
	playFile('/sounds/fart.mp3');
	ctx.out(art(['   }o{      *SWAT*', '', '   . x .    (a former fly)'], C.exec), 'Pffffrt! The pile wobbles. The fly is not impressed.');
}

// ---------------------------------------------------------------- 2 Pixel Smudge

const PAINTS = ['#fefefe', '#fe53bb', '#f5d300', '#39ff14', '#08f7fe', '#7a9cff', '#ff9500', '#ff4040'];
const SMUDGES = ['#', '@', '*', '+', 'o', '~', '/', '.'];
const PAPER = { w: 56, h: 18 };
/** @type {(null | [string, string])[][]} */
let canvas = [];
const blank = () => (canvas = Array.from({ length: PAPER.h }, () => new Array(PAPER.w).fill(null)));
blank();

export const masterpiece = () => ({ art: true, lines: canvas.map((r) => runs(r.map((c) => (c ? seg(c[0], c[1]) : seg(' '))))) });

/** Downloads the drawing as plain text. @returns {string} the file's name */
function savePainting() {
	const name = 'pixel-smudge.txt';
	const text = canvas.map((r) => r.map((c) => c?.[0] ?? ' ').join('').trimEnd()).join('\n');
	download(new Blob([`${text}\n`], { type: 'text/plain' }), name);
	return name;
}

export async function paint(ctx) {
	let note = '';
	let x = PAPER.w >> 1;
	let y = PAPER.h >> 1;
	let color = 1;
	let brush = 0;
	let down = false;
	const dab = () => (canvas[y][x] = [SMUDGES[brush], PAINTS[color]]);
	await ctx.screen({
		label: 'Pixel Smudge, text edition',
		buttons: [
			['←', 'ArrowLeft'],
			['↑', 'ArrowUp'],
			['↓', 'ArrowDown'],
			['→', 'ArrowRight'],
			['Dab', ' '],
			['Pen', 'd'],
			['Erase', 'x'],
			['Brush', 'b'],
			['Color', 'c'],
			['New', 'n'],
			['Save', 's'],
			['Quit', 'q'],
		],
		draw: () => [
			[seg('Pixel Smudge '), seg('(text edition)', C.dim)],
			line(`+${'-'.repeat(PAPER.w)}+`, C.dim),
			...canvas.map((r, j) => [
				seg('|', C.dim),
				...r.map((c, i) => {
					const here = i === x && j === y;
					return seg(c ? c[0] : ' ', here ? '#000' : c?.[1], { key: `at:${i},${j}`, ...(here ? { bg: PAINTS[color] } : {}) });
				}),
				seg('|', C.dim),
			]),
			line(`+${'-'.repeat(PAPER.w)}+`, C.dim),
			[seg('Color: '), ...PAINTS.map((c, i) => seg(i === color ? `[${i + 1}]` : ` ${i + 1} `, c, { key: String(i + 1) })), seg(`  Brush: ${SMUDGES[brush]}  Pen: ${down ? 'down' : 'up'}`)],
			line('Arrows move, Space dabs, d pen down/up, x erases,', C.dim),
			line('1-8 color, b brush, n new, s save, q quits.', C.dim),
			line(note || ' ', C.head),
		],
		key: (k) => {
			note = '';
			const spot = /^at:(\d+),(\d+)$/.exec(k);
			if (spot) {
				[x, y] = [Number(spot[1]), Number(spot[2])];
				dab();
			} else if (k === 'q' || k === 'Escape') return true;
			else if (k === ' ' || k === 'Enter') dab();
			else if (k === 'd') {
				down = !down;
				if (down) dab();
			} else if (k === 'x' || k === 'Backspace') canvas[y][x] = null;
			else if (k === 'c') color = (color + 1) % PAINTS.length;
			else if (k === 'b') brush = (brush + 1) % SMUDGES.length;
			else if (k === 'n') blank();
			else if (k === 's') note = `Saved ${savePainting()} to your downloads.`;
			else if (/^[1-8]$/.test(k)) color = Number(k) - 1;
			else if (k.startsWith('Arrow')) {
				if (k === 'ArrowLeft') x = Math.max(0, x - 1);
				if (k === 'ArrowRight') x = Math.min(PAPER.w - 1, x + 1);
				if (k === 'ArrowUp') y = Math.max(0, y - 1);
				if (k === 'ArrowDown') y = Math.min(PAPER.h - 1, y + 1);
				if (down) dab();
			}
		},
	});
	ctx.out('Your drawing hangs in masterpiece.txt until you leave the page.');
}

// ---------------------------------------------------------------- 3 the duel

const DUEL = {
	s1: '#8888a8', s2: '#08f7fe', s3: '#fff700', s4: '#fe53bb', moon: '#f5d300', crater: '#ffaa01', snow: '#e8e8ff', mtn2: '#8a5af0', 'mtn2-in': '#8a5af0', mtn1: '#7a8cff',
	'mtn1-in': '#7a8cff', castle: '#acacac', window: '#ffaa01', flag: '#fe53bb', grass: '#12b296', dirt: '#0c7a66', rock: '#8a7fa8', hat: '#de38c8', 'hat-band': '#ff3cf0',
	'hat-star': '#fff700', 'hat-dot': '#08f7fe', face: '#fefefe', eye: '#08f7fe', stache: '#e6e6f0', beard: '#e6e6f0', robe: '#09fbd3', 'robe-star': '#00ffff', trim: '#00ffff',
	belt: '#ffaa01', buckle: '#fff700', hand: '#fefefe', staff: '#ffaa01', orb: '#ffffff', 'orb-ray': '#00ffff', 'fb-core': '#fff700', 'fb-mid': '#ff9500', 'fb-out': '#fe53bb',
	'fb-spark': '#ffaa01', trail1: '#ff9500', trail2: '#fe53bb', trail3: '#de38c8', dragon: '#39ff14', 'dragon-eye': '#fe53bb', horn: '#09fbd3', teeth: '#fefefe', belly: '#f5d300',
	claw: '#12b296', spine: '#fe53bb', wing: '#7a8cff', 'wing-in': '#8a5af0', 'wing-edge': '#a78bff', 'wing-bone': '#09fbd3',
};
export const duelArt = async () => artOf((await page(url('thunder-staff-wyrm-duel'))).querySelector('.scene'), DUEL);

export async function flag(ctx) {
	noteSecret('wizard-flag', { zeusAfter: 3000 });
	playFile('/sounds/goat.mp3');
	ctx.out(
		'You climb the tallest tower and tug the flag. The sky turns red.',
		art(['        /|      |\\', '       / |      | \\', '       \\ \\______/ /', '        \\  @  @  /', '   __    |      |    __', "  '--.___|  ..  |___.--'", '          \\ \\/ /', "           '--'", '            )(', '  BAAAAAAAAAAAAAAAH!!'], '#ff7a3c'),
		'The goat goes back up. He has seen your username.',
	);
}

// ---------------------------------------------------------------- 6 cat saver

const CATS = ['#fe53bb', '#f5d300', '#39ff14', '#08f7fe', '#a86bff', '#ff9500'];
const poked = new Set();
export const cats = () => {
	const rows = [' /\\_/\\ ', '( o.o )', ' > ^ < '];
	const at = [0, 14, 5, 22, 9, 30];
	return {
		art: true,
		lines: CATS.flatMap((c, i) => rows.map((r, j) => [seg(' '.repeat(at[i])), seg(poked.has(i) ? r.replace(/o/g, 'x') : r, c), seg(j === 1 ? `  ${i + 1}` : '', C.dim)])),
	};
};
export async function pokeCats(ctx) {
	ctx.out(cats());
	while (poked.size < CATS.length) {
		const a = (await ctx.ask('Poke which cat? (1-6, or q) ')).trim();
		if (!a || /^q/i.test(a)) return;
		const n = Number(a) - 1;
		if (!CATS[n]) ctx.out('No such cat.');
		else if (poked.has(n)) ctx.out('That one is already dizzy. It glares at you with crossed eyes.');
		else {
			poked.add(n);
			playFile('/sounds/meow.mp3');
			ctx.out(line(`Mrrow! Cat ${n + 1} spins around, shrinks a little and bumps into the others.`, CATS[n]));
		}
	}
	poked.clear();
	noteSecret('cat-saver-kaboom');
	noise({ dur: 1, vol: 0.4, freq: 600, to: 60 });
	ctx.out('All six cats catch fire.', art(['   \\  |  *  |  /', ' *  \\ | \\ | /  *', '--- K A B O O M ---', ' *  / | / | \\  *', '   /  |  *  |  \\'], C.orange), 'It rains confetti. The cats are fine. Cats always are.');
}

// ---------------------------------------------------------------- 7 C:\>

export async function dos(ctx) {
	ctx.out(line('DennisDOS 20.0, in a window, in a terminal, on a website.', C.head));
	for (;;) {
		ctx.out(line(), '  1  Answer a riddle', '  2  Answer a question', '  3  Hear a joke', '  4  Pass through the green glass door', '  5  Go on an adventure (several hours, with dice)', '  6  Exit to Linux');
		const n = (await ctx.ask('C:\\>')).trim().toLowerCase();
		if (n === '1') {
			const r = pickOne(RIDDLES);
			ctx.out(line(`RIDDLE: ${r.q}`, C.white));
			let solved = false;
			for (let tries = 2; tries >= 0 && !solved; tries--) {
				solved = solves(r, await ctx.ask('C:\\>'));
				if (solved) ctx.out(line(`${pickOne(CHEERS)} ${r.answer}`, C.exec));
				else ctx.out(tries ? `Nope. ${tries === 1 ? 'Last try' : '2 tries left'}.` : `The answer: ${r.answer} You'll get the next one.`);
			}
		} else if (n === '2') {
			const q = pickOne(QUESTIONS);
			ctx.out(line(`QUESTION: ${q.q}`, C.white));
			const a = (await ctx.ask('C:\\>')).trim();
			ctx.out(a ? line(react(q, a), C.head) : 'The strong, silent type.');
		} else if (n === '3') {
			const j = pickOne(JOKES);
			ctx.out(line(j.setup, C.white));
			await ctx.ask('(Press Enter.) ');
			ctx.out(line(j.punch, C.exec), line(pickOne(RIMSHOTS), C.dim));
		} else if (n === '4') {
			const door = new Door();
			ctx.out(line('A green glass door. It hums. Talk to it. (MENU steps back.)', C.exec));
			for (;;) {
				const t = (await ctx.ask('C:\\>')).trim();
				if (t.toLowerCase() === 'menu') break;
				if (!t) continue;
				const r = door.reply(t);
				ctx.out(line(r, C.head));
				if (r === REPLY_WIN) {
					noteSecret('terminal-door');
					break;
				}
			}
		} else if (n === '5') await quest(ctx);
		else if (/^(6|exit|quit|q)$/.test(n)) return;
		else if (n) ctx.out(line('Bad command or option. Choose 1-6.', C.err));
	}
}

/** The adventure (issue #48), in letters. Loaded when somebody starts it. */
export async function quest(ctx) {
	const { adventure } = await loading(import('../adventure/text.js'), () => {
		ctx.out(line('Loading...', C.dim));
		return () => {};
	});
	await adventure(ctx);
}

// ---------------------------------------------------------------- 8 Strider

const ranger = async () => (await page(url('strider-pixel-ranger'))).querySelector('svg.pixels');
export const striderArt = async () => pixelsOf(await ranger());

export async function moon(ctx) {
	noteSecret('strider-moon');
	noise({ dur: 1.6, vol: 0.4, freq: 300, to: 60 });
	tone({ freq: 90, to: 40, type: 'sawtooth', dur: 1.4, vol: 0.3 });
	const fire = ['#8f0f07', '#c71f07', '#df4f07', '#ef971f', '#f7bf27'];
	const sky = (c, cls) => (cls === 'sky' ? pickOne(fire) : cls === 'moon' ? '#b00000' : c);
	ctx.out(pixelsOf(await ranger(), sky), 'You touched the moon. The sky is on fire, and a Nazgûl roars past on something with black wings.', 'It said not to.');
}

// ---------------------------------------------------------------- 9 Donut

export const donutArt = async () => artOf((await page(url('outraged-velvet-pasha'))).querySelector('.donut pre'));
export const tvArt = async () => ({
	art: true,
	lines: [...pixelsOf((await page(url('outraged-velvet-pasha'))).querySelector('.outrage-tv svg')).lines, line(), line('Tune in to watch the latest Death Watch Extreme Dungeon Mayhem.', C.head), line('Special guests incoming!', C.head)],
});
let pokes = 0;
export async function pokeDonut(ctx) {
	noteSecret('cat-face');
	pokes += 1;
	playFile('/sounds/meow.mp3');
	hiss();
	if (pokes % 3) return ctx.out([seg('Donut: ', C.pink), seg(pickOne(['This is an outrage!', 'I AM NOT YELLING', 'You know how I feel about tattoos!']), C.white, { b: true })]);
	chirp();
	ctx.out(
		art(['          __------__', '        /~          ~\\_______', '       |   (|)              ~~\\', '        \\                 o   |', '    ~~~~~\\_____/\\/\\/\\/\\/\\/\\/\\/', '    ~~~~~~~~\\  \\/\\/\\/\\/\\/\\/|', "     ~~~~~~~ '--------------'"], '#2f7bff'),
		line('MONGO IS APPALLED!', C.pink, { b: true }),
	);
}

// ---------------------------------------------------------------- 11 the footage

export async function footage(ctx) {
	ctx.out(line('*** CLASSIFIED ***  leaked_footage_FINAL_v2(1).mpg  3:32', C.err));
	await ctx.ask("They didn't want you to see this. Press Enter to play. ");
	ctx.out(
		art(['     .-~~~-.', '    ( ~~~~~ )', '    | -   - |', '     \\  o  /      ___', '   ___|   |___   /|', '  /  \\ \\_/ /  \\_/ O', ' /  |\\ \\|/ /|', '/   | \\_|_/ |', '    |   |   |', '    |__/ \\__|', '     /   \\'], C.orange),
		line('You got rickrolled. In plain text.', C.head),
		[seg('The full experience: '), seg('watch it on YouTube', C.link, { href: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' })],
	);
}
export async function rec(ctx) {
	noteSecret('trumpet-rec');
	dunDunDunn();
	ctx.out(line('Wait, who is recording?', C.dim), line('DUN', C.err), line('  DUN', C.err), line('    DUNNNNN', C.err, { b: true }));
}

// ---------------------------------------------------------------- 12 the old web

export async function links() {
	const doc = await page(url('dial-up-time-capsule'));
	/** @type {import('./text.js').Line[]} */
	const out = [line("~*~ Dennis's Kool Links ~*~", C.pink, { b: true }), line(doc.querySelector('caption')?.textContent?.trim(), C.dim), line()];
	doc.querySelectorAll('.links tbody tr').forEach((tr) => {
		const a = tr.querySelector('a');
		const up = Boolean(tr.querySelector('.badge--up'));
		const name = (tr.querySelector('th')?.firstElementChild?.firstChild?.textContent ?? '').trim();
		const memory = (tr.querySelector('.links__memory')?.firstChild?.textContent ?? '').trim();
		out.push([
			seg(up ? '[online] ' : '[gone]   ', up ? C.exec : C.err),
			seg(name, C.link, a ? { href: a.getAttribute('href') ?? '' } : {}),
			seg(` (${tr.querySelector('.links__year')?.textContent})  `, C.dim),
			seg(memory),
		]);
	});
	return { lines: out };
}
let calls = 0;
export async function counter(ctx) {
	calls += 1;
	noteSecret('dialup-counter');
	const lucky = calls % 3 === 0;
	const n = lucky ? '666666' : String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
	tone({ freq: 1200, to: 2100, dur: 0.4, vol: 0.06 });
	noise({ at: 0.4, dur: 0.8, vol: 0.12, type: 'bandpass', freq: 1800, to: 900, q: 4 });
	ctx.out(line('Connecting at 56k... kshhhhhhh bing bong', C.dim), [seg('You are visitor number '), ...[...n].map((d) => seg(`[${d}]`, C.exec))]);
	if (lucky) {
		noteSecret('dialup-666');
		playFile('/sounds/goat.mp3');
		ctx.out(line('Somewhere below the floor, a goat looks up.', C.err));
	}
}

export async function bomb(ctx) {
	noteSecret('dialup-bomb');
	for (let i = 0; i < 4; i++) tone({ freq: i % 2 ? 2100 : 1700, at: i * 0.25, dur: 0.03, vol: 0.05 });
	noise({ at: 1, dur: 1.2, vol: 0.2, freq: 300, to: 900 });
	ctx.out(
		line('tick, tock, tick, tock...', C.err),
		art(
			['                 ______________________', '                |/_/_/_/_[|]_/_/_/_[]_|)', '                |_____________________|)', '                  (o)             (o)', '', '==================.                       .==================', '   ||        ||   /                        \\   ||        ||'],
			C.dim,
		),
		line('A gray city bus races by at 52 mph, jumps the gap in the highway, and is gone.', C.head),
	);
}

// ---------------------------------------------------------------- 13 the orchestra

export async function piano(ctx) {
	const names = Object.keys(INSTRUMENTS);
	let which = 0;
	let lit = '';
	let sharp = false;
	const played = [];
	/** @type {AudioNode | null} */
	let out = null;

	// The recorder. Same tape as on the normal page.
	let tape = loadRecording();
	let recording = false;
	let began = 0;
	/** @type {null | { gain: AudioNode, timer: number }} */
	let playing = null;
	let news = tape.length ? `Your last recording (${tape.length} sounds) is still here.` : '';

	const stopPlaying = () => {
		if (!playing) return;
		clearTimeout(playing.timer);
		// Its notes are already scheduled: unplug them.
		playing.gain.disconnect();
		playing = null;
	};
	const stopRecording = () => {
		recording = false;
		news = tape.length ? `Recorded ${tape.length} sounds.` : 'Nothing recorded.';
	};
	const record = () => {
		stopPlaying();
		if (recording) return stopRecording();
		recording = true;
		tape = [];
		saveRecording(tape);
		news = `Recording. Play up to ${MAX_SOUNDS} sounds.`;
	};
	const play = () => {
		if (playing) {
			stopPlaying();
			news = 'Stopped.';
			return;
		}
		if (recording) stopRecording();
		if (!tape.length) return void (news = 'Nothing to play yet. Ctrl+R records.');
		const a = audio();
		if (!a) return void (news = 'No sound in this browser, sorry.');
		const gain = masterChain(a);
		for (const r of tape) playNote(a, gain, a.currentTime + 0.05 + r.t / 1000, r);
		const timer = window.setTimeout(() => {
			stopPlaying();
			news = 'That was it. (Applause.)';
			ctx.redraw(news);
		}, tape[tape.length - 1].t + 2300);
		playing = { gain, timer };
		news = 'Playing your masterpiece.';
	};
	const save = async () => {
		if (recording) stopRecording();
		if (!tape.length) return void (news = 'Nothing to save yet. Ctrl+R records.');
		news = 'Rendering the WAV...';
		try {
			download(encodeWav(await renderRecording(tape)), 'kazoo-orchestra.wav');
			news = 'Saved kazoo-orchestra.wav to your downloads.';
		} catch (e) {
			console.error(e);
			news = 'Sorry, saving failed in this browser.';
		}
		ctx.redraw(news);
	};
	const erase = () => {
		stopPlaying();
		recording = false;
		tape = [];
		saveRecording(tape);
		news = 'Recording erased.';
	};
	const commands = { '^r': record, '^p': play, '^s': save, '^x': erase };

	try {
		await ctx.screen({
			label: 'Alphabet orchestra',
			ctrl: ['r', 'p', 's', 'x'],
			buttons: [
				['Record', '^r'],
				['Play', '^p'],
				['Save', '^s'],
				['Erase', '^x'],
				['Instrument', 'Tab'],
				['Sharp', '#'],
				['Quit', 'Escape'],
			],
			draw: () => [
				[seg('Alphabet orchestra', C.pink), seg(`   instrument: ${names[which]}${sharp ? '   sharp' : ''}`)],
				line(),
				...ROWS.flatMap((r) => {
					const pad = seg(' '.repeat(Math.round(r.offset * 5)));
					return [
						[pad, ...[...r.keys].map((k) => seg(`[ ${k} ]`, k === lit ? '#000' : C.link, { key: k, ...(k === lit ? { bg: C.head } : {}) }))],
						[pad, ...[...r.keys].map((k) => seg(` ${noteName(KEY_MIDI[k]).padEnd(4)}`, C.dim, { key: k }))],
					];
				}),
				line(),
				line(played.join(' ') || '(nothing yet)', C.head),
				line(),
				[recording ? seg('(*) REC  ', C.err, { b: true }) : playing ? seg(' >  PLAY ', C.exec, { b: true }) : seg('[ ] TAPE ', C.dim), seg(`${tape.length} / ${MAX_SOUNDS}`)],
				line(news || ' ', C.white),
				line(),
				line('Letters and digits play, Shift plays sharps,', C.dim),
				line('Tab changes the instrument, Esc quits.', C.dim),
				line('Ctrl+R record / stop   Ctrl+P play / stop', C.dim),
				line('Ctrl+S save as WAV     Ctrl+X erase', C.dim),
			],
			key: (k, e) => {
				if (k === 'Escape') return true;
				if (Object.hasOwn(commands, k)) {
					commands[k]();
					ctx.redraw(news);
				} else if (k === 'Tab') which = (which + 1) % names.length;
				else if (k === '#' && !e) sharp = !sharp;
				else {
					const key = /^(?:Key|Digit)(.)$/.exec(e?.code ?? '')?.[1] ?? k.toUpperCase();
					if (!KEY_MIDI[key] || e?.repeat) return;
					const note = { k: key, s: sharp || e?.shiftKey ? 1 : 0, i: names[which] };
					const a = audio();
					if (a) {
						out ??= masterChain(a);
						playNote(a, out, a.currentTime + 0.005, note);
					}
					lit = key;
					played.push(noteName(KEY_MIDI[key] + note.s));
					if (played.length > 16) played.shift();
					if (!recording) return;
					const now = performance.now();
					if (!tape.length) began = now;
					tape.push({ ...note, t: Math.round(now - began) });
					saveRecording(tape);
					if (tape.length >= MAX_SOUNDS) {
						recording = false;
						news = `The tape is full: ${MAX_SOUNDS} sounds.`;
					}
				}
			},
		});
	} finally {
		stopPlaying();
	}
	if (tape.length) ctx.out('Your recording is on the tape, here and on the normal page.');
}

// ---------------------------------------------------------------- 14 liquid neon

export async function lava(ctx) {
	const W = 72;
	const H = 24;
	const inks = [
		['#33135c', '#652ec7', '#de38c8', '#fe53bb', '#ff9500', '#f5d300'],
		['#0c2a4a', '#1261a6', '#08a7fe', '#08f7fe', '#9ffcff', '#ffffff'],
		['#0b3d1e', '#12804a', '#12b296', '#39ff14', '#b6ff6b', '#fff700'],
	];
	let ink = 0;
	let t = Math.random() * 100;
	await ctx.screen({
		label: 'Liquid neon, held still',
		buttons: [
			['Stir', ' '],
			['Color', 'c'],
			['Quit', 'q'],
		],
		draw: () => [
			...Array.from({ length: H }, (_, y) =>
				runs(
					Array.from({ length: W }, (_, x) => {
						const v =
							Math.sin(x / 9 + t) + Math.sin(y / 4 - t * 0.7) + Math.sin((x + y * 2) / 13 + t * 0.5) + Math.sin(Math.hypot(x - W / 2, (y - H / 2) * 2) / 7 - t);
						const n = Math.min(5, Math.max(0, Math.floor(((v + 4) / 8) * 6)));
						return seg('.~=+#@'[n], inks[ink][n], { key: ' ' });
					}),
				),
			),
			line('Space (or a tap) stirs it once. c changes the colors,', C.dim),
			line('q quits. It only moves when you do.', C.dim),
		],
		key: (k) => {
			if (k === 'q' || k === 'Escape') return true;
			if (k === 'c') ink = (ink + 1) % inks.length;
			else t += 0.35;
		},
	});
}

// ---------------------------------------------------------------- 17 the Nyquist

const HALVES = [
	[
		['Esc', '1', '2', '3', '4', '5'],
		['Tab', 'Q', 'W', 'E', 'R', 'T'],
		['Ctl', 'A', 'S', 'D', 'F', 'G'],
		['Sft', 'Z', 'X', 'C', 'V', 'B'],
		['Fn', 'Ctl', 'Alt', 'Cmd', 'Low', 'Spc'],
	],
	[
		['6', '7', '8', '9', '0', 'Bsp'],
		['Y', 'U', 'I', 'O', 'P', 'Del'],
		['H', 'J', 'K', 'L', ';', "'"],
		['N', 'M', ',', '.', '/', 'Ent'],
		['Spc', 'Rse', '←', '↓', '↑', '→'],
	],
];
const CAPS = { ' ': 'Spc', Enter: 'Ent', Tab: 'Tab', Backspace: 'Bsp', Delete: 'Del', Shift: 'Sft', Control: 'Ctl', Alt: 'Alt', Meta: 'Cmd', ArrowLeft: '←', ArrowDown: '↓', ArrowUp: '↑', ArrowRight: '→' };

export const nyquistArt = (lit = '') => {
	const half = (row) => row.map((k) => seg(`[${k.padStart(2).padEnd(3)}]`, k === lit ? '#000' : k.length > 1 ? '#a86bff' : C.link, { key: k, ...(k === lit ? { bg: C.head } : {}) }));
	return {
		art: true,
		lines: [
			line(`.${'-'.repeat(30)}.~~~~~~.${'-'.repeat(30)}.`, C.pink),
			...HALVES[0].map((row, i) => [seg('|', C.dim), ...half(row), seg('|      |', C.dim), ...half(HALVES[1][i]), seg('|', C.dim)]),
			line(`'${'-'.repeat(30)}'      '${'-'.repeat(30)}'`, C.dim),
		],
	};
};

export async function clack(ctx) {
	let lit = '';
	let typed = '';
	let says = '';
	let news = '';
	await ctx.screen({
		label: 'Keebio Nyquist',
		buttons: [['Quit', 'Escape']],
		draw: () => [
			line('Keebio Nyquist, a split ortholinear keyboard.', C.pink),
			line(),
			...nyquistArt(lit).lines,
			line(),
			line(says || typed || ' ', says ? C.head : C.white),
			line(news || ' ', C.err),
			line('Type, or tap a key, to light it up. It knows one name. Esc quits.', C.dim),
		],
		key: (k) => {
			if (k === 'Escape' || k === 'Esc') return true;
			lit = CAPS[k] ?? (k.length === 1 ? k.toUpperCase() : k);
			says = news = '';
			noise({ dur: 0.04, vol: 0.15, type: 'highpass', freq: 1500 });
			if (lit.length === 1) typed = (typed + lit.toLowerCase()).slice(-30);
			if (typed.endsWith('dennis')) {
				typed = '';
				const [name, text] = pickOne([
					['goose', 'HONK!'],
					['goat', 'Baaaaah!'],
					['meow', 'Meow!'],
					['fart', 'Pffffrt. Excuse me.'],
				]);
				playFile(`/sounds/${name}.mp3`);
				says = text;
				noteSecret('clackers-name');
			}
			if (/(vx|xv)$/.test(typed)) {
				typed = '';
				const { cry, then } = breatheIn();
				noise({ dur: 0.3, vol: 0.3, type: 'highpass', freq: 3600 });
				says = `A green glass ball rolls in and breaks. Gas! ${cry}`;
				news = then;
				noteSecret('clackers-vx');
			}
		},
	});
}

// ---------------------------------------------------------------- 20 the system alert

export async function alert(ctx) {
	const W = 44;
	const box = (title, text) => ({
		art: true,
		lines: [
			line(`+${'-'.repeat(W + 2)}+`, C.dim),
			[seg('| ', C.dim), seg(title.padEnd(W - 2) + ' X', '#000', { bg: C.pink }), seg(' |', C.dim)],
			[seg(`|${' '.repeat(W + 2)}|`, C.dim)],
			...wrap(text, W).map((t) => [seg('| ', C.dim), seg(t.padEnd(W), C.white), seg(' |', C.dim)]),
			line(`+${'-'.repeat(W + 2)}+`, C.dim),
		],
	});
	let bag = shuffled(PRANKS);
	for (let i = 0; i < VIRUS.length; i++) {
		ctx.out(box(`Linux Security Alert (${i + 1}/${VIRUS.length})`, VIRUS[i]));
		await ctx.ask('[ OK ] ');
		if (!bag.length) bag = shuffled(PRANKS);
		ctx.out(line(bag.pop(), C.head));
	}
	ctx.out(box('Message', FINAL));
	await ctx.ask('[ OK ] ');
	ctx.clear();
	const ps = (await page(url('enormous-butter-seal'))).querySelector('.after__ps')?.textContent ?? '';
	ctx.out("Phew. Everything's fine.", line(), line(ps.replace(/\s+/g, ' ').trim(), C.dim));
}
