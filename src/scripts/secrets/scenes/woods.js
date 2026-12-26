// The Lost Woods code (up, left, down, left): a small hero in green walks the
// code through a foggy wood. Three times he comes back in on the other side; the
// fourth way leads out, to a Roll page this visitor hasn't found yet (any other
// one when all 20 are found). Esc or a click turns back: no trip.
import { readProgress } from '../../../lib/roll-progress.js';
import { rolls } from '../../../lib/rolls.js';
import { noise, sprite, toast, tone } from '../fx.js';
import { cover, ease, lerp, oval, picture, play, rect, span } from './stage.js';

const COLORS = { g: '#4cc25c', d: '#2b7436', s: '#f0b98a', h: '#c98a3a', b: '#6b3f1d', t: '#8a5a2b', k: '#10131c' };
const BODY = ['..gggggggg..', '.sggggggggs.', '.sggttttggs.', '..gggggggg..', '..gddddddg..'];
const LEGS = [['...ss..ss...', '...bb..bb...'], ['...ss..ss...', '...bb.......']];
const HEAD = {
	down: ['....gggg....', '...gggggg...', '..gggggggg..', '..hhhhhhhh..', '.hhsksskshh.', '.h.ssssss.h.', '...ssssss...'],
	up: ['....gggg....', '...gggggg...', '..gggggggg..', '..gggggggg..', '.hhhgggghhh.', '..hhhgghhh..', '...hhgghh...'],
};
const SIDE = ['...ggggg....', '..ggggggg...', '.ggggggggg..', '.hhhhhhhggg.', '.skshhhhhgg.', '.sssshhh..g.', '..ssss......', '...ggggg....', '..sgggggg...', '..sttttgg...', '...gggggg...', '...dddddd...'];
const SIDE_LEGS = [['....ss.ss...', '...bbb.bb...'], ['.....sss....', '....bbb.....']];
const frames = (top, legs) => legs.map((l) => sprite([...top, ...l], COLORS));
const HERO = {
	up: frames([...HEAD.up, ...BODY], LEGS),
	down: frames([...HEAD.down, ...BODY], LEGS),
	left: frames(SIDE, SIDE_LEGS),
};

/** The code, as directions: [x, y]. */
const ROUTE = [['up', 0, -1], ['left', -1, 0], ['down', 0, 1], ['left', -1, 0]];
const START = 1.1;
const LEG = 1.5; // s: out on one side, back in on the other
const OUT = START + LEG * 3 + LEG / 2;
const GO = OUT + 1.1;

function forest(W, H) {
	// Even sizes: picture() puts (0, 0) in the middle, and half a pixel blurs.
	return picture(Math.ceil(W / 2) * 2, Math.ceil(H / 2) * 2, (g) => {
		rect(g, '#22341a', -W, -H, W * 2, H * 2);
		oval(g, '#54502e', 0, 0, 40, 27);
		rect(g, '#54502e', -W, -9, W * 2, 19);
		rect(g, '#54502e', -10, -H, 20, H * 2);
		for (let i = 0; i < 90; i++) rect(g, i % 2 ? '#665f38' : '#474427', ((i * 67) % W) - W / 2, ((i * 41) % H) - H / 2, 2, 1);
		const [nx, ny] = [Math.ceil(W / 36) + 1, Math.ceil(H / 28) + 1];
		for (let j = -ny; j <= ny; j++)
			for (let i = -nx; i <= nx; i++) {
				const x = i * 18 + (j % 2 ? 9 : 0);
				const y = j * 14;
				if (Math.abs(x) < 20 || Math.abs(y) < 20 || (x / 52) ** 2 + (y / 40) ** 2 < 1) continue;
				rect(g, '#3a2614', x - 2, y + 5, 5, 7);
				oval(g, '#12260f', x, y, 10, 9);
				oval(g, '#1f4420', x - 1, y - 1, 8, 7);
				oval(g, '#2f6130', x - 3, y - 3, 4, 3);
			}
	});
}

/** Three sizes of cloud, drawn once: many see-through rows are slow on phones. */
const clouds = () => [0, 1, 2].map((i) => picture(94 + i * 24, 24 + i * 6, (g) => oval(g, '#c9d8d2', 0, 0, 46 + i * 12, 11 + i * 3)));

