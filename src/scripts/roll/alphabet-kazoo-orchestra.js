// Alphabet orchestra: 36 synthesized sounds (Web Audio, no files), a recorder
// for up to 50 sounds, playback with the original timing, and WAV export
// rendered offline.

/** US QWERTY rows, top to bottom, with each row's left offset in key widths. */
export const ROWS = [
	{ keys: '1234567890', offset: 0 },
	{ keys: 'QWERTYUIOP', offset: 0.5 },
	{ keys: 'ASDFGHJKL', offset: 0.75 },
	{ keys: 'ZXCVBNM', offset: 1.25 },
];
export const MAX_SOUNDS = 100;
const STORAGE_KEY = 'alphabet-kazoo-orchestra:recording';
const TAIL_SECONDS = 1.6;

// ---------------------------------------------------------------------------
// Sound design
// ---------------------------------------------------------------------------

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const midiToHz = (m) => 440 * 2 ** ((m - 69) / 12);
export const noteName = (m) => `${NAMES[m % 12]}${Math.floor(m / 12) - 1}`;

/**
 * Like a piano turned on its side: the bottom row is the lowest, notes rise
 * left to right, and each row up carries on where the one below stopped.
 * White keys of C major from C2 (Z) to C7 (0); Shift or the Sharp button
 * plays the black key just above.
 */
export const KEY_MIDI = {};
[...ROWS].reverse().flatMap((r) => [...r.keys]).forEach((key, n) => {
	KEY_MIDI[key] = 36 + 12 * Math.floor(n / 7) + MAJOR[n % 7];
});

const noiseBuffers = new WeakMap();
function noise(ctx) {
	let buffer = noiseBuffers.get(ctx);
	if (!buffer) {
		buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
		noiseBuffers.set(ctx, buffer);
	}
	const src = ctx.createBufferSource();
	src.buffer = buffer;
	return src;
}

/** Gain node with a quick attack and exponential decay. */
function env(ctx, out, t, { peak = 0.5, attack = 0.005, decay = 0.3 } = {}) {
	const g = ctx.createGain();
	g.gain.setValueAtTime(0.0001, t);
	g.gain.exponentialRampToValueAtTime(peak, t + attack);
	g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
	g.connect(out);
	return g;
}

function osc(ctx, type, freq, t, dur, dest) {
	const o = ctx.createOscillator();
	o.type = type;
	o.frequency.setValueAtTime(freq, t);
	o.connect(dest);
	o.start(t);
	o.stop(t + dur + 0.05);
	return o;
}

/** Piano-ish: a few decaying harmonics plus a soft hammer tap. */
function piano(ctx, out, t, freq) {
	const len = Math.max(0.5, Math.min(2.2, 260 / freq));
	[
		[1, 0.55],
		[2, 0.22],
		[3, 0.1],
		[4, 0.05],
	].forEach(([h, peak], i) => {
		const g = env(ctx, out, t, { peak, attack: 0.004, decay: len / (1 + i * 0.6) });
		osc(ctx, i ? 'sine' : 'triangle', freq * h * (1 + i * 0.0007), t, len, g);
	});
	const hp = ctx.createBiquadFilter();
	hp.type = 'bandpass';
	hp.frequency.value = Math.min(freq * 6, 9000);
	hp.connect(env(ctx, out, t, { peak: 0.05, attack: 0.001, decay: 0.03 }));
	const n = noise(ctx);
	n.connect(hp);
	n.start(t);
	n.stop(t + 0.05);
}

function marimba(ctx, out, t, freq) {
	osc(ctx, 'triangle', freq, t, 0.4, env(ctx, out, t, { peak: 0.6, decay: 0.35 }));
	osc(ctx, 'sine', freq * 4, t, 0.1, env(ctx, out, t, { peak: 0.15, decay: 0.08 }));
}

function chip(ctx, out, t, freq) {
	const o = osc(ctx, 'square', freq, t, 0.25, env(ctx, out, t, { peak: 0.2, attack: 0.002, decay: 0.22 }));
	o.frequency.setValueAtTime(freq * 2, t + 0.04);
	o.frequency.setValueAtTime(freq, t + 0.08);
}

