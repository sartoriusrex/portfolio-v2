// Tiny synthesized sound effects for the hidden secrets on the quieter Roll
// pages. Everything is made with Web Audio (no downloads), except `playFile`,
// which plays one of our own files from /sounds/. All of it fails silently
// (no sound is better than a broken page).

let audioCtx = null;

/** The shared AudioContext, created on first use (always from a click/keypress). */
export function audio() {
	audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
	if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
	return audioCtx;
}

/** True when the visitor paused animations (or prefers reduced motion). */
export function still() {
	return document.documentElement.classList.contains('motion-off');
}

function master(ctx, gain = 1) {
	const out = ctx.createGain();
	out.gain.value = gain;
	const comp = ctx.createDynamicsCompressor();
	out.connect(comp).connect(ctx.destination);
	return out;
}

function noiseBuffer(ctx, seconds) {
	const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
	const data = buf.getChannelData(0);
	for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
	return buf;
}

function tone(ctx, dest, { type = 'sine', freq, at, dur, gain = 0.3, attack = 0.01, to }) {
	const o = ctx.createOscillator();
	o.type = type;
	o.frequency.setValueAtTime(freq, at);
	if (to) o.frequency.exponentialRampToValueAtTime(to, at + dur);
	const g = ctx.createGain();
	g.gain.setValueAtTime(0.0001, at);
	g.gain.exponentialRampToValueAtTime(gain, at + attack);
	g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
	o.connect(g).connect(dest);
	o.start(at);
	o.stop(at + dur + 0.05);
	return o;
}

function noise(ctx, dest, { at, dur, gain = 0.3, type = 'bandpass', freq = 1000, q = 1, to }) {
	const src = ctx.createBufferSource();
	src.buffer = noiseBuffer(ctx, dur + 0.05);
	const f = ctx.createBiquadFilter();
	f.type = type;
	f.frequency.setValueAtTime(freq, at);
	if (to) f.frequency.exponentialRampToValueAtTime(to, at + dur);
	f.Q.value = q;
	const g = ctx.createGain();
	g.gain.setValueAtTime(0.0001, at);
	g.gain.exponentialRampToValueAtTime(gain, at + 0.005);
	g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
	src.connect(f).connect(g).connect(dest);
	src.start(at);
	src.stop(at + dur + 0.05);
}

/** A mouse: two tiny high chirps. */
export function squeak() {
	try {
		const ctx = audio();
		const out = master(ctx, 0.9);
		const t = ctx.currentTime + 0.02;
		for (const [d, f] of [
			[0, 2600],
			[0.13, 3100],
			[0.24, 2900],
		]) {
			const o = tone(ctx, out, { type: 'triangle', freq: f, to: f * 1.45, at: t + d, dur: 0.09, gain: 0.5 });
			const lfo = ctx.createOscillator();
			lfo.frequency.value = 40;
			const lg = ctx.createGain();
			lg.gain.value = 180;
			lfo.connect(lg).connect(o.frequency);
			lfo.start(t + d);
			lfo.stop(t + d + 0.12);
		}
	} catch {}
}

/** Fondue: a few thick, low "bloop" drips. */
export function bloop() {
	try {
		const ctx = audio();
		const out = master(ctx, 0.8);
		const t = ctx.currentTime + 0.02;
		[0, 0.35, 0.6, 1.05].forEach((d, i) => {
			tone(ctx, out, { freq: 180 + i * 30, to: 520 + i * 40, at: t + d, dur: 0.14, gain: 0.6 });
		});
	} catch {}
}

