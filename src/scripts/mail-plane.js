// The feedback envelope on the Critical Hit page. Every 7 seconds it folds itself into a
// paper plane, takes off to the right, does a loop-de-loop halfway up the screen (not on
// phones), leaves on the right, comes back in on the left and lands where it started.
// Pointing at the envelope (or Tab) calls it home. The shapes and the open envelope are in
// natural-20.astro.
//
// What flies is a copy, in a layer (.plane-sky) as big as the page that cuts off whatever
// leaves it: the plane can't make the page wider, so phones have nothing to scroll to.

const EVERY = 7000;
const REST = 1400; // before the first one
const FOLD = 600; // and as long to unfold
// How long it takes to leave, how long it is gone, and how long it takes to come back.
const WIDE = { out: 1500, away: 100, back: 1000 };
const PHONE = { out: 550, away: 500, back: 750 };

/** @typedef {[x: number, y: number]} Point */
/** A curve that only ever bends one way. @returns {Point[]} */
const bend = (/** @type {Point} */ a, /** @type {Point} */ b, /** @type {Point} */ c) =>
	Array.from({ length: 41 }, (_, i) => {
		const t = i / 40;
		const mix = (/** @type {0 | 1} */ k) => (1 - t) ** 2 * a[k] + 2 * (1 - t) * t * b[k] + t * t * c[k];
		return /** @type {Point} */ ([mix(0), mix(1)]);
	});

/**
 * Stops along a path, evenly spaced in time. speed: how fast it is (any unit) at a point,
 * and after which part (0..1) of the way.
 * @param {Point[]} path @param {(at: Point, part: number) => number} speed
 */