function bell(ctx, out, t, freq) {
	const g = env(ctx, out, t, { peak: 0.4, attack: 0.003, decay: 0.9 });
	const carrier = osc(ctx, 'sine', freq, t, 1, g);
	const modGain = ctx.createGain();
	modGain.gain.setValueAtTime(freq * 2.5, t);
	modGain.gain.exponentialRampToValueAtTime(1, t + 0.8);
	modGain.connect(carrier.frequency);
	osc(ctx, 'sine', freq * 3.5, t, 1, modGain);
}

function kazoo(ctx, out, t, freq) {
	const filter = ctx.createBiquadFilter();
	filter.type = 'bandpass';
	filter.frequency.value = Math.max(1400, freq * 3);
	filter.Q.value = 2;
	filter.connect(env(ctx, out, t, { peak: 0.5, attack: 0.03, decay: 0.5 }));
	const o = osc(ctx, 'sawtooth', freq * 0.97, t, 0.55, filter);
	o.frequency.linearRampToValueAtTime(freq, t + 0.08);
	const vib = ctx.createGain();
	vib.gain.value = freq * 0.03;
	vib.connect(o.frequency);
	osc(ctx, 'sine', 6.5, t, 0.55, vib);
}

export const INSTRUMENTS = { piano, marimba, chiptune: chip, bell, kazoo };

/** Play one recorded/live note: { k, s (sharp), i (instrument) }. */
export function playNote(ctx, out, when, { k, s, i }) {
	const m = KEY_MIDI[k] + (s ? 1 : 0);
	(INSTRUMENTS[i] || piano)(ctx, out, when, midiToHz(m));
}

/** Master volume plus a compressor so stacked sounds don't clip. */
export function masterChain(ctx) {
	const gain = ctx.createGain();
	gain.gain.value = 0.55;
	const comp = ctx.createDynamicsCompressor();
	comp.threshold.value = -12;
	comp.knee.value = 6;
	comp.ratio.value = 12;
	comp.attack.value = 0.003;
	comp.release.value = 0.15;
	gain.connect(comp);
	comp.connect(ctx.destination);
	return gain;
}

// ---------------------------------------------------------------------------
// Offline render + WAV
// ---------------------------------------------------------------------------

/** Render a recording ([{ k, t }] with t in ms) to an AudioBuffer. */
export async function renderRecording(recording, sampleRate = 44100) {
	const end = (recording.length ? recording[recording.length - 1].t / 1000 : 0) + TAIL_SECONDS;
	const ctx = new OfflineAudioContext(1, Math.ceil(end * sampleRate), sampleRate);
	const out = masterChain(ctx);
	for (const r of recording) playNote(ctx, out, r.t / 1000 + 0.01, r);
	return ctx.startRendering();
}

/** 16-bit PCM WAV, header written by hand. */
export function encodeWav(buffer) {
	const channels = buffer.numberOfChannels;
	const { sampleRate, length } = buffer;
	const dataSize = length * channels * 2;
	const view = new DataView(new ArrayBuffer(44 + dataSize));
	const ascii = (offset, s) => [...s].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
	ascii(0, 'RIFF');
	view.setUint32(4, 36 + dataSize, true);
	ascii(8, 'WAVE');
	ascii(12, 'fmt ');
	view.setUint32(16, 16, true); // fmt chunk size
	view.setUint16(20, 1, true); // PCM
	view.setUint16(22, channels, true);
	view.setUint32(24, sampleRate, true);
	view.setUint32(28, sampleRate * channels * 2, true); // byte rate
	view.setUint16(32, channels * 2, true); // block align
	view.setUint16(34, 16, true); // bits per sample
	ascii(36, 'data');
	view.setUint32(40, dataSize, true);
	const data = [];
	for (let c = 0; c < channels; c++) data.push(buffer.getChannelData(c));
	let offset = 44;
	for (let i = 0; i < length; i++) {
		for (let c = 0; c < channels; c++) {
			const s = Math.max(-1, Math.min(1, data[c][i]));
			view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
			offset += 2;
		}
	}
	return new Blob([view], { type: 'audio/wav' });
}

