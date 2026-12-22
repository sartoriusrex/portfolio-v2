// Two showpiece cheat effects, each 6 to 8 s. Esc or a click ends them early
// (and is used up, so it doesn't also pause a game or click the page below):
// - kaioken: a pixel martial artist crouches, screams "KAIOKEN!", bulks up in
//   three stages inside a giant blue flame aura, and the aura bursts.
// - iwanttoplayagame: the screen dims, a creepy clown pedals in on a tiny
//   bike, turns to stare at you... and pops into confetti.
// Fan homages drawn as our own pixel art; every sound is synthesized, except
// the KAI-OH-KEN shout (see voiceShout).

import { audio, claimCheat, dismissOn, hideToast, loop, motionOff, pixelLayer, rand, sprite, toast } from './fx.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const span = (t, a, b) => clamp((t - a) / (b - a));
const ease = (k) => k * k * (3 - 2 * k);
const INK = '#05050c';

/** A gain node into the shared output, so a whole sound can be faded out at once. */
function bus(vol) {
	const a = audio();
	if (!a) return null;
	const g = a.createGain();
	g.gain.value = vol;
	g.connect(a.out);
	return { a, g, nodes: [] };
}

/** Fades a bus out fast and stops its sources (safe to call twice). */
function hush(b) {
	if (!b || b.hushed) return;
	b.hushed = true;
	const now = b.a.currentTime;
	b.g.gain.cancelScheduledValues(now);
	b.g.gain.setValueAtTime(Math.max(0.0001, b.g.gain.value), now);
	b.g.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
	for (const n of b.nodes) {
		try {
			n.stop(now + 0.15);
		} catch {}
	}
	setTimeout(() => b.g.disconnect(), 300);
}

function osc(b, type, freq, at, until) {
	const o = b.a.createOscillator();
	o.type = type;
	o.frequency.setValueAtTime(freq, at);
	o.start(at);
	o.stop(until);
	b.nodes.push(o);
	return o;
}

function noiseSrc(b, at, until) {
	const a = b.a;
	const buf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
	const d = buf.getChannelData(0);
	for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	const s = a.createBufferSource();
	s.buffer = buf;
	s.loop = true;
	s.start(at);
	s.stop(until);
	b.nodes.push(s);
	return s;
}

function env(param, at, points) {
	param.setValueAtTime(0.0001, at);
	for (const [dt, v] of points) param.exponentialRampToValueAtTime(Math.max(0.0001, v), at + dt);
}

// ---------------------------------------------------------------- 5x7 pixel font

const FONT = {
	A: '.###.#...##...#######...##...##...#',
	E: '######....#....####.#....#....#####',
	I: '.###...#....#....#....#....#...###.',
	K: '#...##..#.#.#..##...#.#..#..#.#...#',
	N: '#...##...###..##.#.##..###...##...#',
	O: '.###.#...##...##...##...##...#.###.',
	'!': '..#....#....#....#....#.........#..',
};

function text(g, str, x, y, color, sc) {
	g.fillStyle = color;
	[...str].forEach((ch, i) => {
		const gl = FONT[ch] || '';
		for (let p = 0; p < 35; p++) if (gl[p] === '#') g.fillRect(x + (i * 6 + (p % 5)) * sc, y + Math.floor(p / 5) * sc, sc, sc);
	});
}
const textWidth = (str, sc) => (str.length * 6 - 1) * sc;

/** Text with a thick outline and a drop shadow. */
function bigText(g, str, cx, y, sc) {
	const x = Math.round(cx - textWidth(str, sc) / 2);
	text(g, str, x + 2, y + 3, INK, sc);
	for (const [ox, oy] of [
		[-1, 0],
		[1, 0],
		[0, -1],
		[0, 1],
		[1, 1],
		[-1, -1],
		[1, -1],
		[-1, 1],
	])
		text(g, str, x + ox, y + oy, '#ff2200', sc);
	text(g, str, x, y, '#fff700', sc);
	// A light top half, for a little shine.
	g.save();
	g.beginPath();
	g.rect(x - 2, y - 2, textWidth(str, sc) + 4, Math.round(sc * 2.5) + 2);
	g.clip();
	text(g, str, x, y, '#fffbd0', sc);
	g.restore();
}

// ================================================================ kaioken

const SKIN = '#f2c08f';
const SKIN_D = '#c98a5a';
const SKIN_L = '#ffdcb4';
const GI = '#ff8a00';
const GI_D = '#c25400';
const GI_L = '#ffb347';
const BLUE = '#2346d6';
const BLUE_D = '#13247a';

const HEAD_ROWS = [
	'......K.....K.....',
	'..K...KK...KK..K..',
	'..KK..KKK.KKK.KK..',
	'...KKKKKKKKKKKKK..',
	'K..KKKKKKKKKKKKK..K',
	'.KKKKKKKKKKKKKKKKK.',
	'..KKKKKKKKKKKKKKKK',
	'.KKKKKKKKKKKKKKKKK.',
	'KKKKsKKKsKKsKKKsKKK',
	'..KKssKsssssKsssKK.',
	'...KsKKsssssKKssK..',
	'...ssswessswesss...',
	'..dssssssssssssd...',
	'....ssssssdsssss...',
	'....ssssssssssss...',
	'.....ssssssssss....',
	'......dssssssd.....',
];
const HEAD = sprite(HEAD_ROWS, { K: INK, s: SKIN, d: SKIN_D, w: '#fefefe', e: INK });
const HEAD_H = HEAD_ROWS.length;

/** A thick line of squares from (x1,y1) to (x2,y2); width(u) per step. */
function limb(g, x1, y1, x2, y2, width, color) {
	const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) + 1;
	for (let i = 0; i <= n; i++) {
		const u = i / n;
		const w = width(u);
		const c = typeof color === 'function' ? color(u) : color;
		if (!c) continue;
		g.fillStyle = c;
		g.fillRect(Math.round(lerp(x1, x2, u) - w / 2), Math.round(lerp(y1, y2, u) - w / 2), Math.round(w), Math.round(w));
	}
}

/**
 * The fighter, front view. cx = center, fy = feet. bulk 0..3 (muscle stage),
 * crouch 0..1, scream = mouth open.
 */