/** Where the hero is at t: from the middle out, then in again on the far side. */
function walk(t, W, H) {
	const n = Math.min(3, Math.max(0, Math.floor((t - START) / LEG)));
	const [dir, dx, dy] = ROUTE[n];
	const k = Math.max(0, (t - START - n * LEG) / (LEG / 2));
	const far = dx ? W / 2 + 10 : H / 2 + 12;
	const d = n === 3 || k <= 1 ? Math.min(k, 1) * far : (k - 2) * far;
	return { dir: t < START ? 'down' : dir, x: dx * d, y: dy * d, moving: t >= START };
}

function nextPage() {
	const { seen } = readProgress();
	const here = location.pathname.replace(/^\//, '').replace(/\.html$/, '');
	const others = rolls.filter((r) => r.slug !== here);
	const unseen = others.filter((r) => !seen.includes(r.slug));
	const from = unseen.length ? unseen : others;
	return `/${from[Math.floor(Math.random() * from.length)].slug}.html`;
}

export function woods() {
	const go = () => location.assign(nextPage());
	const found = () => toast('You found the way out!', 0, '#fff27a');
	let trees = null;
	const fogs = clouds();
	let timer = 0;
	return play({
		w: 130,
		h: 104,
		// Longer than the walk: the screen stays dark until the next page is there.
		dur: GO + 5,
		still: START + LEG * 3 + 0.35,
		stillMs: 8000,
		say: 'A small hero in green is lost in a foggy wood. Up, left, down, left: there is the way out, to another page. Escape stays here.',
		onStill() {
			found();
			timer = window.setTimeout(go, 3500);
		},
		onEnd: () => clearTimeout(timer),
		draw(g, t, api) {
			const { W, H } = api;
			trees ??= forest(W, H);
			g.globalAlpha = ease(span(t, 0, 0.6));
			g.drawImage(trees, -Math.round(trees.width / 2), -Math.round(trees.height / 2));
			// The way out: light between the trees on the left.
			const light = ease(span(t, START + LEG * 3, OUT));
			for (let i = 5; i > 0 && light; i--) {
				g.globalAlpha = 0.16 * light;
				oval(g, '#fff6b0', -W / 2, 0, i * 10 * light, i * 9 * light);
			}
			g.globalAlpha = ease(span(t, 0, 0.6));
			const { dir, x, y, moving } = walk(t, W, H);
			const step = moving ? Math.floor(t * 8) % 2 : 0;
			rect(g, '#2f2d18', x - 5, y + 6, 10, 2);
			g.save();
			g.translate(Math.round(x), Math.round(y - 7 - step));
			// The other foot: the same picture, mirrored.
			if (dir !== 'left' && Math.floor(t * 4) % 2) g.scale(-1, 1);
			g.drawImage(HERO[dir][step], -6, 0);
			g.restore();
			// Fog, thicker every time around, gone with the light.
			const fog = lerp(0.1, 0.24, span(t, START, START + LEG * 3)) * (1 - light * 0.7);
			for (let i = 0; i < 9; i++) {
				const fx = ((i * 83 + t * (5 + (i % 3) * 4)) % (W + 120)) - W / 2 - 60;
				g.globalAlpha = fog * ease(span(t, 0, 1));
				const c = fogs[i % 3];
				g.drawImage(c, Math.round(fx - c.width / 2), Math.round(((i * 59) % H) - H / 2 - c.height / 2));
			}
			g.globalAlpha = 1;
			cover(g, api, ease(span(t, OUT, GO - 0.1)), '7,16,9');
			api.at(0.1, () => noise({ dur: 5, vol: 0.12, freq: 420, to: 260 }));
			for (let n = 0; n < 3; n++) api.at(START + LEG * (n + 0.5), () => [330 - n * 20, 262 - n * 20].forEach((freq, i) => tone({ freq, type: 'triangle', at: i * 0.14, dur: 0.16, vol: 0.12 })));
			api.at(START + LEG * 2, () => toast('Haven\'t we been here before?', 1800, '#cfe4ff'));
			api.at(OUT - 0.2, () => {
				found();
				[440, 554, 659, 831, 740, 1109].forEach((freq, i) => tone({ freq, at: i * 0.1, dur: 0.12, vol: 0.08 }));
			});
			api.at(GO, go);
		},
	});
}