// ---------------------------------------------------------------------------
// The tape: one recording, shared by this page and terminal mode's piano
// ---------------------------------------------------------------------------

const SAVED = 'orchestra:saved';

/** @param {{ k: string, s: number, i: string, t: number }[]} recording */
export function saveRecording(recording) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(recording));
	} catch {}
	document.dispatchEvent(new CustomEvent(SAVED, { detail: recording }));
}

/** @returns {{ k: string, s: number, i: string, t: number }[]} */
export function loadRecording() {
	try {
		const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
		if (Array.isArray(data)) {
			return data
				.filter((r) => r && KEY_MIDI[r.k] && Number.isFinite(r.t) && r.t >= 0)
				.map((r) => ({ k: r.k, t: r.t, s: r.s ? 1 : 0, i: INSTRUMENTS[r.i] ? r.i : 'piano' }))
				.slice(0, MAX_SOUNDS);
		}
	} catch {}
	return [];
}

// ---------------------------------------------------------------------------
// UI
// ---------------------------------------------------------------------------

export function init() {
	const palette = document.getElementById('palette');
	const recordBtn = document.getElementById('record');
	const playBtn = document.getElementById('play');
	const clearBtn = document.getElementById('clear');
	const exportBtn = document.getElementById('export');
	const counter = document.getElementById('counter');
	const sequenceEl = document.getElementById('sequence');
	const statusEl = document.getElementById('status');
	const sharpBtn = document.getElementById('sharp');
	const instrumentSel = document.getElementById('instrument');
	if (!palette) return;
	let sharpLatched = false;

	/** @type {AudioContext | null} */
	let ctx = null;
	let master = null;
	let recording = loadRecording();
	let recordingOn = false;
	let recordStart = 0;
	let playTimers = [];

	const buttons = {};
	ROWS.forEach((row, r) => {
		const rowEl = document.createElement('div');
		rowEl.className = `key-row row${r + 1}`;
		rowEl.style.setProperty('--offset', String(row.offset));
		for (const key of row.keys) {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'pad';
			btn.dataset.key = key;
			btn.setAttribute('aria-label', `${key}: ${noteName(KEY_MIDI[key])}`);
			btn.innerHTML = `<span class="pad-key" aria-hidden="true">${key}</span><span class="pad-name" aria-hidden="true">${noteName(KEY_MIDI[key])}</span>`;
			// Every finger plays, also several at once: phones send no click for those.
			// A click without a finger or mouse before it comes from Enter, Space or a screen reader.
			let lifted = -Infinity;
			btn.addEventListener('pointerdown', (e) => {
				if (e.button !== 0) return;
				lifted = Infinity;
				hit(key, e.shiftKey || sharpLatched);
			});
			for (const type of ['pointerup', 'pointercancel', 'pointerleave'])
				btn.addEventListener(type, () => {
					if (lifted !== Infinity) return;
					lifted = performance.now();
					audio(); // phones only let sound start once the finger lifts
				});
			btn.addEventListener('click', (e) => {
				if (performance.now() - lifted > 400) hit(key, e.shiftKey || sharpLatched);
			});
			rowEl.append(btn);
			buttons[key] = btn;
		}
		palette.append(rowEl);
	});
	const label = (r) => noteName(KEY_MIDI[r.k] + (r.s ? 1 : 0));

	function audio() {
		if (!ctx) {
			ctx = new AudioContext();
			master = masterChain(ctx);
		}
		if (ctx.state === 'suspended') ctx.resume();
		return ctx;
	}

	function flash(key) {
		const btn = buttons[key];
		btn.classList.remove('lit');
		void btn.offsetWidth;
		btn.classList.add('lit');
		clearTimeout(btn._t);
		btn._t = setTimeout(() => btn.classList.remove('lit'), 180);
	}

	function hit(key, sharp) {
		const c = audio();
		const note = { k: key, s: sharp ? 1 : 0, i: instrumentSel.value };
		playNote(c, master, c.currentTime + 0.005, note);
		flash(key);
		if (recordingOn) {
			const now = performance.now();
			if (!recording.length) recordStart = now;
			recording.push({ ...note, t: Math.round(now - recordStart) });
			if (recording.length >= MAX_SOUNDS) {
				setRecording(false);
				say(`Recording full: ${MAX_SOUNDS} sounds.`);
			}
			save();
			render();
		}
	}

	function setRecording(on) {
		stopPlayback();
		recordingOn = on;
		if (on) {
			recording = [];
			save();
			say(`Recording. Play up to ${MAX_SOUNDS} sounds.`);
		} else if (recording.length) {
			say(`Recorded ${recording.length} sounds.`);
		}
		render();
	}

	function stopPlayback() {
		playTimers.forEach(clearTimeout);
		playTimers = [];
		playBtn.textContent = '▶ Play';
	}

	function play() {
		if (playTimers.length) {
			stopPlayback();
			say('Stopped.');
			return;
		}
		if (!recording.length) return;
		if (recordingOn) setRecording(false);
		const c = audio();
		const start = c.currentTime + 0.05;
		for (const r of recording) {
			playNote(c, master, start + r.t / 1000, r);
			playTimers.push(setTimeout(() => flash(r.k), 50 + r.t));
		}
		const last = recording[recording.length - 1].t;
		playTimers.push(setTimeout(stopPlayback, last + 1200));
		playBtn.textContent = '■ Stop';
		say('Playing your masterpiece.');
	}

	async function exportWav() {
		if (!recording.length) return;
		if (recordingOn) setRecording(false);
		exportBtn.disabled = true;
		say('Rendering WAV…');
		try {
			const blob = encodeWav(await renderRecording(recording));
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = 'kazoo-orchestra.wav';
			document.body.append(a);
			a.click();
			a.remove();
			setTimeout(() => URL.revokeObjectURL(url), 10000);
			say(`Saved kazoo-orchestra.wav (${Math.round(blob.size / 1024)} KB).`);
		} catch (err) {
			console.error(err);
			say('Sorry, the export failed in this browser.');
		} finally {
			render();
		}
	}

	function say(text) {
		statusEl.textContent = text;
	}

	function render() {
		counter.textContent = `${recording.length} / ${MAX_SOUNDS}`;
		sequenceEl.textContent = recording.length ? recording.map(label).join(' ') : '(nothing yet)';
		recordBtn.setAttribute('aria-pressed', String(recordingOn));
		recordBtn.textContent = recordingOn ? '■ Stop recording' : '● Record';
		playBtn.disabled = !recording.length;
		exportBtn.disabled = !recording.length;
		clearBtn.disabled = !recording.length && !recordingOn;
	}

	const save = () => saveRecording(recording);
	// Terminal mode records onto the same tape: show what it left there.
	document.addEventListener(SAVED, (e) => {
		const tape = /** @type {CustomEvent} */ (e).detail;
		if (tape === recording) return;
		stopPlayback();
		recordingOn = false;
		// A copy: the terminal keeps adding to its own.
		recording = [...tape];
		say(tape.length ? `Your last recording has ${tape.length} sounds.` : '');
		render();
	});

	recordBtn.addEventListener('click', () => setRecording(!recordingOn));
	playBtn.addEventListener('click', play);
	exportBtn.addEventListener('click', exportWav);
	clearBtn.addEventListener('click', () => {
		stopPlayback();
		recordingOn = false;
		recording = [];
		save();
		say('Cleared.');
		render();
	});

	sharpBtn.addEventListener('click', () => {
		sharpLatched = !sharpLatched;
		sharpBtn.setAttribute('aria-pressed', String(sharpLatched));
		palette.classList.toggle('sharp', sharpLatched);
	});

	// Physical key positions (event.code), so Shift+1 is still "1", sharp.
	document.addEventListener('keydown', (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
		const target = e.target;
		if (
			target instanceof HTMLElement &&
			(target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
		) {
			return;
		}
		const m = /^(?:Key|Digit)([A-Z0-9])$/.exec(e.code);
		if (m && KEY_MIDI[m[1]]) {
			e.preventDefault();
			hit(m[1], e.shiftKey || sharpLatched);
		}
	});

	if (recording.length) say(`Welcome back! Your last recording (${recording.length} sounds) is still here.`);
	render();
}
