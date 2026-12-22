// ↑ ↑ ↓ ↓ ← → ← → B A, anywhere on the site: a pixel fighter throws an energy
// fireball across the screen, left to right, with a shout and a whoosh.
// On touch screens: swipe up, up, down, down, left, right, left, right, then
// tap twice.
//
// Everything is original: the fighter is drawn here, the sound is synthesized
// with Web Audio, and the shout is the browser's own text-to-speech voice.

import { noteCheat } from '../lib/cheat-log.js';

const CODE = ['up', 'up', 'down', 'down', 'left', 'right', 'left', 'right', 'b', 'a'];
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', b: 'b', B: 'b', a: 'a', A: 'a' };

let progress = 0;
let busy = false;

function feed(step) {
	if (step === CODE[progress]) progress += 1;
	else if (step === 'up') progress = progress >= 2 && progress <= 2 ? 2 : progress === 1 ? 2 : 1;
	else progress = 0;
	if (progress === CODE.length) {
		progress = 0;
		fire();
	}
}

addEventListener(
	'keydown',
	(e) => {
		if (document.documentElement.classList.contains('term-on')) return;
		const t = e.target;
		if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
		const step = KEYS[e.key];
		if (step) feed(step);
		else if (e.key.length === 1) progress = 0;
	},
	true,
);

// Touch: swipes for the arrows, taps for B and A (only once the arrows are in).
let touch = null;
addEventListener(
	'touchstart',
	(e) => {
		if (e.touches.length === 1 && !document.documentElement.classList.contains('term-on')) touch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
	},
	{ passive: true },
);
addEventListener(
	'touchend',
	(e) => {
		if (!touch) return;
		const dx = e.changedTouches[0].clientX - touch.x;
		const dy = e.changedTouches[0].clientY - touch.y;
		touch = null;
		if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) {
			if (progress >= 8) feed(progress === 8 ? 'b' : 'a');
			return;
		}
		feed(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
	},
	{ passive: true },
);

// ---------------------------------------------------------------- sound

function sound() {
	try {
		const Ctx = window.AudioContext || window.webkitAudioContext;
		const ctx = new Ctx();
		const now = ctx.currentTime + 0.05;
		const out = ctx.createDynamicsCompressor();
		out.connect(ctx.destination);

		// Charge-up hum, then a whoosh of filtered noise and a low boom.
		const hum = ctx.createOscillator();
		const humGain = ctx.createGain();
		hum.type = 'sawtooth';
		hum.frequency.setValueAtTime(90, now);
		hum.frequency.exponentialRampToValueAtTime(320, now + 0.45);
		humGain.gain.setValueAtTime(0.0001, now);
		humGain.gain.exponentialRampToValueAtTime(0.12, now + 0.35);
		humGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
		hum.connect(humGain).connect(out);
		hum.start(now);
		hum.stop(now + 0.6);

		const t = now + 0.5;
		const noise = ctx.createBuffer(1, ctx.sampleRate * 1.4, ctx.sampleRate);
		const data = noise.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
		const src = ctx.createBufferSource();
		src.buffer = noise;
		const band = ctx.createBiquadFilter();
		band.type = 'bandpass';
		band.Q.value = 1.2;
		band.frequency.setValueAtTime(2400, t);
		band.frequency.exponentialRampToValueAtTime(300, t + 1.3);
		const whoosh = ctx.createGain();
		whoosh.gain.setValueAtTime(0.0001, t);
		whoosh.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
		whoosh.gain.exponentialRampToValueAtTime(0.0001, t + 1.3);
		src.connect(band).connect(whoosh).connect(out);
		src.start(t);

		const boom = ctx.createOscillator();
		const boomGain = ctx.createGain();
		boom.frequency.setValueAtTime(140, t);
		boom.frequency.exponentialRampToValueAtTime(40, t + 0.5);
		boomGain.gain.setValueAtTime(0.0001, t);
		boomGain.gain.exponentialRampToValueAtTime(0.7, t + 0.01);
		boomGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
		boom.connect(boomGain).connect(out);
		boom.start(t);
		boom.stop(t + 0.7);

		setTimeout(() => ctx.close(), 2500);
	} catch {}

	// The shout, in whatever voice this browser has.
	try {
		const say = new SpeechSynthesisUtterance('Ha dough ken!');
		say.rate = 1.15;
		say.pitch = 0.7;
		say.volume = 1;
		speechSynthesis.cancel();
		speechSynthesis.speak(say);
	} catch {}
}

// ---------------------------------------------------------------- picture