function drawFighter(g, cx, fy, { bulk = 0, crouch = 0, scream = false }) {
	cx = Math.round(cx);
	const b = bulk;
	const hipY = Math.round(fy - 19 + crouch * 5);
	const torsoTop = Math.round(hipY - 14 - b * 0.7);
	const shoulderHW = 7 + b * 1.6;
	const waistHW = 5 + b * 0.8;

	// Legs: baggy gi pants, knees out when crouching.
	for (const s of [-1, 1]) {
		for (let y = hipY; y < fy - 3; y++) {
			const k = (y - hipY) / (fy - 3 - hipY);
			const mid = cx + s * (lerp(3 + b * 0.4, 6 + crouch * 3 + b * 0.8, k) + Math.sin(k * Math.PI) * crouch * 3);
			const w = lerp(6.5 + b * 0.6, 4.5 + b * 0.3, k) + Math.sin(k * Math.PI) * 1.5;
			const x0 = Math.round(mid - w / 2);
			const x1 = Math.round(mid + w / 2);
			g.fillStyle = GI;
			g.fillRect(x0, y, x1 - x0, 1);
			// Inner edge in shadow, outer edge lit.
			g.fillStyle = GI_D;
			g.fillRect(s < 0 ? x1 - 1 : x0, y, 1, 1);
			g.fillStyle = GI_L;
			if (k > 0.2 && k < 0.7) g.fillRect(s < 0 ? x0 : x1 - 1, y, 1, 1);
		}
		// Boots.
		const bx = Math.round(cx + s * (6 + crouch * 3 + b * 0.8) - 3);
		g.fillStyle = BLUE;
		g.fillRect(bx - (s < 0 ? 1 : 0), fy - 4, 7, 3);
		g.fillStyle = BLUE_D;
		g.fillRect(bx - (s < 0 ? 1 : 0), fy - 1, 7, 1);
		g.fillStyle = '#f5d300';
		g.fillRect(bx, fy - 4, 6 - (s < 0 ? 1 : 0), 1);
	}

	// Torso: orange gi, blue undershirt in a V at the neck.
	const tH = hipY - torsoTop;
	for (let y = torsoTop; y < hipY; y++) {
		const k = (y - torsoTop) / tH;
		const hw = Math.round(lerp(shoulderHW, waistHW, Math.pow(k, 0.7)));
		g.fillStyle = GI;
		g.fillRect(cx - hw, y, hw * 2 + 1, 1);
		g.fillStyle = GI_L;
		g.fillRect(cx - hw, y, 1, 1);
		g.fillStyle = GI_D;
		g.fillRect(cx + hw - 1, y, 2, 1);
		const v = Math.round(4 + b * 0.5 - (y - torsoTop) * 0.75);
		if (v >= 0) {
			g.fillStyle = BLUE;
			g.fillRect(cx - v, y, v * 2 + 1, 1);
			g.fillStyle = GI_D;
			g.fillRect(cx - v - 1, y, 1, 1);
			g.fillRect(cx + v + 1, y, 1, 1);
		}
	}
	// Chest muscles pushing at the gi.
	if (b >= 1) {
		g.fillStyle = GI_D;
		const py = torsoTop + 7 + Math.round(b * 0.3);
		for (let i = 1; i <= Math.round(2 + b); i++) {
			g.fillRect(cx - i - 1, py - (i > 2 ? 1 : 0), 1, 1);
			g.fillRect(cx + i + 1, py - (i > 2 ? 1 : 0), 1, 1);
		}
		g.fillStyle = GI_L;
		g.fillRect(cx - Math.round(3 + b), torsoTop + 4, 2, 1);
	}
	// Belt with the knot's tails.
	const bw = Math.round(waistHW + 1);
	g.fillStyle = BLUE;
	g.fillRect(cx - bw, hipY - 2, bw * 2 + 1, 3);
	g.fillStyle = BLUE_D;
	g.fillRect(cx - bw, hipY, bw * 2 + 1, 1);
	g.fillRect(cx + 1, hipY + 1, 2, 3);
	g.fillStyle = BLUE;
	g.fillRect(cx + 1, hipY - 2, 2, 2);
	g.fillRect(cx + 2, hipY + 1, 1, 4);

	// Arms: elbows out, fists clenched at the hips.
	for (const s of [-1, 1]) {
		const sx = cx + s * (shoulderHW - 1.5);
		const sy = torsoTop + 2.5;
		const ex = cx + s * (shoulderHW + 4 + b * 1.2);
		const ey = torsoTop + 9 + b * 0.4;
		const fx = cx + s * (waistHW + 3 + b * 0.8);
		const fyy = hipY - 2;
		const upper = (u) => 3 + b * 0.55 + Math.pow(Math.sin(u * Math.PI), 1.5) * (0.5 + b * 0.5);
		const fore = (u) => 2.6 + b * 0.5 + Math.sin(u * Math.PI) * b * 0.25;
		// Dark outline first, then the arm.
		limb(g, sx, sy, ex, ey, (u) => upper(u) + 1, SKIN_D);
		limb(g, ex, ey, fx, fyy, (u) => fore(u) + 1, SKIN_D);
		limb(g, sx, sy, ex, ey, upper, (u) => (u < 0.25 ? BLUE : SKIN));
		limb(g, ex, ey, fx, fyy, fore, (u) => (u > 0.75 ? BLUE : SKIN));
		if (b >= 1) {
			// Biceps shine, a shadow under it, and the elbow crease.
			const bx = Math.round(lerp(sx, ex, 0.55));
			const by = Math.round(lerp(sy, ey, 0.55));
			g.fillStyle = SKIN_L;
			g.fillRect(bx - s * Math.round(b * 0.6), by - Math.round(b * 0.6), 2, 1 + Math.round(b * 0.4));
			g.fillStyle = SKIN_D;
			g.fillRect(bx + s * Math.round(1 + b * 0.5), by + 1, 1, 2);
			g.fillRect(Math.round(ex) - s, Math.round(ey) - 1, 1, 2);
		}
		// Fist.
		const fw = Math.round(3.5 + b * 0.4);
		const fxx = Math.round(fx - fw / 2);
		g.fillStyle = SKIN_D;
		g.fillRect(fxx - 1, fyy, fw + 2, fw + 1);
		g.fillStyle = SKIN;
		g.fillRect(fxx, fyy, fw, fw);
		g.fillStyle = SKIN_D;
		g.fillRect(fxx, fyy + 1, fw, 1);
	}

	// Neck and head.
	const nw = Math.round(4 + b * 0.8);
	g.fillStyle = SKIN;
	g.fillRect(cx - Math.floor(nw / 2), torsoTop - 3, nw, 4);
	g.fillStyle = SKIN_D;
	g.fillRect(cx - Math.floor(nw / 2), torsoTop - 3, nw, 1);
	const hx = cx - 9;
	const hy = torsoTop - 2 - HEAD_H;
	g.drawImage(HEAD, hx, hy);
	// Mouth.
	if (scream) {
		g.fillStyle = '#5a0010';
		g.fillRect(hx + 7, hy + 13, 5, 3);
		g.fillRect(hx + 8, hy + 16, 3, 1);
		g.fillStyle = '#fefefe';
		g.fillRect(hx + 7, hy + 13, 5, 1);
	} else {
		g.fillStyle = SKIN_D;
		g.fillRect(hx + 8, hy + 14, 3, 1);
	}
}