/** Stone cracking and crumbling. */
export function crumble() {
	try {
		const ctx = audio();
		const out = master(ctx, 1.2);
		const t = ctx.currentTime + 0.02;
		// The crack.
		noise(ctx, out, { at: t, dur: 0.12, gain: 0.9, type: 'highpass', freq: 1500 });
		tone(ctx, out, { freq: 90, to: 40, at: t, dur: 0.5, gain: 0.8 });
		// The rubble.
		for (let i = 0; i < 26; i++) {
			const d = 0.1 + Math.random() * 1.1;
			noise(ctx, out, {
				at: t + d,
				dur: 0.03 + Math.random() * 0.08,
				gain: 0.15 + Math.random() * 0.35,
				freq: 300 + Math.random() * 2500,
				q: 3,
			});
		}
		noise(ctx, out, { at: t + 0.15, dur: 1.4, gain: 0.25, type: 'lowpass', freq: 900, to: 200 });
	} catch {}
}

/** DUN DUN DUNNN: two short brass stabs and a long, lower one, with a timpani boom. */
export function dunDunDunn() {
	try {
		const ctx = audio();
		const out = master(ctx, 1.3);
		const t = ctx.currentTime + 0.03;
		const brass = (notes, at, dur) => {
			const lp = ctx.createBiquadFilter();
			lp.type = 'lowpass';
			lp.frequency.setValueAtTime(600, at);
			lp.frequency.linearRampToValueAtTime(2400, at + 0.08);
			lp.frequency.exponentialRampToValueAtTime(700, at + dur);
			lp.connect(out);
			for (const f of notes) {
				for (const detune of [-6, 6]) {
					const o = tone(ctx, lp, { type: 'sawtooth', freq: f, at, dur, gain: 0.16, attack: 0.03 });
					o.detune.value = detune;
				}
			}
			// Timpani.
			tone(ctx, out, { freq: notes[0] / 2, to: notes[0] / 2.4, at, dur: Math.min(dur + 0.4, 1.8), gain: 0.9, attack: 0.005 });
			noise(ctx, out, { at, dur: 0.15, gain: 0.4, type: 'lowpass', freq: 400 });
		};
		const n = (semis) => 146.83 * 2 ** (semis / 12); // D3 + semitones
		brass([n(0), n(3), n(7)], t, 0.28);
		brass([n(1), n(4), n(8)], t + 0.42, 0.28);
		brass([n(-2), n(1), n(4), n(8)], t + 0.84, 2.2);
	} catch {}
}

/**
 * Dial-up: touch-tone dialing, one ring, then the handshake screech.
 * Returns the length in seconds.
 * @param {{ ring?: boolean, gain?: number, signal?: AbortSignal }} [opts]
 *   ring: false leaves the ring out (about 4 seconds instead of 5). signal: hangs up early.
 */
export function modem({ ring = true, gain = 1, signal } = {}) {
	try {
		const ctx = audio();
		const out = master(ctx, gain);
		// A quick fade, so hanging up doesn't click.
		signal?.addEventListener('abort', () => out.gain.setTargetAtTime(0, ctx.currentTime, 0.03), { once: true });
		let t = ctx.currentTime + 0.05;
		const rows = [697, 770, 852, 941];
		const cols = [1209, 1336, 1477];
		// Dial 7 random digits.
		for (let i = 0; i < 7; i++) {
			const r = rows[Math.floor(Math.random() * 3)];
			const c = cols[Math.floor(Math.random() * 3)];
			tone(ctx, out, { freq: r, at: t, dur: 0.09, gain: 0.25, attack: 0.003 });
			tone(ctx, out, { freq: c, at: t, dur: 0.09, gain: 0.25, attack: 0.003 });
			t += 0.13;
		}
		// Ring (440 + 480 Hz).
		t += 0.15;
		if (ring) {
			tone(ctx, out, { freq: 440, at: t, dur: 0.7, gain: 0.18, attack: 0.02 });
			tone(ctx, out, { freq: 480, at: t, dur: 0.7, gain: 0.18, attack: 0.02 });
			t += 0.85;
		}
		// Answer tone.
		tone(ctx, out, { freq: 2100, at: t, dur: 0.6, gain: 0.25, attack: 0.01 });
		t += 0.65;
		// Probing bongs.
		for (let i = 0; i < 3; i++) {
			tone(ctx, out, { type: 'square', freq: 1650 + i * 180, at: t, dur: 0.12, gain: 0.12, attack: 0.005 });
			t += 0.14;
		}
		// The screech: warbling FSK + crunchy noise sweeps.
		const end = t + 1.8;
		const fsk = ctx.createOscillator();
		fsk.type = 'square';
		for (let s = t; s < end; s += 0.03) fsk.frequency.setValueAtTime(Math.random() < 0.5 ? 1200 : 2200, s);
		const fg = ctx.createGain();
		fg.gain.setValueAtTime(0.0001, t);
		fg.gain.exponentialRampToValueAtTime(0.13, t + 0.05);
		fg.gain.setValueAtTime(0.13, end - 0.1);
		fg.gain.exponentialRampToValueAtTime(0.0001, end);
		fsk.connect(fg).connect(out);
		fsk.start(t);
		fsk.stop(end + 0.05);
		noise(ctx, out, { at: t + 0.2, dur: 1.5, gain: 0.35, freq: 3000, to: 900, q: 6 });
		noise(ctx, out, { at: t + 0.9, dur: 0.9, gain: 0.3, freq: 700, to: 2800, q: 4 });
		return end - ctx.currentTime;
	} catch {
		return 4;
	}
}

