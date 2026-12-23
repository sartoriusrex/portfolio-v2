// ichooseyou: one of six pocket-sized creatures (our own ASCII) fades
// in and makes its noise. The ones not met yet come first. After all six, the
// next one is the seventh: it floats, says nothing, and gives 15 minutes of
// invulnerability (src/lib/shield.js). Then the collection starts over.
// Remembered in localStorage "secrets.creatures" (a list of ids).

import { startShield } from '../../../lib/shield.js';
import { claimCheat, dismissOn, loop, motionOff, noise, toast, tone, Z } from '../fx.js';
import { ease, shout, span, speakUp } from './stage.js';

const KEY = 'secrets.creatures';
const r = String.raw;

const snore = () => {
	noise({ dur: 1.1, vol: 0.4, type: 'bandpass', freq: 130, to: 300, q: 5 });
	noise({ at: 1.25, dur: 0.9, vol: 0.14, type: 'bandpass', freq: 900, to: 450, q: 3 });
};
const roar = () => {
	tone({ freq: 120, to: 48, type: 'sawtooth', dur: 1.9, vol: 0.35 });
	tone({ freq: 83, to: 39, type: 'square', dur: 1.9, vol: 0.2 });
	noise({ dur: 1.9, vol: 0.6, freq: 1100, to: 260, q: 3 });
};
const thunder = () => {
	noise({ dur: 0.18, vol: 0.6, type: 'highpass', freq: 1600 });
	noise({ at: 0.12, dur: 2.2, vol: 0.7, freq: 420, to: 60 });
};
const bubbles = () => {
	for (let i = 0; i < 7; i++) {
		const freq = 380 + Math.random() * 500;
		tone({ freq, to: freq * 2.1, type: 'sine', at: i * 0.13 + Math.random() * 0.06, dur: 0.07, vol: 0.2 });
	}
};