/** The aura's flame body: rows of flickering width, dark blue edge to pale core. */
function drawAura(g, cx, fy, height, halfW, t, alpha = 1, veil = false) {
	if (height < 2) return;
	const bottom = fy + 3;
	const top = bottom - height;
	for (let y = Math.floor(top); y <= bottom; y++) {
		const v = (bottom - y) / height; // 0 at the feet, 1 at the tip
		const shape = Math.sin(Math.pow(clamp(v), 0.55) * Math.PI) * (v < 0.12 ? 0.75 + v * 2 : 1);
		// Ripples running up the edges.
		const flick = Math.sin(y * 0.55 + t * 13) * 1.6 + Math.sin(y * 0.23 - t * 7) * 2.2 + Math.sin(y * 1.3 + t * 21) * 0.8;
		const hw = halfW * shape + flick * (0.3 + v);
		if (hw < 1) continue;
		const bands = [
			[hw, `rgba(26,60,255,${0.85 * alpha})`],
			[hw - 2, `rgba(8,170,254,${0.85 * alpha})`],
			[hw - 4, `rgba(8,247,254,${0.75 * alpha})`],
			[hw - 7, `rgba(200,250,255,${0.55 * alpha})`],
		];
		for (const [w, c] of veil ? bands.slice(0, 1) : bands) {
			if (w < 1) continue;
			g.fillStyle = c;
			const off = Math.round(Math.sin(y * 0.4 + t * 5) * 0.8);
			g.fillRect(Math.round(cx - w + off), y, Math.round(w * 2), 1);
		}
	}
}

/** Flame tongues licking up off the aura's tip and sides. */
function drawTongues(g, cx, fy, height, halfW, t) {
	for (let i = 0; i < 9; i++) {
		const ph = (t * 1.7 + i * 0.37) % 1;
		const side = ((i * 7) % 9) / 8 - 0.5; // -0.5..0.5
		const x = cx + side * halfW * 1.3;
		const base = fy - height * (0.55 + (0.5 - Math.abs(side)) * 0.6);
		const y = base - ph * height * 0.35;
		const len = Math.round((1 - ph) * 7) + 1;
		g.fillStyle = ph < 0.5 ? 'rgba(8,247,254,0.8)' : 'rgba(26,60,255,0.7)';
		g.fillRect(Math.round(x), Math.round(y), 2, len);
	}
}

/** The deep power-up roar: detuned saws and noise, both opening up over 4 s. */
function roarSound() {
	const b = bus(1);
	if (!b) return null;
	const { a } = b;
	const t = a.currentTime + 0.05;
	const END = t + 6;
	// The roar and wind run through a duck gain, so the shout can cut through.
	b.duck = a.createGain();
	b.duck.connect(b.g);
	const f = a.createBiquadFilter();
	f.type = 'lowpass';
	f.Q.value = 6;
	f.frequency.setValueAtTime(120, t);
	f.frequency.exponentialRampToValueAtTime(260, t + 1);
	f.frequency.exponentialRampToValueAtTime(1600, t + 4.3);
	const g = a.createGain();
	env(g.gain, t, [
		[0.9, 0.12],
		[4.3, 0.32],
		[4.55, 0.36],
		[5.6, 0.0001],
	]);
	f.connect(g).connect(b.duck);
	for (const [fr, type] of [
		[36, 'sawtooth'],
		[36.7, 'sawtooth'],
		[18, 'square'],
		[54.2, 'sawtooth'],
	]) {
		const o = osc(b, type, fr, t, END);
		o.frequency.exponentialRampToValueAtTime(fr * 1.2, t + 1);
		o.frequency.exponentialRampToValueAtTime(fr * 3.4, t + 4.3);
		o.connect(f);
	}
	// Wind and rumble.
	const n = noiseSrc(b, t, END);
	const nf = a.createBiquadFilter();
	nf.type = 'bandpass';
	nf.Q.value = 0.8;
	nf.frequency.setValueAtTime(200, t);
	nf.frequency.exponentialRampToValueAtTime(2200, t + 4.4);
	const ng = a.createGain();
	env(ng.gain, t, [
		[1, 0.05],
		[4.3, 0.28],
		[5.5, 0.0001],
	]);
	n.connect(nf).connect(ng).connect(b.duck);
	// The burst: a boom and a big whoosh.
	const bt = t + 4.35;
	const boom = osc(b, 'sine', 90, bt, bt + 1.2);
	boom.frequency.exponentialRampToValueAtTime(30, bt + 1);
	const bg = a.createGain();
	env(bg.gain, bt, [
		[0.02, 0.6],
		[1.1, 0.0001],
	]);
	boom.connect(bg).connect(b.g);
	return b;
}

// The shout is a ~1.3 s, 7 KB voice clip: Piper TTS (github.com/OHF-Voice/piper1-gpl),
// voice "en_US-john-medium" (Bryce Beattie, trained on public-domain LibriVox
// recordings; model card: public domain), saying "Kai! Oh! Ken!", then cut
// tight and pitched up a little higher each syllable with ffmpeg (KEN loudest),
// with light compression, grit and a short echo.
const SHOUT_URL = '/sounds/kaioken.mp3';
let shoutClip = null;

/** The decoded clip, fetched on first use only (null if it can't load or decode). */
function loadShout(a) {
	if (!shoutClip) {
		shoutClip = fetch(SHOUT_URL)
			.then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
			.then((buf) => new Promise((ok, fail) => a.decodeAudioData(buf, ok, fail)))
			.catch(() => {
				shoutClip = null; // try again next time
				return null;
			});
	}
	return shoutClip;
}

/**
 * "KAI-OH-KEN!" `at` s from now on bus `b`: the voice clip, or the synth below
 * if the clip isn't decoded in time. Either way it plays through `b`, so
 * hush(b) cuts it.
 */
function voiceShout(b, at) {
	if (!b) return;
	const { a } = b;
	const t = a.currentTime + 0.02 + at;
	let done = false;
	// Pull the roar down under the voice, then let it swell back.
	if (b.duck) {
		const d = b.duck.gain;
		d.setValueAtTime(1, t - 0.08);
		d.linearRampToValueAtTime(0.12, t);
		d.setValueAtTime(0.12, t + 1.15);
		d.linearRampToValueAtTime(1, t + 1.5);
	}
	const synth = () => {
		if (done || b.hushed) return;
		done = true;
		shout(b, Math.max(0, t - 0.02 - a.currentTime));
	};
	// Give up on the file shortly before the shout is due.
	const timer = setTimeout(synth, Math.max(0, at - 0.15) * 1000);
	loadShout(a).then((buf) => {
		if (done || b.hushed) return;
		if (!buf || a.currentTime > t - 0.03) return synth();
		done = true;
		clearTimeout(timer);
		const src = a.createBufferSource();
		src.buffer = buf;
		const g = a.createGain();
		g.gain.value = 1.2;
		src.connect(g).connect(b.g);
		src.start(t);
		b.nodes.push(src);
	});
}

