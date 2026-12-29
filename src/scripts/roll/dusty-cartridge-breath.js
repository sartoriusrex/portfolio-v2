// The gray box: what is on the TV, blowing on the cartridge until the picture is good, and three
// cartridges that aren't worth it. The TV itself: tv-set.js. Which games there are: lib/games.js
// (on). A new one needs a show below and the color of its label on the page.

import { drawGrandma, drawMoth, drawSlipper, drawSweater } from './itchy-sweater-art.js';
import { drawEgg, drawFoe, drawGrass, drawHay, drawHen, drawPost, drawStink } from './grumpy-henhouse-art.js';
import { drawNumber } from './moonlit-larder-art.js';
import { siteSoundOff } from '../site-sound.js';
import { noteSecret } from '../../lib/achievements.js';
import { noise, tone } from '../secrets/fx.js';
import { beep, bounce, fill, g, H, say, still, tvSet, W, words } from './tv-set.js';

/** What each cartridge shows. t: seconds. @type {Record<string, (t: number) => void>} */
const SHOWS = {
	'itchy-sweater-vigil'(t) {
		fill('#2b2140');
		for (let x = 0; x < W; x += 16) fill('#332849', x, 0, 7, H);
		fill('#5f4034', 0, 84, W, 12);
		drawGrandma(g, 78, 46, { breath: Math.round(bounce(t * 0.5)) });
		drawSweater(g, 46, 62);
		const flap = Math.floor(t * 9) % 2 === 0;
		drawMoth(g, 'brown', 20 + bounce(t * 0.31) * 80, 14 + bounce(t * 0.47) * 18, { flap });
		drawMoth(g, 'pink', 110 - bounce(t * 0.4) * 80, 16 + bounce(t * 0.63 + 0.5) * 16, { flap: !flap });
		const k = (t % 2.4) / 0.5; // a slipper now and then
		if (k < 1) drawSlipper(g, 30 + k * 40, 100 - k * 76, { size: 2 - k, a: k * 5 });
	},
	'grumpy-henhouse-fizz'(t) {
		for (let i = 0; i < 48; i++) drawGrass(g, (i % 8) * 16, Math.floor(i / 8) * 16, i + Math.floor(i / 8));
		for (const [x, y] of [[1, 1], [3, 1], [5, 1], [7, 1], [1, 3], [3, 3], [5, 3], [7, 3], [1, 5], [3, 5], [5, 5], [7, 5]]) drawPost(g, x * 16, y * 16);
		for (const [x, y] of [[0, 0], [5, 0], [6, 4], [7, 4], [0, 5], [4, 5]]) drawHay(g, x * 16, y * 16, x + y * 8);
		// She lays one, runs, and it bursts.
		const k = t % 4;
		const step = Math.floor(t * 8) % 2;
		if (k < 2.4) drawEgg(g, 56, 40, k / 2.4, Math.sin(t * 20) * k * 0.4);
		else if (k < 3) for (const [x, y] of [[3, 2], [2, 2], [1, 2], [4, 2], [5, 2]]) drawStink(g, x * 16 + 8, y * 16 + 8, (3 - k) / 0.6, x + y);
		drawHen(g, k < 1.4 ? 56 + k * 40 : 112, 39, { left: k > 2, step: k < 1.4 ? step : 0 });
		if (k < 2.4) drawFoe(g, 'fox', -4 + k * 18, 40, { step });
		else drawFoe(g, 'fox', 40, 40 - (k - 2.4) * 90, { left: step > 0 });
	},
	many(t) {
		fill('#101030');
		words('999 IN 1', 14, '#ffe25a');
		const first = Math.floor(t * 1.5) % 990;
		for (let i = 0; i < 5; i++) {
			const n = first + i + 1;
			if (i === 2) fill('#b8324e', 6, 47, W - 12, 13);
			words(`${String(n).padStart(3, '0')} ${n === 412 ? 'DUCK PHOTO' : `BALL ${['', 'II', 'PRO', 'KING', '’88'][n % 5]}`.trim()}`, 31 + i * 13);
		}
	},
	homework(t) {
		fill('#1f5a4a');
		const [a, b] = [3 + (Math.floor(t / 3) % 6), 7 + (Math.floor(t / 3) % 3)];
		words('HOMEWORK', 16, '#ffe25a');
		words(`${a} X ${b} = ${t % 3 > 2 ? a * b + 1 : '?'}`, 48);
		words(t % 3 > 2 ? 'WRONG' : `TIME ${3 - Math.floor(t % 3)}`, 74, t % 3 > 2 ? '#ff8f7a' : '#a8e0c8');
	},
	golf(t) {
		fill('#8fd0f0');
		fill('#3f9a4c', 0, 50, W, 46);
		fill('#57b85e', 70, 58, 50, 22);
		fill('#1a3a20', 98, 68, 5, 2);
		fill('#ffffff', 100, 36, 1, 33);
		fill('#e0384a', 101, 36, 11, 7);
		const k = Math.min(1, (t % 5) / 3); // never quite
		fill('#ffffff', 14 + k * (t % 10 < 5 ? 76 : 98), 70 - Math.sin(k * Math.PI) * 26, 3, 3);
		drawNumber(g, 11 + Math.floor(t / 5), 16, 8, '#14304a', 2);
	},
};
const DUDS = {
	many: ['999 games. 998 of them are the same one.', 'You pick number 37. It picks number 36.', 'Number 412 is a photo of a duck. It is the good one.'],
	homework: ['Your parents bought this one.', 'Long division has a boss fight. You lose.', 'There is a sequel. It is called Summer School.'],
	golf: ['Hands off. Dad is on hole 3. Since March.', 'Dad saved his game. You saw nothing.', 'A par 4. He needs eleven.'],
};