// An original pixel fighter, both palms pushed forward. 1 char = 1 pixel.
const FIGHTER = [
	'....hhhh..........',
	'...hhhhhh.........',
	'...hsssss.........',
	'...ssessb.........',
	'....ssss..........',
	'...gggggg.........',
	'..gggggggg........',
	'..gggggggggsss....',
	'..gggggggggsss....',
	'..gggggg..........',
	'..bbbbbb..........',
	'..gggggg..........',
	'..ggg.ggg.........',
	'.ggg...ggg........',
	'.gg.....gg........',
	'gg.......gg.......',
	'ss.......ss.......',
];
const COLORS = { h: '#33135c', s: '#ffc89a', e: '#05050c', b: '#fe53bb', g: '#fefefe' };

function fire() {
	if (busy) return;
	busy = true;
	noteCheat('konami');
	sound();

	const still = document.documentElement.classList.contains('motion-off');
	const layer = document.createElement('div');
	layer.setAttribute('role', 'status');
	layer.style.cssText =
		'position:fixed;inset:0;z-index:2147483646;pointer-events:none;overflow:hidden;';
	const canvas = document.createElement('canvas');
	canvas.setAttribute('aria-hidden', 'true');
	canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;';
	const shout = document.createElement('p');
	shout.textContent = 'HADOUKEN!';
	shout.style.cssText =
		"position:absolute;left:4vw;top:22%;margin:0;font:bold clamp(2rem,9vw,6rem)/1 'VT323',monospace;color:#f5d300;" +
		'text-shadow:4px 4px 0 #fe53bb,8px 8px 0 #08f7fe;transform:rotate(-6deg) scale(0.3);opacity:0;' +
		'transition:transform 180ms cubic-bezier(0.2,1.6,0.4,1),opacity 120ms;';
	layer.append(canvas, shout);
	document.body.append(layer);
	requestAnimationFrame(() => {
		shout.style.opacity = '1';
		shout.style.transform = 'rotate(-6deg) scale(1)';
	});

	const ctx = canvas.getContext('2d');
	const W = (canvas.width = Math.ceil(innerWidth / 4));
	const H = (canvas.height = Math.ceil(innerHeight / 4));
	const px = Math.max(1, Math.round(H / 90)); // fighter pixel size, in canvas pixels
	const fx = Math.round(W * 0.04);
	const fy = Math.round(H * 0.62);
	const ballY = fy + 8 * px;
	const start = performance.now();
	const CHARGE = 450;
	const FLY = 1100;
	const trail = [];

	const drawFighter = (push) => {
		FIGHTER.forEach((row, y) =>
			[...row].forEach((c, x) => {
				if (c === '.') return;
				ctx.fillStyle = COLORS[c];
				ctx.fillRect(fx + x * px + (push && x > 10 ? px : 0), fy + y * px, px, px);
			}),
		);
	};

	const drawBall = (x, y, r, t) => {
		const glow = ctx.createRadialGradient(x, y, 0, x, y, Math.max(0.01, r * 2.2));
		glow.addColorStop(0, 'rgba(255,255,255,1)');
		glow.addColorStop(0.25, 'rgba(8,247,254,0.95)');
		glow.addColorStop(0.6, 'rgba(101,46,199,0.6)');
		glow.addColorStop(1, 'rgba(101,46,199,0)');
		ctx.fillStyle = glow;
		ctx.beginPath();
		ctx.arc(x, y, r * 2.2 * (1 + 0.08 * Math.sin(t / 30)), 0, Math.PI * 2);
		ctx.fill();
	};

	const tick = (now) => {
		const t = Math.max(0, now - start);
		ctx.clearRect(0, 0, W, H);
		const handX = fx + 15 * px;
		const r = 5 * px;
		if (t < CHARGE) {
			drawFighter(false);
			drawBall(handX + r, ballY, r * (t / CHARGE), t);
		} else {
			drawFighter(true);
			const p = still ? 0 : Math.min(1, (t - CHARGE) / FLY);
			const x = handX + r + (W + r * 4 - handX) * p * p * (0.4 + 0.6 * p);
			if (!still) {
				trail.push({ x, y: ballY + (Math.random() - 0.5) * r, life: 1 });
				for (const b of trail) {
					b.life -= 0.06;
					if (b.life <= 0) continue;
					ctx.fillStyle = `rgba(8,247,254,${b.life * 0.5})`;
					ctx.fillRect(b.x - px, b.y - px, px * 2, px * 2);
				}
			}
			drawBall(x, ballY, r, t);
		}
		const end = still ? 1600 : CHARGE + FLY + 500;
		if (t < end) requestAnimationFrame(tick);
		else {
			layer.remove();
			busy = false;
		}
		if (t > end - 400) {
			shout.style.opacity = '0';
		}
	};
	requestAnimationFrame(tick);
}
