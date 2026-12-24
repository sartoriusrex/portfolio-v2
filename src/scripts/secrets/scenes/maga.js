// maga: some things Jesus (and Paul) said, dark on white, with a golden light
// from above. On purpose, nothing ends it early: no Esc, no click. It ends by
// itself, a few seconds after the last line reaches the middle of the screen.
import { claimCheat, loop, motionOff, tone } from '../fx.js';
import { clamp, ease, span } from './stage.js';

const QUOTES = [
	['Give back to Caesar what is Caesar’s, and to God what is God’s', 'Matthew 22:21'],
	['I was a stranger and you invited me in', 'Matthew 25:35'],
	['A new command I give you: Love one another. As I have loved you, so you must love one another', 'John 13:34'],
	['You give a tenth of your spices … but you have neglected the more important matters of the law—justice, mercy and faithfulness', 'Matthew 23:23'],
	['love your enemies and pray for those who persecute you', 'Matthew 5:44'],
	['Do not be overcome by evil, but overcome evil with good', 'Romans 12:21'],
];
const SPEED = 53; // px a second: slow enough to read
const HOLD = 4;
const FADE = 2;

const CSS = `
.verses.verses { position: fixed; inset: 0; z-index: 2147483647; overflow: hidden; opacity: 0; background: #fffdf6; touch-action: none; outline: none; }
.verses.verses::before { content: ''; position: absolute; inset: 0; background:
	radial-gradient(ellipse 85% 75% at 50% -8%, rgba(255, 200, 60, 0.75), rgba(255, 224, 140, 0.35) 45%, transparent 75%); }
.verses.verses .verses__text { position: absolute; left: 0; right: 0; top: 0; box-sizing: border-box; width: min(44rem, 100%); margin: 0 auto; padding: 0 24px; }
.verses.verses blockquote { width: auto; margin: 0 0 22vh; padding: 0; border: 0; text-align: center; }
.verses.verses blockquote:last-child { margin-bottom: 0; }
.verses.verses p, .verses.verses cite { display: block; width: auto; max-width: none; margin: 0; padding: 0; border: 0; background: none; transform: none;
	color: #2b2115; text-align: center; text-shadow: none; letter-spacing: normal; font-family: Georgia, 'Times New Roman', serif; }
.verses.verses p { font-size: clamp(22px, 4.4vw, 36px); line-height: 1.4; }
.verses.verses cite { margin-top: 0.7em; color: #6d5630; font-size: clamp(15px, 2.4vw, 19px); font-style: italic; }
.verses--still.verses .verses__text { position: relative; display: flex; flex-direction: column; justify-content: center; min-height: 100%; padding-block: 16px; }
.verses--still.verses { overflow-y: auto; touch-action: pan-y; }
.verses--still.verses blockquote { margin-bottom: clamp(8px, 2.4vh, 26px); }
.verses--still.verses p { font-size: clamp(14px, min(3.6vw, 2.7vh), 24px); line-height: 1.3; }
.verses--still.verses cite { margin-top: 0.2em; font-size: clamp(12px, 1.8vh, 16px); }
`;

let styled = false;
export function maga() {
	const release = claimCheat({ quiet: true });
	if (!release) return false;
	if (!styled) {
		styled = true;
		document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
	}
	const still = motionOff();
	const layer = document.createElement('div');
	layer.className = `verses${still ? ' verses--still' : ''}`;
	layer.tabIndex = -1;
	layer.setAttribute('role', 'dialog');
	layer.setAttribute('aria-label', 'Some words to think about. They go away by themselves.');
	const text = document.createElement('div');
	text.className = 'verses__text';
	for (const [words, from] of QUOTES) {
		const q = document.createElement('blockquote');
		q.append(
			Object.assign(document.createElement('p'), { textContent: `“${words}”` }),
			Object.assign(document.createElement('cite'), { textContent: from }),
		);
		text.append(q);
	}
	layer.append(text);
	// Nothing behind it can be reached meanwhile.
	const behind = [...document.body.children].filter((el) => el instanceof HTMLElement && !el.inert);
	const back = document.activeElement;
	document.body.append(layer);
	for (const el of behind) el.inert = true;
	layer.focus({ preventScroll: true });
	// Keys go nowhere, except the browser's own shortcuts (and scrolling the still version).
	const onKey = (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey || /^F\d+$/.test(e.key)) return;
		e.stopImmediatePropagation();
		if (!still) e.preventDefault();
	};
	const noScroll = (e) => !still && e.preventDefault();
	addEventListener('keydown', onKey, true);
	layer.addEventListener('wheel', noScroll, { passive: false });

	const finish = () => {
		removeEventListener('keydown', onKey, true);
		for (const el of behind) el.inert = false;
		layer.remove();
		if (back instanceof HTMLElement) back.focus({ preventScroll: true });
		release();
	};
	// Slow chords that wander off and come home; each is rolled a little differently.
	const CHORDS = [
		[262, 330, 392, 523],
		[220, 262, 330, 494],
		[175, 262, 349, 440],
		[196, 294, 392, 587],
		[165, 247, 330, 392],
		[147, 220, 349, 523],
		[208, 311, 392, 523],
		[196, 262, 349, 440],
	];
	let played = 0;
	const chord = () => {
		const n = played++;
		const freqs = [...CHORDS[n % CHORDS.length]];
		if (n % 3 === 1) freqs.reverse();
		freqs.forEach((freq, i) => tone({ freq, type: i === 0 && n % 2 ? 'triangle' : 'sine', at: i * (0.14 + (n % 3) * 0.1), dur: 5.5, vol: 0.055 }));
		// Now and then a small bell on top.
		if (n % 2) tone({ freq: freqs[n % 4] * 2, type: 'sine', at: 1.9, dur: 3, vol: 0.03 });
	};
	chord();
	if (still) {
		layer.style.opacity = '1';
		setTimeout(finish, 30000);
		return true;
	}
	const last = /** @type {HTMLElement} */ (text.lastElementChild);
	let next = 5.5;
	let arrived = 0;
	loop((dt, t) => {
		// Measured live, so turning a phone doesn't break it.
		const from = innerHeight;
		const to = innerHeight / 2 - (last.offsetTop + last.offsetHeight / 2);
		const y = Math.max(to, from - Math.max(0, t - 1) * SPEED);
		if (y === to && !arrived) arrived = t;
		text.style.transform = `translateY(${y}px)`;
		const gone = arrived ? span(t, arrived + HOLD, arrived + HOLD + FADE) : 0;
		layer.style.opacity = String(clamp(ease(span(t, 0, 1.2)) * (1 - ease(gone))));
		if (t > next && !arrived) {
			next += 5.5;
			chord();
		}
		if (gone >= 1) {
			finish();
			return false;
		}
	});
	return true;
}