/** A hand slapping the mat. */
export function tap() {
	try {
		const ctx = audio();
		const out = master(ctx, 1);
		const t = ctx.currentTime + 0.01;
		tone(ctx, out, { freq: 140, to: 55, at: t, dur: 0.18, gain: 0.9, attack: 0.002 });
		noise(ctx, out, { at: t, dur: 0.06, gain: 0.5, type: 'lowpass', freq: 1800 });
	} catch {}
}

/** A short rising fanfare (square-wave, 8-bit style). */
export function fanfare() {
	try {
		const ctx = audio();
		const out = master(ctx, 0.7);
		const t = ctx.currentTime + 0.02;
		[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
			tone(ctx, out, { type: 'square', freq: f, at: t + i * 0.12, dur: i === 3 ? 0.6 : 0.11, gain: 0.25, attack: 0.005 });
		});
	} catch {}
}

const buffers = new Map();

/**
 * Play a file from /sounds/ through the shared context, loud.
 * @param {string} url
 * @param {{ gain?: number, rate?: number }} [opts]
 */
export async function playFile(url, { gain = 1.6, rate = 1 } = {}) {
	try {
		const ctx = audio();
		if (!buffers.has(url)) {
			const res = await fetch(url);
			buffers.set(url, await ctx.decodeAudioData(await res.arrayBuffer()));
		}
		const src = ctx.createBufferSource();
		src.buffer = buffers.get(url);
		src.playbackRate.value = rate;
		src.connect(master(ctx, gain));
		src.start();
	} catch {}
}

/** A bird's chirp: two quick rising "tweets", then a short trill (Mongo). */
export function chirp() {
	try {
		const ctx = audio();
		const out = master(ctx, 0.9);
		const t = ctx.currentTime + 0.02;
		for (const [d, f, to, dur] of [
			[0, 2300, 3900, 0.11],
			[0.17, 2500, 4300, 0.12],
			[0.42, 3900, 2900, 0.06],
			[0.5, 4000, 3000, 0.06],
			[0.58, 4100, 3100, 0.06],
			[0.66, 3300, 4700, 0.16],
		])
			tone(ctx, out, { freq: f, to, at: t + d, dur, gain: 0.45, attack: 0.012 });
	} catch {}
}

/** An angry cat hiss (filtered noise). */
export function hiss() {
	try {
		const ctx = audio();
		const out = master(ctx, 1);
		const t = ctx.currentTime + 0.02;
		noise(ctx, out, { at: t, dur: 0.9, gain: 0.5, type: 'highpass', freq: 3000, q: 0.7 });
	} catch {}
}