/** Fallback "KAI-O-KEN!": a gravelly sawtooth voice pushed through moving vowel formants. */
function shout(b, at) {
	if (!b) return;
	const { a } = b;
	const t = a.currentTime + 0.02 + at;
	const END = t + 1.25;
	const src = osc(b, 'sawtooth', 190, t, END);
	src.frequency.setValueAtTime(190, t);
	src.frequency.linearRampToValueAtTime(230, t + 0.4);
	src.frequency.linearRampToValueAtTime(290, t + 0.55);
	src.frequency.linearRampToValueAtTime(260, t + 1.2);
	// Vibrato with a growl.
	const lfo = osc(b, 'sine', 7, t, END);
	const lg = a.createGain();
	lg.gain.value = 9;
	lfo.connect(lg).connect(src.frequency);
	const shaper = a.createWaveShaper();
	const curve = new Float32Array(256);
	for (let i = 0; i < 256; i++) {
		const x = (i / 255) * 2 - 1;
		curve[i] = Math.tanh(x * 3);
	}
	shaper.curve = curve;
	src.connect(shaper);
	// Vowels: ka (a) . i . o . KEN (e), formants F1/F2.
	const steps = [
		[0, 800, 1250],
		[0.17, 330, 2300],
		[0.3, 520, 900],
		[0.52, 560, 1850],
		[1.0, 500, 1700],
	];
	const vg = a.createGain();
	env(vg.gain, t, [
		[0.03, 0.5],
		[0.15, 0.45],
		[0.2, 0.3],
		[0.5, 0.35],
		[0.56, 0.6],
		[1.0, 0.5],
		[1.2, 0.0001],
	]);
	for (const which of [1, 2]) {
		const f = a.createBiquadFilter();
		f.type = 'bandpass';
		f.Q.value = which === 1 ? 5 : 8;
		for (const s of steps) f.frequency.linearRampToValueAtTime(s[which], t + s[0]);
		shaper.connect(f).connect(vg);
	}
	vg.connect(b.g);
	// The K's: two short clicks of noise.
	for (const kt of [0, 0.5]) {
		const n = noiseSrc(b, t + kt, t + kt + 0.06);
		const hf = a.createBiquadFilter();
		hf.type = 'highpass';
		hf.frequency.value = 2500;
		const ng = a.createGain();
		env(ng.gain, t + kt, [
			[0.005, 0.35],
			[0.05, 0.0001],
		]);
		n.connect(hf).connect(ng).connect(b.g);
	}
}

/** One heavy breath out: a soft puff of filtered noise. */
function pant(b, at) {
	if (!b) return;
	const { a } = b;
	const t = a.currentTime + 0.02 + at;
	const n = noiseSrc(b, t, t + 0.4);
	const f = a.createBiquadFilter();
	f.type = 'bandpass';
	f.Q.value = 1.2;
	f.frequency.setValueAtTime(1300, t);
	f.frequency.exponentialRampToValueAtTime(700, t + 0.35);
	const g = a.createGain();
	env(g.gain, t, [
		[0.06, 0.16],
		[0.35, 0.0001],
	]);
	n.connect(f).connect(g).connect(b.g);
}

/** A short thud for each muscle stage. */
function pump(b, at) {
	if (!b) return;
	const { a } = b;
	const t = a.currentTime + 0.02 + at;
	const o = osc(b, 'sine', 150, t, t + 0.3);
	o.frequency.exponentialRampToValueAtTime(45, t + 0.25);
	const g = a.createGain();
	env(g.gain, t, [
		[0.01, 0.5],
		[0.25, 0.0001],
	]);
	o.connect(g).connect(b.g);
}

/** Pixel scale for the kaioken scene: the fighter is ~46 px tall, the aura ~110. */
function kaiScale() {
	return Math.max(2, Math.min(Math.floor(innerHeight / 124), Math.floor(innerWidth / 64)));
}

/**
 * KAIOKEN: crouch, scream, three muscle stages in a giant blue flame aura,
 * then the aura bursts and he stands there panting in what's left of the glow.
 * ~7.7 s. Returns false if the screen is taken.
 */