function stops(path, speed) {
	const N = 600;
	const far = [0];
	for (let i = 1; i < path.length; i++) far.push(far[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
	const spot = (/** @type {number} */ k) => {
		const s = Math.min(1, Math.max(0, k)) * far[far.length - 1];
		const i = Math.max(1, far.findIndex((f) => f >= s));
		const m = (s - far[i - 1]) / (far[i] - far[i - 1] || 1);
		return /** @type {Point} */ ([0, 1].map((n) => path[i - 1][n] + (path[i][n] - path[i - 1][n]) * m));
	};
	// When it passes each of N points.
	const clock = [0];
	for (let i = 1; i <= N; i++) clock.push(clock[i - 1] + 1 / speed(spot((i - 0.5) / N), (i - 0.5) / N));
	let last = 0;
	return Array.from({ length: 101 }, (_, n) => {
		const now = (n / 100) * clock[N];
		const i = Math.max(1, clock.findIndex((c) => c >= now));
		const k = n === 100 ? 1 : (i - 1 + (now - clock[i - 1]) / (clock[i] - clock[i - 1])) / N;
		const [x, y] = spot(k);
		const [[x0, y0], [x1, y1]] = [spot(k - 0.01), spot(k + 0.01)];
		// The nose follows the path. In the loop the angle keeps counting instead of jumping back.
		let turn = Math.atan2(y1 - y0, x1 - x0);
		turn += Math.round((last - turn) / (Math.PI * 2)) * Math.PI * 2;
		last = turn;
		return { at: n / 100, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(3)}rad)` };
	});
}

/** Up into the loop, once around, and off to the right. The loop's middle is at (x, y). */
function loopPath(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ r, /** @type {number} */ edge) {
	const on = (/** @type {number} */ a) => /** @type {Point} */ ([x + Math.sin(a) * r, y + Math.cos(a) * r]);
	// It leaves the ground at `run`, and from there a straight line touches the circle at `up`.
	const run = x * 0.45;
	const up = Math.atan2(-y, x - run) - Math.asin(r / Math.hypot(x - run, y));
	const leave = Math.PI * 2 + 0.12;
	const end = on(leave);
	return [
		...bend([0, 0], [run, 0], on(up)),
		...Array.from({ length: 80 }, (_, i) => on(up + ((leave - up) * (i + 1)) / 80)),
		/** @type {Point} */ ([edge, end[1] - Math.tan(0.12) * (edge - end[0])]),
	];
}

/** @param {HTMLElement} link */
export function mailPlane(link) {
	const svg = link.querySelector('svg');
	if (!svg || document.documentElement.classList.contains('motion-off')) return;
	const sky = document.createElement('div');
	sky.className = 'plane-sky';
	sky.setAttribute('aria-hidden', 'true');
	document.body.append(sky);

	const land = () => {
		sky.replaceChildren();
		svg.style.visibility = '';
	};

	const fly = () => {
		const box = svg.getBoundingClientRect();
		const home = sky.getBoundingClientRect();
		const phone = matchMedia('(max-width: 600px), (pointer: coarse)').matches;
		const { out, away, back } = phone ? PHONE : WIDE;
		const total = FOLD + out + away + back + FOLD;
		const middle = box.left + box.width / 2;
		const edge = home.width - middle + 70;
		const start = -middle - 70;
		const r = Math.min(100, innerHeight * 0.14);
		// The middle of the screen, seen from the envelope. Always some way up.
		const mid = Math.min(innerHeight / 2 - (box.top + box.height / 2), -r - 60);
		const there = phone
			? stops(bend([0, 0], [edge * 0.5, 0], [edge, -110]), (_, part) => 0.5 + part)
			: stops(loopPath(edge * 0.42, mid, r, edge), ([, y], part) => {
					// Off like a shot. Going up costs speed, coming down gives it back.
					const height = Math.min(1, Math.max(0, (mid + r - y) / (2 * r)));
					return Math.min(1, 0.45 + part * 8) * Math.sqrt(1 - 0.9 * height);
				});
		// Full speed for two thirds of the way, then on the brakes.
		const here = stops(bend([start, phone ? -110 : mid], [start * 0.4, 0], [0, 0]), (_, part) => Math.max(0.04, Math.sqrt(Math.min(1, (1 - part) / 0.33))));

		const plane = /** @type {SVGSVGElement} */ (svg.cloneNode(true));
		Object.assign(plane.style, { position: 'absolute', left: `${box.left - home.left}px`, top: `${box.top - home.top}px` });
		sky.replaceChildren(plane);
		svg.style.visibility = 'hidden';

		const when = (/** @type {number} */ ms) => ms / total;
		const still = 'translate(0px, 0px) rotate(0rad)';
		plane.animate(
			[
				{ offset: 0, transform: still },
				// At the end it waits out of sight, then jumps to the other side.
				...there.map((f) => ({ offset: when(FOLD + f.at * out), transform: f.transform, easing: f.at === 1 ? 'step-end' : 'linear' })),
				...here.map((f) => ({ offset: when(FOLD + out + away + f.at * back), transform: f.transform })),
				{ offset: 1, transform: still },
			],
			total,
		).onfinish = land;
		// Folding: each shape turns away, and the next one turns up. [when, how much of it shows]
		const shape = (/** @type {string} */ name, /** @type {[number, number][]} */ steps) =>
			plane.querySelector(name)?.animate(steps.map(([ms, y]) => ({ offset: when(ms), transform: `scaleY(${y})` })), total);
		const down = total - FOLD;
		shape('.mail__envelope', [[0, 1], [200, 0], [total - 200, 0], [total, 1]]);
		shape('.mail__sheet', [[0, 0], [200, 0], [300, 1], [400, 0], [down + 200, 0], [down + 300, 1], [down + 400, 0], [total, 0]]);
		shape('.mail__plane', [[0, 0], [400, 0], [FOLD, 1], [down, 1], [down + 200, 0], [total, 0]]);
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
		if (now && !seen && !sky.childElementCount) {
			clearTimeout(timer);
			timer = window.setTimeout(next, REST);
		}
		seen = now;
	}).observe(link);
	link.addEventListener('pointerenter', land);
	link.addEventListener('focus', land);
}