// ---------- blowing ----------

const PUFFS = 2; // until it works
const OFTEN = ['It works. Don’t touch it.', 'That’s spit. You know that, right?', 'You are getting dizzy.', 'It still works. You can stop.', 'Something in there moved.', 'Something in there breathes in.', 'It is still breathing in.'];
let puffs = 0;
let more = 0;
const tv = tvSet({
	shows: SHOWS,
	duds: DUDS,
	/** The wrong tiles in the wrong colors, half as many after the first puff. */
	over(home, t) {
		if (!home || puffs >= PUFFS) return false;
		if (puffs) SHOWS['itchy-sweater-vigil'](t);
		else fill('#5a6a9a');
		const beat = still() ? 1 : Math.floor(t * 2.5);
		for (let y = 0; y < H; y += 8)
			for (let x = 0; x < W; x += 8) {
				const n = (x * 31 + y * 57 + beat * 13) % 23;
				if (n > (puffs ? 5 : 14)) continue;
				fill(['#c84a6a', '#4ac0a0', '#e8d060', '#2a2a5a', '#d8d8e8'][n % 5], x, y, 8, 4);
				fill(['#2a2a5a', '#e8d060', '#c84a6a'][n % 3], x + (n % 4) * 2, y + 4, 4, 4);
			}
		return true;
	},
	switched: (on) => on && (puffs = more = 0),
});

const box = document.getElementById('kid-box');
function dust(many = 14, far = 1) {
	if (still()) return;
	for (let i = 0; i < many; i++) {
		const bit = document.createElement('i');
		bit.className = 'fluff';
		box.append(bit);
		bit.animate([{ transform: 'none', opacity: 0.9 }, { transform: `translate(${(Math.random() - 0.5) * 260 * far}px, ${(-30 - Math.random() * 110) * far}px)`, opacity: 0 }], { duration: 700 + Math.random() * 700, easing: 'ease-out' }).onfinish = () => bit.remove();
	}
}

// ---------- too much ----------

const MONSTER = ['.....g..g...g...', '...ggGggGgggg...', '..gGgggggggGgg..', '.gggggggggggggg.', '.ggwwwggggwwwgg.', 'gggwkwggggwkwggg', 'gGgwwwggggwwwggg', 'gggggggnngggggGg', 'ggggggmmmmgggggg', '.gGggggmmgggggg.', 'gggggggggggggGgg', '.g.gg.gggg.gg.g.'];
const SHUT = { 4: '.gggggggggggggg.', 5: 'gggkkkggggkkkggg', 6: 'gGgggggggggggggg', 8: 'gggggmmmmmmggggg', 9: '.gGgmmmmmmmmggg.' };
const FUR = { g: '#9a948a', G: '#c4beb2', w: '#ffffff', k: '#17151a', n: '#d88a8a', m: '#3a2226' };
let awake = false;
function sneeze() {
	awake = true;
	const c = document.createElement('canvas');
	[c.width, c.height] = [16, 12];
	c.className = 'monster';
	const paint = (/** @type {boolean} */ shut) => {
		const p = c.getContext('2d');
		p.clearRect(0, 0, 16, 12);
		MONSTER.forEach((row, y) => [...((shut && SHUT[y]) || row)].forEach((k, x) => k !== '.' && ((p.fillStyle = FUR[k]), p.fillRect(x, y, 1, 1))));
	};
	paint(false);
	box.append(c);
	if (!still()) c.animate([{ transform: 'translateY(70%) scale(0.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: 'ease-out' });
	say('Ah… ahh…');
	if (!siteSoundOff()) for (let i = 0; i < 3; i++) tone({ freq: 160 + i * 70, to: 220 + i * 90, type: 'triangle', at: 0.5 + i * 0.45, dur: 0.3, vol: 0.12 });
	setTimeout(() => {
		paint(true);
		say('ACHOO!');
		dust(70, 3.4);
		if (!still()) box.animate([0, -9, 8, -6, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420 });
		if (!siteSoundOff()) noise({ dur: 0.5, vol: 0.35, type: 'bandpass', freq: 1800, to: 300 });
		puffs = 0; // all of the dust is back where it was
		tv.draw();
		noteSecret('box-dust', { zeusAfter: 7000 });
	}, 2000);
	setTimeout(() => {
		paint(false);
		say('“Bless me,” it says, and goes back to bed. Now the game is dusty again.');
	}, 3200);
	setTimeout(() => {
		const gone = () => {
			c.remove();
			awake = false;
			more = 0;
		};
		if (still()) return gone();
		c.animate([{ transform: 'none' }, { transform: 'translateY(70%) scale(0.4)', opacity: 0 }], { duration: 600, easing: 'ease-in', fill: 'forwards' }).onfinish = gone;
	}, 5200);
}

document.getElementById('kid-blow').addEventListener('click', () => {
	if (awake) return;
	dust();
	if (!siteSoundOff()) for (let i = 0; i < 9; i++) tone({ freq: 900 + Math.random() * 1500, type: 'sawtooth', at: i * 0.035, dur: 0.05, vol: 0.02 });
	if (!tv.isOn()) return say('It would help to turn it on.');
	if (puffs >= PUFFS) return more < OFTEN.length ? say(OFTEN[more++]) : sneeze();
	puffs += 1;
	say(puffs < PUFFS ? 'Phhhh. Almost. Once more.' : 'PHHHHHH. There it is! Nobody knows why that works.');
	if (puffs === PUFFS) [523, 659, 784].forEach((f, i) => beep(f, 0.08, 0.35 + i * 0.08));
	tv.draw();
});
document.getElementById('kid-reset').addEventListener('click', () => {
	beep(1500);
	say('It forgot everything. It never knew much.');
});