export function kaioken() {
	const release = claimCheat({ quiet: true });
	if (!release) return false;
	const { g, W, H, remove } = pixelLayer(kaiScale());
	const cx = Math.round(W / 2);
	const fy = H - Math.max(6, Math.round(H * 0.08));
	const auraW = Math.min(W / 2 - 2, 30);
	const auraH = Math.min(fy - 4, 118);
	const tsc = clamp(Math.floor((W - 6) / 48), 1, 3);
	let ended = false;
	let stopLoop = () => {};
	let timer = 0;
	let snd = null;

	const finish = () => {
		if (ended) return;
		ended = true;
		stopLoop();
		clearTimeout(timer);
		undo();
		hush(snd);
		remove();
		hideToast();
		release();
	};
	const undo = dismissOn(finish, { swallowClicks: true });

	if (motionOff()) {
		// One still frame: the powered-up pose inside the aura.
		g.fillStyle = 'rgba(5,5,20,0.72)';
		g.fillRect(0, 0, W, H);
		drawAura(g, cx, fy, auraH, auraW, 0.6);
		drawFighter(g, cx, fy, { bulk: 3, scream: true });
		drawAura(g, cx, fy, auraH * 0.92, auraW * 0.85, 0.9, 0.06, true);
		bigText(g, 'KAIOKEN!', cx, Math.max(3, Math.round(H * 0.1)), tsc);
		toast('KAIOKEN! Power level: Over 9000!', 3200, '#08f7fe');
		snd = bus(1);
		pump(snd, 0);
		timer = setTimeout(finish, 3200);
		return true;
	}

	snd = roarSound();
	voiceShout(snd, 1.35);
	const STAGES = [2.0, 2.7, 3.4];
	STAGES.forEach((s) => pump(snd, s));
	const sparks = [];
	const rocks = [];
	for (let i = 0; i < 10; i++) rocks.push({ x: cx + rand(-auraW * 1.6, auraW * 1.6), y: fy + rand(-1, 2), vy: rand(-14, -5), s: Math.round(rand(1, 3)), at: rand(1.5, 3) });
	let sparkClock = 0;
	let told = false;
	// After the burst (4.4 s) he holds the pose, panting in a softly pulsing
	// leftover glow, until everything fades out from OUT to DUR.
	const OUT = 6.8;
	const DUR = 7.7;
	for (let i = 0; i < 4; i++) pant(snd, 4.95 + i * 0.7);

	stopLoop = loop((dt, t) => {
		if (ended) return false;
		g.setTransform(1, 0, 0, 1, 0, 0);
		g.clearRect(0, 0, W, H);
		const out = span(t, OUT, DUR);
		const fade = Math.min(span(t, 0, 0.35), 1 - out);
		// Dim the page.
		g.fillStyle = `rgba(5,5,20,${0.72 * fade})`;
		g.fillRect(0, 0, W, H);
		g.globalAlpha = fade;

		// Screen shake from the scream to the burst, strongest at the end.
		const shaking = t > 1.35 && t < 4.9;
		const amp = shaking ? 0.6 + span(t, 1.35, 4.4) * 2.2 : 0;
		const sx = Math.round(Math.sin(t * 57) * amp);
		const sy = Math.round(Math.cos(t * 43) * amp * 0.6);
		g.setTransform(1, 0, 0, 1, sx, sy);

		const crouch = t < 0.4 ? 0 : t < 1.3 ? ease(span(t, 0.4, 1.0)) : 1 - ease(span(t, 1.35, 1.8));
		// Panting after the burst: shoulders heave (a pixel or two), mouth open on each breath.
		const breath = Math.sin((t - 4.9) * Math.PI * 2 * 1.4);
		const heave = ease(span(t, 4.9, 5.3)) * (0.2 + 0.2 * breath);
		let bulk = 0;
		for (const s of STAGES) if (t >= s) bulk += 1;
		// Each stage swells past its size, then settles.
		for (const s of STAGES) if (t >= s && t < s + 0.25) bulk += 0.4 * (1 - (t - s) / 0.25);

		// Aura height: a flicker while crouching, then grows stage by stage.
		const grow = t < 1.35 ? 0.12 * span(t, 0.5, 1.3) : lerp(0.25, 1, ease(span(t, 1.35, 3.6)));
		// The burst blows the aura out, then it settles back to his size.
		const burst = span(t, 4.4, 5.1) * (1 - ease(span(t, 5.1, 6.0)));
		const ah = auraH * grow * (1 + burst * 0.5);
		const aw = auraW * Math.sqrt(grow) * (1 + burst * 1.2);
		// It fades to a leftover glow that pulses slowly (under once a second).
		const auraAlpha = t < 5.4 ? 1 - 0.62 * ease(span(t, 4.5, 5.4)) : 0.38 + 0.07 * Math.sin((t - 5.4) * 5);
		drawAura(g, cx, fy, ah, aw, t, auraAlpha);
		if (t > 1.35) {
			g.globalAlpha = fade * Math.min(1, auraAlpha * 1.6);
			drawTongues(g, cx, fy, ah, aw, t);
			g.globalAlpha = fade;
		}

		// Rocks lifting off the ground.
		for (const r of rocks) {
			if (t < r.at) continue;
			r.y += r.vy * dt * (t > 4.4 ? 3 : 1);
			g.fillStyle = '#7d7468';
			g.fillRect(Math.round(r.x), Math.round(r.y), r.s, r.s);
			g.fillStyle = '#4a443c';
			g.fillRect(Math.round(r.x), Math.round(r.y) + r.s - 1, r.s, 1);
		}

		const scream = (t > 1.35 && t < 4.6) || (t > 4.9 && breath > 0.2);
		drawFighter(g, cx, fy, { bulk, crouch: crouch + heave, scream });
		// A thin veil of aura over him, so he's inside the flame.
		if (ah > 10) drawAura(g, cx, fy, ah * 0.92, aw * 0.85, t + 0.3, 0.06 * auraAlpha, true);

		// Sparks rising through the aura.
		sparkClock += dt * (t > 1.35 && t < 4.6 ? 40 : 6);
		while (sparkClock > 1) {
			sparkClock -= 1;
			sparks.push({ x: cx + rand(-aw, aw), y: fy - rand(0, ah * 0.6), vy: rand(-60, -25), life: rand(0.3, 0.8) });
		}
		if (t > 4.4 && t < 4.5) {
			// The burst throws sparks outward.
			for (let k = 0; k < 6; k++) sparks.push({ x: cx + rand(-aw, aw), y: fy - rand(0, ah), vy: rand(-90, -40), vx: rand(-80, 80), life: rand(0.4, 0.9) });
		}
		for (let i = sparks.length - 1; i >= 0; i--) {
			const p = sparks[i];
			p.life -= dt;
			if (p.life <= 0) {
				sparks.splice(i, 1);
				continue;
			}
			p.y += p.vy * dt;
			p.x += (p.vx ?? 0) * dt;
			g.fillStyle = p.life > 0.35 ? '#fefefe' : '#08f7fe';
			g.fillRect(Math.round(p.x), Math.round(p.y), 1, p.life > 0.5 ? 2 : 1);
		}

		g.setTransform(1, 0, 0, 1, 0, 0);
		// A pale blue wash on each stage (3 in 1.4 s) and one at the burst.
		let wash = 0;
		for (const s of STAGES) if (t >= s && t < s + 0.18) wash = Math.max(wash, 0.22 * (1 - (t - s) / 0.18));
		if (t >= 4.4 && t < 4.9) wash = Math.max(wash, 0.55 * (1 - (t - 4.4) / 0.5));
		if (wash > 0) {
			g.fillStyle = `rgba(190,245,255,${wash})`;
			g.fillRect(0, 0, W, H);
		}

		// KAIOKEN! slams in with the scream.
		if (t > 1.35 && t < 4.3) {
			const slam = 1 - ease(span(t, 1.35, 1.55));
			let sc = tsc + Math.round(slam * 2);
			// On a narrow screen the slam can't go wider than the screen.
			while (sc > 1 && textWidth('KAIOKEN!', sc) > W - 4) sc -= 1;
			const ty = Math.max(3, Math.round(H * 0.1)) - Math.round(slam * 3);
			g.globalAlpha = fade * (1 - span(t, 3.9, 4.3));
			bigText(g, 'KAIOKEN!', cx + sx, ty + sy, sc);
		}
		g.globalAlpha = 1;
		if (t > 4.45 && !told) {
			told = true;
			toast('Power level: Over 9000!', 3500, '#08f7fe');
		}
		if (t > DUR) {
			finish();
			return false;
		}
	});
	return true;
}

// ================================================================ iwanttoplayagame

const CLOWN_COLORS = {
	h: '#1d1d2b', // hair
	H: '#4b4b66',
	W: '#fefefe',
	w: '#cfcfdc',
	k: '#05050c', // eye sockets
	R: '#e0102a',
	r: '#8a0010',
	C: '#fefefe', // ruffle
	c: '#9a9ab0',
	S: '#1c1c28', // suit
	s: '#5a5a78',
	Y: '#f5d300',
};
const EDGE = '#5a5a7a';