// frames: swapped every `beat` s. move(t): how the whole picture moves, in em.
// extra(t): a second layer in its own color, with the same grid.
const CREATURES = [
	{
		id: 'loafbear',
		say: 'Loafbear, a loaf of bread with ears, sleeps and snores.',
		color: '#e8b46a',
		beat: 1.1,
		sounds: [[0.6, snore], [3, snore]],
		frames: [
			r`
                      z  Z
                   z
     __                 __
    (  )_______________(  )
   .-'    /    /    /    '-.
  /      /    /    /        \
 |     __            __      |
 |     --     ..     --      |
 |           '--'            |
 |___________________________|
    U U                 U U`,
			r`
                    Z   z
                  Z
     __   _____________ __
    (  )-'             '(  )
   .'     /    /    /     '.
  /      /    /    /        \
 |     __            __      |
 |     --     ..     --      |
 |           ( O )           |
 |___________________________|
    U U                 U U`,
		],
	},
	{
		id: 'kettlewyrm',
		say: 'Kettlewyrm, a snake that lives in a teakettle, boils over and roars.',
		color: '#ff7f6a',
		beat: 0.4,
		sounds: [[0.9, roar], [3.4, roar]],
		frames: [
			r`
        ( (   )
         ) ) (          ___
        _.-==-._       /o  \__
    .--'________'--.   \_   __<
   /  .-.  .-.  .-. \_   | |
  |  (   )(   )(   ) _'-'  |
  |   '-'  '-'  '-' | '---'
   \                /
    '-.__________.-'
      /_/      \_\ `,
			r`
         ) ) ( (
        ( (   ) )       ___
        _.-==-._       /O  \__ ~ * ~
    .--'________'--.   \_   __= * ~ *
   /  .-.  .-.  .-. \_   | |  ~ * ~
  |  ( o )( o )( o ) _'-'  |
  |   '-'  '-'  '-' | '---'
   \                /
    '-.__________.-'
      /_/      \_\ `,
		],
	},
	{
		id: 'sockhopper',
		say: 'Sockhopper, a striped sock on one spring, bounces up and down.',
		color: '#7fe3ff',
		beat: 0.3,
		sounds: [[0.7, () => shout('Squeedle! Squeedle!', { pitch: 2, rate: 1.3 })], [3.2, () => shout('Squeedle!', { pitch: 2, rate: 1.4 })]],
		move: (t) => [0, -Math.abs(Math.sin(t * 5)) * 4],
		frames: [
			r`
      .--------.
      |========|
      | o    o |
      |   <>   |
      |========|
      |        '-----.
      |=======        \
       \      =======  )
        '-------------'
            \___/
            /___\
            \___/
            /___\ `,
		],
	},
	{
		id: 'curtain',
		say: 'Old Curtain, a haunted window curtain, sways. Boo!',
		color: '#c9a0ff',
		beat: 0.5,
		sounds: [[1.6, () => shout('Boo!', { pitch: 0.3, rate: 0.7 })], [1.7, () => tone({ freq: 520, to: 180, type: 'sine', dur: 0.9, vol: 0.12 })]],
		move: (t) => [Math.sin(t * 1.3) * 3, 0],
		frames: [
			r`
  o==o==o==o==o==o==o==o
   | / | \ | / | \ | / |
   |  |  |  |  |  |  | |
   |  |  .-.  | .-.  | |
   |  |  |#|  | |#|  | |
   |  |  '-'  | '-'  | |
   |  |  |  ___  |  |  |
   |  |  | (   ) |  |  |
   |  |  |  '-'  |  |  |
   /  /  /  /  /  /  / /
  '--'--'--'--'--'--'-'`,
			r`
  o==o==o==o==o==o==o==o
   | \ | / | \ | / | \ |
   |  |  |  |  |  |  | |
   |  |  .-.  | .-.  | |
   |  |  |#|  | |#|  | |
   |  |  '-'  | '-'  | |
   |  |  | _____ |  |  |
   |  |  |(     )|  |  |
   |  |  | '---' |  |  |
    \  \  \  \  \  \  \ \
     '--'--'--'--'--'--'-'`,
		],
	},
	{
		id: 'puddlesnail',
		say: 'Puddlesnail, a snail with a fishbowl for a shell, creeps along.',
		color: '#6fe0a8',
		beat: 0.35,
		sounds: [[0.5, bubbles], [1.8, bubbles], [3.1, bubbles], [4.4, bubbles]],
		move: (t) => [-6 + t * 2.2, 0],
		frames: [
			r`
        ._________.
       /  o        \      o   o
      |      ><>    |      \ /
      |   o         |    .--'-.
      |        o    |    | ^  |
       \  ><>      /_____|  u /
    .---'---------'          /
   (________________________/`,
			r`
        ._________.
       /      o    \     o   o
      |  ><>     o  |     \ /
      |             |    .-'--.
      |    o        |    | ^  |
       \      ><>  /_____|  u /
     .--'---------'          /
    (_______________________/`,
		],
	},
	{
		id: 'stormbrella',
		say: 'Stormbrella, an umbrella with a temper, flaps. Thunder.',
		color: '#ffd92e',
		beat: 0.35,
		sounds: [[0.8, thunder], [3.3, thunder]],
		move: (t) => [0, Math.sin(t * 9) * 0.8],
		frames: [
			r`
              |
         _.--'|'--._
      .-'  /  |  \  '-.
    .'    /   |   \    '.
   /   \ /    |    \ /   \
  |    (o)    |    (o)    |
   \_/\__/\_/\|/\_/\__/\_/
              |
     /        |        /
    /_        |       /_
     /     \  |        /
            '-'`,
			r`
              |
             /|\
            / | \
           /  |  \
          /\  |  /\
         |(o) | (o)|
         |    |    |
          \/\/|\/\/
       \      |       \
       _\     |       _\
       \   \  |       \
            '-'`,
		],
	},
];

const LAST = {
	id: 'last',
	say: 'The seventh creature: the Quiet Lantern, a paper lantern with closed eyes. It floats and says nothing. For 15 minutes, nothing can hurt you.',
	color: '#ffe9b8',
	beat: 9,
	sounds: [],
	dur: 8,
	move: (t) => [0, Math.sin(t * 1.5) * 1.6],
	frames: [
		r`
               ___
              |___|
          .-'''''''''-.
        .'-------------'.
       /-----------------\
      |---- .-.   .-. ----|
      |-------------------|
      |-------  _  -------|
       \-----------------/
        '.-------------.'
          '-._______.-'
              |___|
              / | \
             (  |  )
              ) | (
             '  '  '`,
	],
};

