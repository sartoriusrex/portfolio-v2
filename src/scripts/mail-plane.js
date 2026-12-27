// The feedback envelope on the Critical Hit page. Every 7 seconds it folds itself into a
// paper plane, takes off to the right, does a loop-de-loop halfway up the screen (not on
// phones), leaves on the right, comes back in from there and glides down to the left, onto
// the spot where it started. Pointing at the envelope (or Tab) calls it home. The shapes and
// the open envelope are in natural-20.astro.

const EVERY = 7000;
const REST = 1400; // before the first one
const [FOLD, OUT, BACK, UNFOLD] = [600, 2000, 2400, 600];
const TOTAL = FOLD + OUT + BACK + UNFOLD;

/** @typedef {[x: number, y: number]} Point */
/** @returns {Point[]} */
const curve = (/** @type {Point} */ a, /** @type {Point} */ b, /** @type {Point} */ c, /** @type {Point} */ d) =>
	Array.from({ length: 41 }, (_, i) => {
		const t = i / 40;
		const u = 1 - t;
		const mix = (/** @type {0 | 1} */ k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k];
		return /** @type {Point} */ ([mix(0), mix(1)]);
	});

/**
 * Evenly timed stops along a path. pace: how far along (0..1) at which time (0..1).
 * @param {Point[]} path @param {(t: number) => number} pace @param {boolean} left it flies to the left
 */
function stops(path, pace, left) {
	const far = [0];
	for (let i = 1; i < path.length; i++) far.push(far[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
	const spot = (/** @type {number} */ k) => {
		const s = Math.min(1, Math.max(0, k)) * far[far.length - 1];
		const i = Math.max(1, far.findIndex((f) => f >= s));
		const m = (s - far[i - 1]) / (far[i] - far[i - 1] || 1);
		return [0, 1].map((n) => path[i - 1][n] + (path[i][n] - path[i - 1][n]) * m);
	};
	const side = left ? -1 : 1;
	let last = 0;
	return Array.from({ length: 81 }, (_, n) => {
		const k = pace(n / 80);
		const [x, y] = spot(k);
		const [[x0, y0], [x1, y1]] = [spot(k - 0.01), spot(k + 0.01)];
		// The nose follows the path. In the loop the angle keeps counting instead of jumping back.
		let turn = Math.atan2((y1 - y0) * side, (x1 - x0) * side);
		turn += Math.round((last - turn) / (Math.PI * 2)) * Math.PI * 2;
		last = turn;
		return { at: n / 80, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(3)}rad) scaleX(${side})` };
	});
}

/** @param {HTMLElement} link */
export function mailPlane(link) {
	const svg = link.querySelector('svg');
	if (!svg || document.documentElement.classList.contains('motion-off')) return;
	/** @type {Animation[]} */
	let flying = [];
	const land = () => {
		flying.forEach((a) => a.cancel());
		flying = [];
	};

	const fly = () => {
		const box = link.getBoundingClientRect();
		const phone = matchMedia('(max-width: 600px), (pointer: coarse)').matches;
		const edge = innerWidth - (box.left + box.width / 2) + 70;
		const r = Math.min(100, innerHeight * 0.14);
		// The middle of the screen, seen from the envelope. Always some way up.
		const mid = Math.min(innerHeight / 2 - (box.top + box.height / 2), -r - 60);
		const out = phone
			? curve([0, 0], [edge * 0.4, 0], [edge * 0.6, -60], [edge, -130])
			: [
					...curve([0, 0], [edge * 0.25, 0], [edge * 0.2, mid + r], [edge * 0.45, mid + r]),
					...Array.from({ length: 60 }, (_, i) => {
						const a = ((i + 1) / 60) * Math.PI * 2;
						return /** @type {Point} */ ([edge * 0.45 + Math.sin(a) * r, mid + Math.cos(a) * r]);
					}),
					...curve([edge * 0.45, mid + r], [edge * 0.65, mid + r], [edge * 0.8, mid + r * 0.6], [edge, mid + r * 0.3]).slice(1),
				];
		const top = phone ? -170 : mid;
		const home = curve([edge, top], [edge * 0.5, top], [edge * 0.45, 0], [0, 0]);
		const when = (/** @type {number} */ ms) => ms / TOTAL;
		const frames = [
			{ offset: 0, transform: 'translate(0px, 0px) rotate(0rad) scaleX(1)' },
			...stops(out, (t) => t ** 1.3, false).map((f) => ({ offset: when(FOLD + f.at * OUT), transform: f.transform })),
			...stops(home, (t) => 1 - (1 - t) ** 2.3, true).map((f) => ({ offset: when(FOLD + OUT + f.at * BACK), transform: f.transform })),
			{ offset: 1, transform: 'translate(0px, 0px) rotate(0rad) scaleX(-1)' },
		];
		// Folding: each shape turns away, and the next one turns up. [when, how much of it shows]
		const shape = (/** @type {string} */ name, /** @type {[number, number][]} */ steps) =>
			svg.querySelector(name)?.animate(steps.map(([ms, y]) => ({ offset: when(ms), transform: `scaleY(${y})` })), TOTAL);
		const down = FOLD + OUT + BACK;
		flying = [
			svg.animate(frames, TOTAL),
			shape('.mail__envelope', [[0, 1], [200, 0], [TOTAL - 200, 0], [TOTAL, 1]]),
			shape('.mail__sheet', [[0, 0], [200, 0], [300, 1], [400, 0], [down + 200, 0], [down + 300, 1], [down + 400, 0], [TOTAL, 0]]),
			shape('.mail__plane', [[0, 0], [400, 0], [FOLD, 1], [down, 1], [down + 200, 0], [TOTAL, 0]]),
		].filter((a) => a !== undefined);
		flying[0].onfinish = () => (flying = []);
	};

	let seen = false;
	let timer = 0;
	const next = () => {
		if (seen && !document.hidden && !link.matches(':hover, :focus-visible')) {
			land();
			fly();
		}
		timer = window.setTimeout(next, EVERY);
	};
	new IntersectionObserver((list) => {
		const now = list[list.length - 1].isIntersecting;
		if (now && !seen && !flying.length) {
			clearTimeout(timer);
			timer = window.setTimeout(next, REST);
		}
		seen = now;
	}).observe(link);
	link.addEventListener('pointerenter', land);
	link.addEventListener('focus', land);
}