/** The sprite with a 1 px outline around it (so dark bits read on a dark page). */
function outlined(src, color = EDGE) {
	const c = document.createElement('canvas');
	c.width = src.width + 2;
	c.height = src.height + 2;
	const g = c.getContext('2d');
	for (const [x, y] of [
		[0, 1],
		[2, 1],
		[1, 0],
		[1, 2],
	])
		g.drawImage(src, x, y);
	g.globalCompositeOperation = 'source-in';
	g.fillStyle = color;
	g.fillRect(0, 0, c.width, c.height);
	g.globalCompositeOperation = 'source-over';
	g.drawImage(src, 1, 1);
	return c;
}
const clownSprite = (rows) => outlined(sprite(rows, CLOWN_COLORS));

// Facing left. Eye at (3, 6) of the head.
const SIDE_HEAD = clownSprite([
	'......hhhhh.....',
	'....hhhhhhhhh...',
	'...hhHhhhhhhhh..',
	'..WWWWWWhhhhhhh.',
	'.WWWWWWWWWhhhhh.',
	'.WkkWWWWWWWhhhh.',
	'.WkkWWWWWWWWhhh.',
	'RRRWWWWWWWWWhh..',
	'RRRWWWRRRWWWWh..',
	'.RWWWWRWWRWWW...',
	'.WWWWWRWRRWWW...',
	'.rRRWWWRWWWWw...',
	'..WWWWWWWWWw....',
	'...wWWWWWWw.....',
]);
const SIDE_BODY = clownSprite([
	'..CcCCcCCcCCc...',
	'.cCCcCCcCCcCCc..',
	'..RRrSSSSSSSS...',
	'..WsSSSSSSSSSs..',
	'..WsSSSSSSSSSSs.',
	'..WsSSSSSSSSSSs.',
	'..WsSSSSSSSSSSs.',
	'...sSSSSSSSSSs..',
	'...sSSSSSSSSSSs.',
	'...sSSSSSSSSSSS.',
]);
// Facing us. Eyes at (3, 6) and (11, 6) of the head.
const FRONT_HEAD = clownSprite([
	'....hhhhhhh....',
	'..hhhhhhhhhhh..',
	'.hhhhhHhhhhhhh.',
	'.hWWWWWWWWWWWh.',
	'.WWWWWWWWWWWWW.',
	'.WkkkWWWWWkkkW.',
	'.WkkkWWWWWkkkW.',
	'.WkkkWWRWWkkkW.',
	'.WWWWWRRRWWWWW.',
	'.RRRWWWRWWWRRR.',
	'.RWRWWWWWWWRWR.',
	'.RRRWrRRRrWRRR.',
	'..WWWWrrrWWWW..',
	'...wWWWWWWWw...',
	'.....wwwww.....',
]);
const FRONT_BODY = clownSprite([
	'.CcCCcCCcCCcCCcC.',
	'cCCcCCcCCcCCcCCcC',
	'..sSSSRRrRRSSSs..',
	'.sSSSSSWWWSSSSSs.',
	'sSSsSSSWWWSSSsSSs',
	'sSSsSSSWRWSSSsSSs',
	'sSSsSSSWWWSSSsSSs',
	'sSSsSSSWRWSSSsSSs',
	'.SS.sSSSSSSSSs.SS',
	'....sSSSSSSSSs...',
]);
const SHOE = outlined(sprite(['..RRR..', '.RRRRRR', 'RRRRRRR', 'rrrrrrr'], CLOWN_COLORS));
const SHOE_FRONT = outlined(sprite(['.RRR.', 'RRRRR', 'RRRRR', 'rrrrr'], CLOWN_COLORS));

const FRAME = '#ff3cf0';
const FRAME_D = '#9a1f90';
const TIRE = '#2e2e3c';
const RIM = '#bdbdcc';
const PANTS = '#4b4b66';
const PANTS_L = '#7a7a9a';

/** A small wheel with spokes, rotated by angle. */
function wheel(g, x, y, r, angle) {
	for (let dy = -r; dy <= r; dy++)
		for (let dx = -r; dx <= r; dx++) {
			const d = Math.hypot(dx, dy);
			if (d > r + 0.3 || d <= r - 2) continue;
			g.fillStyle = d > r - 1.2 ? TIRE : RIM;
			g.fillRect(x + dx, y + dy, 1, 1);
		}
	g.fillStyle = RIM;
	for (let k = 0; k < 2; k++) {
		const a = angle + (k * Math.PI) / 2;
		for (let s = -r + 2; s <= r - 2; s++) g.fillRect(Math.round(x + Math.cos(a) * s), Math.round(y + Math.sin(a) * s), 1, 1);
	}
	g.fillStyle = '#fff700';
	g.fillRect(x, y, 1, 1);
}

function line(g, x1, y1, x2, y2, color, w = 1) {
	const n = Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))) || 1;
	g.fillStyle = color;
	for (let i = 0; i <= n; i++) g.fillRect(Math.round(lerp(x1, x2, i / n)), Math.round(lerp(y1, y2, i / n)), w, w);
}

/** A leg: thigh and shin, two px wide with a lit edge, and the big shoe. */
function leg(g, hx, hy, kx, ky, px, py, near) {
	line(g, hx, hy, kx, ky, near ? PANTS : '#22222f', 2);
	line(g, kx, ky, px, py - 2, near ? PANTS : '#22222f', 2);
	if (near) {
		line(g, hx, hy - 1, kx, ky - 1, PANTS_L, 1);
		// Striped sock.
		g.fillStyle = '#fefefe';
		g.fillRect(px, py - 2, 2, 1);
		g.fillStyle = '#e0102a';
		g.fillRect(px, py - 1, 2, 1);
	}
	g.drawImage(SHOE, px - 5, py - 2);
}