export const CREATURE_COUNT = CREATURES.length + 1;

function met() {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) || '[]');
		return CREATURES.map((c) => c.id).filter((id) => Array.isArray(v) && v.includes(id));
	} catch {
		return [];
	}
}
function save(list) {
	try {
		localStorage.setItem(KEY, JSON.stringify(list));
	} catch {}
}

const trim = (art) => art.replace(/^\n/, '');

export function chooseYou() {
	const release = claimCheat({ quiet: true });
	if (!release) return false;
	const seen = met();
	const rest = CREATURES.filter((c) => !seen.includes(c.id));
	const c = rest.length ? rest[Math.floor(Math.random() * rest.length)] : LAST;
	save(c === LAST ? [] : [...seen, c.id]);

	const frames = c.frames.map(trim);
	const cols = 56;
	const rows = 25;
	const size = Math.max(5, Math.min(18, innerWidth / (cols * 0.6), innerHeight / (rows * 1.15)));
	const layer = document.createElement('div');
	layer.setAttribute('aria-hidden', 'true');
	layer.style.cssText = `position:fixed;inset:0;z-index:${Z.effect};display:grid;place-items:center;overflow:hidden;background:rgba(5,5,12,0.88);opacity:0;`;
	const box = document.createElement('div');
	box.style.cssText = `position:relative;width:auto;font:700 ${size}px/1.15 'Fira Mono','Courier New',monospace;`;
	const pre = (color) => {
		const p = document.createElement('pre');
		p.style.cssText = `margin:0;padding:0;border:0;background:none;width:auto;font:inherit;white-space:pre;text-align:left;color:${color};text-shadow:0 0 0.5em ${color}66;`;
		box.append(p);
		return p;
	};
	const main = pre(c.color);
	const extra = c.extra ? pre(c.extraColor) : null;
	if (extra) extra.style.cssText += `position:absolute;left:0;top:${-(c.extraUp ?? 0) * 1.15}em;`;
	// As wide as the widest frame, so nothing shifts.
	main.style.minWidth = `${Math.max(...frames.flatMap((f) => f.split('\n').map((l) => l.length)))}ch`;
	layer.append(box);
	document.body.append(layer);
	const voice = speakUp(c.say);

	let stop = () => {};
	let timer = 0;
	let ended = false;
	const finish = () => {
		if (ended) return;
		ended = true;
		stop();
		clearTimeout(timer);
		undo();
		layer.remove();
		voice.remove();
		try {
			speechSynthesis.cancel();
		} catch {}
		release();
	};
	const undo = dismissOn(finish, { swallowClicks: true });
	if (c === LAST) {
		startShield();
		toast('Nothing can hurt you for 15 minutes.', 5000, '#ff9be8');
	}
	const draw = (t) => {
		const f = frames[Math.floor(t / c.beat) % frames.length];
		if (main.textContent !== f) main.textContent = f;
		if (extra) extra.textContent = trim(c.extra(t));
	};
	if (motionOff()) {
		draw(1);
		layer.style.opacity = '1';
		c.sounds[0]?.[1]();
		timer = window.setTimeout(finish, 4500);
		return true;
	}
	const dur = c.dur ?? 6;
	const todo = [...c.sounds];
	stop = loop((dt, t) => {
		if (t > dur) {
			finish();
			return false;
		}
		while (todo.length && t >= todo[0][0]) todo.shift()[1]();
		draw(t);
		const [x, y] = c.move?.(t) ?? [0, 0];
		box.style.transform = `translate(${x.toFixed(2)}em, ${y.toFixed(2)}em)`;
		layer.style.opacity = String(Math.min(ease(span(t, 0, 0.8)), 1 - ease(span(t, dur - 0.8, dur))));
	});
	return true;
}
