// The end of the about page: an old beige home computer puts a hand on its heart
// and takes a bow. Drawn here in big pixels, so there is nothing to download.
// It only moves while it can be seen, and stands still with motion turned off.

const W = 112;
const H = 70;
const FLOOR = 66;
const C = { case: '#d9cfb4', light: '#f0e9d6', dark: '#a89c7c', line: '#4a4334', screen: '#0b2a1c', glow: '#39ff14', white: '#fefefe', pink: '#fe53bb', cyan: '#08f7fe', disk: '#3355dd' };

// 3x5 letters, just the ones it needs.
const LETTERS = { T: '###.#..#..#..#.', H: '#.##.#####.##.#', A: '.#.#.#####.##.#', N: '##.#.##.##.##.#', K: '#.##.###.#.##.#', Y: '#.##.#.#..#..#.', O: '####.##.##.####', U: '#.##.##.##.####' };

function write(g, word, x, y) {
	[...word].forEach((letter, i) => [...LETTERS[letter]].forEach((dot, n) => dot === '#' && g.fillRect(x + i * 4 + (n % 3), y + Math.floor(n / 3), 1, 1)));
}

/** @param {number} bow 0: upright, 1: all the way down @param {number} t seconds */
function draw(g, bow, t) {
	const box = (color, x, y, w, h) => {
		g.fillStyle = color;
		g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
	};
	/** An arm or a leg: a thick line from joint to joint. */
	const limb = (color, points, thick = 3) => {
		for (let i = 1; i < points.length; i++) {
			const [[x1, y1], [x2, y2]] = [points[i - 1], points[i]];
			const n = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1));
			for (let k = 0; k <= n; k++) box(color, x1 + ((x2 - x1) * k) / n - thick / 2, y1 + ((y2 - y1) * k) / n - thick / 2, thick, thick);
		}
	};
	g.clearRect(0, 0, W, H);
	box('rgba(8,247,254,0.25)', 24, FLOOR, 64, 1);

	// Leaning toward the reader: it comes down and gets shorter, the top shows.
	const top = 10 + bow * 13;
	const tall = 38 - bow * 5;
	const lid = Math.round(bow * 5);
	const x = 35;
	const w = 42;

	// Legs and sneakers.
	for (const [hip, foot] of [[46, 43], [66, 69]]) {
		limb(C.line, [[hip, top + tall], [foot, FLOOR - 4]]);
		box(C.pink, foot - 5, FLOOR - 5, 10, 4);
		box(C.white, foot - 5, FLOOR - 1, 10, 1);
		box(C.white, foot - 2, FLOOR - 4, 4, 1);
	}
	// The arm that swings out to the side.
	limb(C.line, [[x + w, top + 24], [x + w + 9, top + 22 - bow * 8], [x + w + 19, top + 30 - bow * 24]]);
	box(C.white, x + w + 17, top + 28 - bow * 24, 5, 5);

	// The case.
	box(C.line, x - 1, top - 1, w + 2, tall + 2);
	box(C.case, x, top, w, tall);
	if (lid) {
		box(C.light, x, top, w, lid);
		for (let i = 0; i < 6; i++) box(C.dark, x + 9 + i * 4, top + 2, 2, Math.max(1, lid - 3)); // air slots
	}
	box(C.dark, x, top + tall - 2, w, 2);
	// The screen.
	const high = Math.round(20 - bow * 3);
	const sy = Math.round(top + lid + 3 - bow);
	box(C.dark, x + 4, sy, w - 8, high);
	box(C.screen, x + 5, sy + 1, w - 10, high - 2);
	g.fillStyle = C.glow;
	if (bow > 0.45) {
		write(g, 'THANK', x + 11, sy + 2);
		write(g, 'YOU', x + 15, sy + 9);
	} else {
		// A happy face that blinks now and then.
		const shut = t % 3 > 2.85;
		box(C.glow, x + 13, sy + (shut ? 7 : 5), 3, shut ? 1 : 4);
		box(C.glow, x + 26, sy + (shut ? 7 : 5), 3, shut ? 1 : 4);
		box(C.glow, x + 16, sy + 13, 10, 1);
		box(C.glow, x + 15, sy + 12, 1, 1);
		box(C.glow, x + 26, sy + 12, 1, 1);
	}
	// The drive, with a disk sticking out, and a light.
	const dy = Math.round(top + tall - 7);
	box(C.line, x + 22, dy, 15, 2);
	box(C.disk, x + 24, dy, 11, 3);
	box(t % 0.6 < 0.3 ? C.glow : C.dark, x + 5, dy, 2, 2);
	// The hand on its heart.
	limb(C.line, [[x, top + 24 - bow * 4], [x - 7, top + tall - 6], [x + 8, top + tall - 5]]);
	box(C.white, x + 7, top + tall - 8, 6, 5);
}

/** Up for a while, down, and slowly back up: a loop of five seconds. */
function pose(t) {
	const s = t % 5;
	const ease = (n) => n * n * (3 - 2 * n);
	const bow = s < 1.4 ? 0 : s < 2 ? ease((s - 1.4) / 0.6) : s < 3.8 ? 1 : s < 4.6 ? 1 - ease((s - 3.8) / 0.8) : 0;
	return Math.round(bow * 8) / 8; // in steps, like an old game
}

/** @param {HTMLCanvasElement | null} canvas */
export function thankYou(canvas) {
	const g = canvas?.getContext('2d');
	if (!canvas || !g) return;
	canvas.width = W;
	canvas.height = H;
	const still = () => document.documentElement.classList.contains('motion-off');
	let seen = false;
	let timer = 0;
	let t = 0;
	const update = () => {
		clearInterval(timer);
		if (still()) return draw(g, 1, 0);
		draw(g, pose(t), t);
		if (seen)
			timer = window.setInterval(() => {
				if (document.hidden) return;
				t += 1 / 12;
				draw(g, pose(t), t);
			}, 1000 / 12);
	};
	new IntersectionObserver(([entry]) => {
		seen = entry.isIntersecting;
		update();
	}).observe(canvas);
	document.addEventListener('motionchange', update);
	update();
}