/** Side view, facing left. x = left end of the bike, gy = ground. */
function drawRider(g, x, gy, spin, headFront, glow) {
	x = Math.round(x);
	const r = 5;
	const fw = x + r;
	const rw = x + 21;
	const wy = gy - r;
	const head = [x + 9, wy - 9]; // head tube
	const crank = [x + 15, wy - 1];
	const seat = [x + 17, wy - 10];
	const pa = spin * 1.2;
	const p1 = [crank[0] + Math.round(Math.cos(pa) * 3), crank[1] + Math.round(Math.sin(pa) * 3)];
	const p2 = [crank[0] - Math.round(Math.cos(pa) * 3), crank[1] - Math.round(Math.sin(pa) * 3)];
	const hip = [seat[0] - 1, seat[1] - 1];
	// Knees up high: the bike is far too small for him.
	const knee = (p) => [Math.round(hip[0] - 7 + (p[0] - crank[0]) * 0.5), Math.round(wy - 14 + (p[1] - crank[1]) * 0.6)];
	leg(g, ...hip, ...knee(p2), ...p2, false);
	// Frame.
	line(g, head[0], head[1], fw, wy, FRAME, 1); // fork
	line(g, head[0] + 1, head[1], fw + 1, wy, FRAME_D, 1);
	line(g, head[0], head[1] + 1, crank[0], crank[1], FRAME, 1); // down tube
	line(g, head[0], head[1], seat[0], seat[1] + 1, FRAME, 1); // top tube
	line(g, crank[0], crank[1], seat[0], seat[1], FRAME_D, 1); // seat tube
	line(g, crank[0], crank[1], rw, wy, FRAME, 1); // chain stay
	line(g, seat[0], seat[1] + 1, rw, wy, FRAME_D, 1); // seat stay
	line(g, head[0], head[1], head[0] - 1, head[1] - 6, RIM, 1); // stem
	g.fillStyle = RIM;
	g.fillRect(head[0] - 4, head[1] - 6, 4, 1); // bars
	g.fillStyle = '#fff700';
	g.fillRect(head[0] - 6, head[1] - 7, 2, 2); // horn bulb
	wheel(g, fw, wy, r, spin);
	wheel(g, rw, wy, r, spin);
	g.fillStyle = '#9a9ab0';
	g.fillRect(crank[0] - 1, crank[1] - 1, 3, 3);
	// Body on the seat, leaning toward the bars.
	const bx = seat[0] - 13;
	const by = seat[1] - 10;
	g.drawImage(SIDE_BODY, bx, by);
	leg(g, ...hip, ...knee(p1), ...p1, true);
	// Arm to the bars, white glove.
	line(g, bx + 6, by + 4, head[0] - 2, head[1] - 6, '#46465e', 2);
	g.fillStyle = '#fefefe';
	g.fillRect(head[0] - 3, head[1] - 7, 2, 2);
	const hy = by - 13;
	if (headFront) {
		g.drawImage(FRONT_HEAD, bx, hy - 1);
		eyes(g, [bx + 4, hy + 6], [bx + 12, hy + 6], glow);
	} else {
		g.drawImage(SIDE_HEAD, bx, hy);
		eyes(g, [bx + 4, hy + 7], null, glow);
	}
}

/** The bike seen from the front, him staring straight at us. x = center. */
function drawRiderFront(g, x, gy, glow) {
	x = Math.round(x);
	const wy = gy - 5;
	const bodyTop = wy - 22;
	const headTop = bodyTop - 15;
	// Legs splayed out to the pedals, big shoes.
	for (const s of [-1, 1]) {
		line(g, x + s * 3, wy - 13, x + s * 8, wy - 10, PANTS, 2);
		line(g, x + s * 8, wy - 10, x + s * 6, wy - 2, PANTS, 2);
		g.fillStyle = '#fefefe';
		g.fillRect(x + s * 6, wy - 3, 2, 1);
		g.drawImage(SHOE_FRONT, x + s * 6 - 2, wy - 2);
	}
	// Front wheel edge-on, fork, bars.
	g.fillStyle = TIRE;
	g.fillRect(x - 1, wy - 5, 2, 11);
	g.fillStyle = RIM;
	g.fillRect(x - 1, wy - 1, 2, 1);
	g.fillStyle = FRAME;
	g.fillRect(x - 3, wy - 9, 1, 9);
	g.fillRect(x + 2, wy - 9, 1, 9);
	g.fillRect(x - 3, wy - 10, 6, 2);
	g.drawImage(FRONT_BODY, x - 9, bodyTop - 1);
	g.fillStyle = RIM;
	g.fillRect(x - 10, wy - 13, 21, 1);
	g.fillRect(x, wy - 12, 1, 2);
	g.fillStyle = '#fff700';
	g.fillRect(x - 12, wy - 14, 2, 2);
	// Gloved hands on the bars.
	g.fillStyle = '#fefefe';
	g.fillRect(x - 9, wy - 14, 2, 2);
	g.fillRect(x + 8, wy - 14, 2, 2);
	g.drawImage(FRONT_HEAD, x - 8, headTop - 1);
	eyes(g, [x - 4, headTop + 6], [x + 4, headTop + 6], glow);
}

/** Red pupils; glow 0..1 makes them burn with a small halo. */
function eyes(g, a, b, glow) {
	for (const p of b ? [a, b] : [a]) {
		const [x, y] = p;
		if (glow > 0) {
			g.fillStyle = `rgba(255,40,30,${0.45 * glow})`;
			g.fillRect(x - 1, y, 3, 1);
			g.fillRect(x, y - 1, 1, 3);
		}
		g.fillStyle = glow > 0.5 ? '#ff3b2b' : '#8a0010';
		g.fillRect(x, y, 1, 1);
	}
}

function disc(g, x, y, r) {
	for (let dy = -r; dy <= r; dy++) {
		const w = Math.round(Math.sqrt(r * r - dy * dy));
		g.fillRect(x - w, y + dy, w * 2 + 1, 1);
	}
}

function ring(g, x, y, r, th) {
	for (let a = 0; a < Math.PI * 2; a += 2 / r) g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), th, th);
}

const CONFETTI = ['#ff3cf0', '#00ffff', '#fff700', '#39ff14', '#ff9500', '#7a8cff', '#fefefe', '#e0102a'];

function squeak(b, at, pitch = 1) {
	if (!b) return;
	const { a } = b;
	const t = a.currentTime + 0.02 + at;
	for (const [dt, f0, f1] of [
		[0, 1700, 2500],
		[0.09, 2300, 1600],
	]) {
		const o = osc(b, 'sine', f0 * pitch, t + dt, t + dt + 0.1);
		o.frequency.exponentialRampToValueAtTime(f1 * pitch, t + dt + 0.08);
		const g = a.createGain();
		env(g.gain, t + dt, [
			[0.01, 0.07],
			[0.08, 0.0001],
		]);
		o.connect(g).connect(b.g);
	}
}

/** The slow creak of him turning around. */
function creak(b, at) {
	if (!b) return;
	const { a } = b;
	const t = a.currentTime + 0.02 + at;
	const o = osc(b, 'sawtooth', 140, t, t + 0.7);
	o.frequency.linearRampToValueAtTime(95, t + 0.65);
	const f = a.createBiquadFilter();
	f.type = 'bandpass';
	f.frequency.value = 900;
	f.Q.value = 9;
	// Ratchety: amplitude chopped by a fast square.
	const am = osc(b, 'square', 23, t, t + 0.7);
	const amg = a.createGain();
	amg.gain.value = 0.5;
	const g = a.createGain();
	g.gain.value = 0;
	env(g.gain, t, [
		[0.05, 0.25],
		[0.5, 0.2],
		[0.68, 0.0001],
	]);
	am.connect(amg).connect(g.gain);
	o.connect(f).connect(g).connect(b.g);
}

