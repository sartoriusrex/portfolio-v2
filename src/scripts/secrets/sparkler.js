// The sparkler from Ye Olde Shoppe (the Fourth of July, issue #123): for a minute, little fireworks
// go off on whatever page this is, and wherever somebody clicks. They wait while a game runs or
// something else has the screen. Animations paused: one small picture, and no more.
import { sparkLeft } from '../../lib/shop.js';
import { siteSoundOff } from '../site-sound.js';
import { effects, loop, motionOff, noise, pixelLayer, rand, screenBusy, screenTaken, toast } from './fx.js';

const COLORS = ['#ffc928', '#fff2a0', '#fe53bb', '#08f7fe', '#ff6b5e', '#ffffff'];
const SCALE = 4;
let burning = false;
const busy = () => document.hidden || screenBusy() || screenTaken() || effects.running;

export function sparkler() {
	if (burning || !sparkLeft()) return;
	burning = true;
	const still = motionOff();
	toast(still ? 'Your sparkler is burning. Quietly, because you’ve paused the animations.' : 'Your sparkler is burning. Click anywhere.', 3000, COLORS[0]);
	let view = pixelLayer(SCALE);
	/** @type {{ x: number, y: number, vx: number, vy: number, life: number, c: string }[]} */
	let sparks = [];
	const burst = (/** @type {number} */ x, /** @type {number} */ y) => {
		const c = COLORS[Math.floor(Math.random() * COLORS.length)];
		for (let i = 0; i < 22; i++) {
			const [a, v] = [(i / 22) * Math.PI * 2 + rand(-0.1, 0.1), rand(12, 34)];
			sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.6, 1.3), c: i % 4 ? c : COLORS[1] });
		}
		if (!siteSoundOff()) noise({ dur: 0.35, vol: 0.05, type: 'highpass', freq: 3000, to: 6000 });
	};
	if (still) {
		burst(view.W / 2, view.H / 4);
		for (const s of sparks) (view.g.fillStyle = s.c), view.g.fillRect(Math.round(s.x + s.vx * 0.5), Math.round(s.y + s.vy * 0.5), 1, 1);
		setTimeout(() => (view.remove(), (burning = false)), Math.min(4000, sparkLeft()));
		return;
	}
	const onDown = (/** @type {PointerEvent} */ e) => busy() || burst(e.clientX / SCALE, e.clientY / SCALE);
	const onSize = () => (view.remove(), (view = pixelLayer(SCALE)));
	addEventListener('pointerdown', onDown);
	addEventListener('resize', onSize);
	let next = 0.4;
	loop((dt) => {
		next -= dt;
		if (busy()) sparks = [];
		else if (next < 0 && sparkLeft()) {
			next = rand(1.2, 2.4);
			burst(rand(view.W * 0.1, view.W * 0.9), rand(view.H * 0.1, view.H * 0.6));
		}
		view.g.clearRect(0, 0, view.W, view.H);
		for (const s of sparks) {
			s.life -= dt;
			s.vy += 26 * dt;
			s.x += s.vx * dt;
			s.y += s.vy * dt;
			view.g.globalAlpha = Math.max(0, Math.min(1, s.life * 2));
			view.g.fillStyle = s.c;
			view.g.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
		}
		view.g.globalAlpha = 1;
		sparks = sparks.filter((s) => s.life > 0);
		if (sparkLeft() || sparks.length) return;
		view.remove();
		removeEventListener('pointerdown', onDown);
		removeEventListener('resize', onSize);
		burning = false;
		return false;
	});
}
