// bullettime: 15 minutes of slow motion in the games (src/lib/bullet-time.js),
// then a 30-minute break. Starting it plays a short "bullet time" moment:
// the page drains to a green-tinted gray, slow ripples spread from the middle,
// a few pixel bullets crawl across trailing afterimages, and a deep whoosh
// winds down. Motion off: just the toast (and the sound). Bullet time is a
// state, not just an effect: it starts even while the Goat, Zeus or another
// cheat has the screen, and only the slow-motion moment is skipped then.
// Esc or a click ends the moment early.

import {
	BULLET_MS,
	bulletTimeActive,
	bulletTimeCooldownMs,
	bulletTimePaused,
	bulletTimeRemainingMs,
	startBulletTime,
} from '../../lib/bullet-time.js';
import { Z, claimCheat, dismissOn, flipped, loop, motionOff, noise, pixelLayer, rand, sprite, toast, tone } from './fx.js';

const GREEN = '#39ff14';
const minutes = (ms) => Math.max(1, Math.ceil(ms / 60000));

/**
 * The cheat. Returns true when Bullet Time started, false when it was refused
 * (already on, on hold, recharging, or storage blocked).
 */
export function bulletTimeCheat() {
	// The screen for the slow-motion moment. Null while the Goat, Zeus or
	// another cheat holds it: Bullet Time still starts, without the moment,
	// and the toasts show over the top.
	const claim = claimCheat({ quiet: true });
	const claimed = Boolean(claim);
	const done = claim ?? (() => {});
	if (bulletTimeActive() || bulletTimePaused()) {
		const m = minutes(bulletTimeRemainingMs());
		toast(bulletTimePaused() ? `Bullet time is on hold: ${m} min left.` : `Bullet time is already on: ${m} min left.`, 3200, GREEN, !claimed);
		done();
		return false;
	}
	const wait = bulletTimeCooldownMs();
	if (wait > 0) {
		toast(`Bullet time is recharging. Try again in ${minutes(wait)} min.`, 3600, '#ff9500', !claimed);
		tone({ freq: 196, to: 98, type: 'square', dur: 0.4, vol: 0.08 });
		done();
		return false;
	}
	if (!startBulletTime()) {
		toast('This browser cannot remember bullet time. No slow motion today.', 3600, '#ff9500', !claimed);
		done();
		return false;
	}
	toast(`BULLET TIME: ${BULLET_MS / 60000} minutes of slow motion.`, 3600, GREEN, !claimed);
	whoosh();
	if (motionOff() || !claimed) {
		done();
		return true;
	}
	slowMo(done);
	return true;
}

// A deep slow-down: a falling sine, a filtered whoosh, two slow heartbeats.
function whoosh() {
	tone({ freq: 520, to: 55, type: 'sine', dur: 1.6, vol: 0.32 });
	tone({ freq: 260, to: 30, type: 'triangle', dur: 1.9, vol: 0.18 });
	noise({ dur: 2.2, vol: 0.35, type: 'bandpass', freq: 2400, to: 160, q: 0.8 });
	for (const at of [0.9, 1.9]) {
		tone({ freq: 70, to: 40, type: 'sine', at, dur: 0.22, vol: 0.4 });
		tone({ freq: 60, to: 35, type: 'sine', at: at + 0.28, dur: 0.26, vol: 0.3 });
	}
}

const BULLET = sprite(['..wwyy.', 'wwwwyyy', '..wwyy.'], { w: '#d9d2c5', y: '#ffd700' });

let styled = false;
function injectStyles() {
	if (styled) return;
	styled = true;
	const css = document.createElement('style');
	css.textContent = `
.bt-tint { position: fixed; inset: 0; z-index: ${Z.effect - 1}; pointer-events: none;
	-webkit-backdrop-filter: grayscale(0.85) contrast(1.08); backdrop-filter: grayscale(0.85) contrast(1.08);
	/* The page goes dark, so the green and the bullets stand out on any page. */
	background: linear-gradient(rgba(57, 255, 20, 0.14), rgba(57, 255, 20, 0.14)), rgba(5, 5, 12, 0.72); mix-blend-mode: normal; opacity: 0; transition: opacity 350ms ease-out; }
.bt-tint.on { opacity: 1; }
.bt-tint.out { transition: opacity 1600ms ease-in-out; opacity: 0; }
`;
	document.head.append(css);
}

function slowMo(done) {
	injectStyles();
	const tint = document.createElement('div');
	tint.className = 'bt-tint';
	tint.setAttribute('aria-hidden', 'true');
	document.body.append(tint);
	requestAnimationFrame(() => tint.classList.add('on'));

	const { g, W, H, remove } = pixelLayer(3);
	const cx = W / 2;
	const cy = H / 2;
	const reach = Math.hypot(W, H) / 2;
	// Ripples: each one grows fast, then crawls (time running out of steam).
	const rings = [0, 0.35, 0.7].map((at) => ({ at }));
	// Bullets cross at different heights, slowly, each with a wake of ripples.
	const bullets = [0.28, 0.52, 0.76].map((fy, i) => ({
		y: Math.round(H * fy + rand(-6, 6)),
		x: i % 2 ? W + 10 : -10,
		dir: i % 2 ? -1 : 1,
		v: rand(18, 30),
		trail: [],
		wake: 0,
		waves: [],
	}));
	const back = flipped(BULLET);
	const END = 2.9;
	let fading = false;
	let ended = false;
	// It's see-through and the page stays usable under it, so the click that
	// ends it still lands; the Esc is used up.
	const undo = dismissOn(() => finish());
	function finish() {
		if (ended) return;
		ended = true;
		stopLoop();
		undo();
		remove();
		tint.remove();
		done();
	}
	const stopLoop = loop((dt, t) => {
		g.clearRect(0, 0, W, H);
		for (const r of rings) {
			const u = t - r.at;
			if (u <= 0) continue;
			const p = 1 - Math.exp(-u * 2.2); // quick at first, then slower and slower
			const rad = p * reach;
			const alpha = Math.max(0, 0.75 * (1 - u / 2.4));
			if (alpha <= 0) continue;
			g.strokeStyle = `rgba(57, 255, 20, ${alpha})`;
			g.lineWidth = 1;
			g.beginPath();
			g.ellipse(cx, cy, rad, rad * 0.62, 0, 0, Math.PI * 2);
			g.stroke();
		}
		for (const b of bullets) {
			b.x += b.dir * b.v * dt;
			b.trail.push(b.x);
			if (b.trail.length > 24) b.trail.shift();
			b.wake += dt;
			if (b.wake > 0.18) {
				b.wake = 0;
				b.waves.push({ x: b.x, t });
			}
			for (const w of b.waves) {
				const u = t - w.t;
				const a = Math.max(0, 0.5 - u * 0.5);
				if (!a) continue;
				g.strokeStyle = `rgba(217, 210, 197, ${a})`;
				g.beginPath();
				g.ellipse(w.x, b.y + 1, 1 + u * 4, 1 + u * 7, 0, 0, Math.PI * 2);
				g.stroke();
			}
			// Afterimages, fading out behind the bullet.
			b.trail.forEach((x, i) => {
				if (i % 4) return;
				g.globalAlpha = (i / b.trail.length) * 0.35;
				g.drawImage(b.dir > 0 ? BULLET : back, Math.round(x - 3), b.y);
			});
			g.globalAlpha = 1;
			g.drawImage(b.dir > 0 ? BULLET : back, Math.round(b.x - 3), b.y);
		}
		if (!fading && t > END - 1.6) {
			fading = true;
			tint.classList.add('out');
		}
		if (t > END) {
			finish();
			return false;
		}
	});
}