/** Pop + a party horn's buzzy blowout. */
function partyHorn(b, at) {
	if (!b) return;
	const { a } = b;
	const t = a.currentTime + 0.02 + at;
	// Pop.
	const n = noiseSrc(b, t, t + 0.2);
	const nf = a.createBiquadFilter();
	nf.type = 'lowpass';
	nf.frequency.value = 2500;
	const ng = a.createGain();
	env(ng.gain, t, [
		[0.004, 0.7],
		[0.15, 0.0001],
	]);
	n.connect(nf).connect(ng).connect(b.g);
	// Horn: a reedy buzz, flutter, pitch rising as it unrolls.
	const h = t + 0.05;
	const o = osc(b, 'sawtooth', 330, h, h + 0.9);
	o.frequency.linearRampToValueAtTime(400, h + 0.15);
	o.frequency.linearRampToValueAtTime(420, h + 0.75);
	o.frequency.linearRampToValueAtTime(360, h + 0.85);
	const o2 = osc(b, 'square', 333, h, h + 0.9);
	o2.frequency.linearRampToValueAtTime(404, h + 0.15);
	const f = a.createBiquadFilter();
	f.type = 'bandpass';
	f.frequency.value = 1300;
	f.Q.value = 1.6;
	const g = a.createGain();
	env(g.gain, h, [
		[0.04, 0.22],
		[0.75, 0.2],
		[0.88, 0.0001],
	]);
	const flutter = osc(b, 'triangle', 28, h, h + 0.9);
	const fg = a.createGain();
	fg.gain.value = 0.08;
	flutter.connect(fg).connect(g.gain);
	o.connect(f);
	o2.connect(f);
	f.connect(g).connect(b.g);
}

function clownScale() {
	return clamp(Math.round(Math.min(innerWidth / 64, innerHeight / 62)), 3, 8);
}

/**
 * "I want to play a game.": the screen dims, a creepy clown pedals in on a
 * tiny bike, turns, stares... and pops into confetti. ~6 s. Returns false if
 * the screen is taken.
 */
export function playAGame() {
	const release = claimCheat({ quiet: true });
	if (!release) return false;
	const { g, W, H, remove, layer } = pixelLayer(clownScale());
	const gy = H - Math.max(4, Math.round(H * 0.12));
	const mid = Math.round(W / 2);
	let ended = false;
	let stopLoop = () => {};
	const timers = [];
	const snd = bus(1);

	const finish = () => {
		if (ended) return;
		ended = true;
		stopLoop();
		timers.forEach(clearTimeout);
		undo();
		hush(snd);
		remove();
		hideToast();
		release();
	};
	const undo = dismissOn(finish, { swallowClicks: true });

	if (motionOff()) {
		// Him, still, staring; then the dark fades away (no confetti).
		g.fillStyle = 'rgba(0,0,0,0.62)';
		g.fillRect(0, 0, W, H);
		drawRiderFront(g, mid, gy, 1);
		toast('I want to play a game…', 0, '#ff2b2b');
		timers.push(
			setTimeout(() => {
				layer.style.transition = 'opacity 900ms linear';
				layer.style.opacity = '0';
				toast('Just kidding. You win!', 0, '#fff700');
			}, 2800),
			setTimeout(finish, 4400),
		);
		return true;
	}

	const STOP = 2.5; // arrives
	const HEAD = 2.95; // head turns to us
	const BODY = 3.55; // whole bike turns
	const BOOM = 4.75; // confetti
	const DUR = 6.4;
	const startX = W + 4;
	const endX = mid - 12;
	let lastTurn = 0;
	const confetti = [];
	let told = 0;

	stopLoop = loop((dt, t) => {
		if (ended) return false;
		g.clearRect(0, 0, W, H);
		const dim = Math.min(ease(span(t, 0, 0.8)), 1 - ease(span(t, 5.4, DUR)));
		g.fillStyle = `rgba(0,0,0,${0.62 * dim})`;
		g.fillRect(0, 0, W, H);

		if (t < BOOM) {
			// Roll in, slowing to a stop (ease-out), wheels turning with distance.
			const k = span(t, 0.4, STOP);
			const ek = 1 - (1 - k) * (1 - k);
			const x = lerp(startX, endX, ek);
			const spin = (startX - x) / 5;
			const turns = Math.floor(spin / Math.PI);
			if (turns !== lastTurn) {
				lastTurn = turns;
				squeak(snd, 0, t < STOP - 0.6 ? 1 : 0.85);
			}
			const bob = t < STOP && Math.floor(spin * 0.6) % 2 ? 1 : 0;
			const glow = ease(span(t, BODY + 0.2, BODY + 0.9));
			if (t < BODY) drawRider(g, x, gy - bob, -spin, t >= HEAD, t >= HEAD ? glow : 0);
			else drawRiderFront(g, x + 12, gy, glow);
			if (!told && t > HEAD) {
				told = 1;
				creak(snd, 0);
				toast('I want to play a game…', 0, '#ff2b2b');
			}
			if (told === 1 && t > BODY) {
				told = 2;
				creak(snd, 0);
			}
		} else {
			if (told < 3) {
				told = 3;
				partyHorn(snd, 0);
				toast('Just kidding. You win!', 2400, '#fff700');
				const ox = mid;
				const oy = gy - 25;
				for (let i = 0; i < 220; i++) {
					const a = rand(0, Math.PI * 2);
					const v = rand(20, 110);
					confetti.push({
						x: ox + rand(-6, 6),
						y: oy + rand(-12, 14),
						vx: Math.cos(a) * v,
						vy: Math.sin(a) * v - 35,
						c: CONFETTI[i % CONFETTI.length],
						ph: rand(0, 6),
						rate: rand(6, 14),
						long: Math.random() < 0.3,
					});
				}
			}
			const since = t - BOOM;
			// The pop: one bright puff, then a ring blowing outward.
			const oy = gy - 25;
			if (since < 0.08) {
				g.fillStyle = '#fefefe';
				disc(g, mid, oy, 9);
			} else if (since < 0.45) {
				const k = (since - 0.08) / 0.37;
				const r = Math.round(9 + k * 26);
				g.fillStyle = `rgba(254,254,254,${0.8 * (1 - k)})`;
				ring(g, mid, oy, r, 1);
				g.fillStyle = `rgba(255,247,0,${0.7 * (1 - k)})`;
				ring(g, mid, oy, Math.round(r * 0.75), 1);
			}
			for (const p of confetti) {
				p.vx *= 1 - 1.6 * dt;
				p.vy = p.vy * (1 - 1.2 * dt) + 70 * dt;
				p.x += (p.vx + Math.sin(t * 4 + p.ph) * 6) * dt;
				p.y += p.vy * dt;
				const w = Math.abs(Math.cos(t * p.rate + p.ph)) > 0.4 ? 2 : 1;
				g.globalAlpha = 1 - span(t, 5.6, DUR);
				g.fillStyle = p.c;
				g.fillRect(Math.round(p.x), Math.round(p.y), p.long ? 1 : w, p.long ? 3 : 1);
			}
			g.globalAlpha = 1;
		}
		if (t > DUR) {
			finish();
			return false;
		}
	});
	return true;
}
