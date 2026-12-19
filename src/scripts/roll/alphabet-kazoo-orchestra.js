// Alphabet orchestra: 36 synthesized sounds (Web Audio, no files), a recorder
// for up to 50 sounds, playback with the original timing, and WAV export
// rendered offline.

export const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('');
export const MAX_SOUNDS = 50;
const STORAGE_KEY = 'alphabet-kazoo-orchestra:recording';
const TAIL_SECONDS = 0.8;

// ---------------------------------------------------------------------------
// Sound design
// ---------------------------------------------------------------------------

const PENTA = [0, 2, 4, 7, 9];
const midiToHz = (m) => 440 * 2 ** ((m - 69) / 12);
/** The nth note of a C major pentatonic scale, starting at `baseMidi`. */
const penta = (n, baseMidi) => midiToHz(baseMidi + 12 * Math.floor(n / 5) + PENTA[n % 5]);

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

/** Row 1 (A-I): soft triangle "marimba". */
function marimba(freq) {
	return (ctx, out, t) => {
		const g = env(ctx, out, t, { peak: 0.6, decay: 0.35 });
		osc(ctx, 'triangle', freq, t, 0.4, g);
		const g2 = env(ctx, out, t, { peak: 0.15, decay: 0.08 });
		osc(ctx, 'sine', freq * 4, t, 0.1, g2);
	};
}

/** Row 2 (J-R): chiptune square blip. */
function chip(freq) {
	return (ctx, out, t) => {
		const g = env(ctx, out, t, { peak: 0.22, attack: 0.002, decay: 0.22 });
		const o = osc(ctx, 'square', freq, t, 0.25, g);
		o.frequency.setValueAtTime(freq * 2, t + 0.04);
	};
}

/** Row 3 (S-Z): FM bell. */
function bell(freq) {
	return (ctx, out, t) => {
		const g = env(ctx, out, t, { peak: 0.45, attack: 0.003, decay: 0.55 });
		const carrier = osc(ctx, 'sine', freq, t, 0.6, g);
		const modGain = ctx.createGain();
		modGain.gain.setValueAtTime(freq * 2.5, t);
		modGain.gain.exponentialRampToValueAtTime(1, t + 0.5);
		modGain.connect(carrier.frequency);
		osc(ctx, 'sine', freq * 3.5, t, 0.6, modGain);
	};
}

function kazoo(ctx, out, t) {
	const filter = ctx.createBiquadFilter();
	filter.type = 'bandpass';
	filter.frequency.value = 1400;
	filter.Q.value = 2;
	const g = env(ctx, out, t, { peak: 0.5, attack: 0.03, decay: 0.5 });
	filter.connect(g);
	const o = osc(ctx, 'sawtooth', 300, t, 0.55, filter);
	o.frequency.linearRampToValueAtTime(360, t + 0.15);
	o.frequency.linearRampToValueAtTime(330, t + 0.5);
	const vib = ctx.createGain();
	vib.gain.value = 14;
	vib.connect(o.frequency);
	osc(ctx, 'sine', 7, t, 0.55, vib);
	// The buzz
	const buzz = env(ctx, out, t, { peak: 0.08, attack: 0.03, decay: 0.45 });
	const hp = ctx.createBiquadFilter();
	hp.type = 'highpass';
	hp.frequency.value = 3000;
	hp.connect(buzz);
	const n = noise(ctx);
	n.connect(hp);
	n.start(t);
	n.stop(t + 0.55);
}

function boing(ctx, out, t) {
	const g = env(ctx, out, t, { peak: 0.55, decay: 0.55 });
	const o = osc(ctx, 'sine', 140, t, 0.6, g);
	o.frequency.exponentialRampToValueAtTime(520, t + 0.08);
	const wob = ctx.createGain();
	wob.gain.setValueAtTime(120, t);
	wob.gain.exponentialRampToValueAtTime(5, t + 0.55);
	wob.connect(o.frequency);
	osc(ctx, 'sine', 18, t, 0.6, wob);
}

function laser(ctx, out, t) {
	const g = env(ctx, out, t, { peak: 0.25, attack: 0.002, decay: 0.3 });
	const o = osc(ctx, 'sawtooth', 2400, t, 0.32, g);
	o.frequency.exponentialRampToValueAtTime(90, t + 0.3);
}

function coin(ctx, out, t) {
	const g = env(ctx, out, t, { peak: 0.2, attack: 0.002, decay: 0.4 });
	const o = osc(ctx, 'square', midiToHz(83), t, 0.45, g);
	o.frequency.setValueAtTime(midiToHz(88), t + 0.07);
}

function kick(ctx, out, t) {
	const g = env(ctx, out, t, { peak: 1, attack: 0.002, decay: 0.4 });
	const o = osc(ctx, 'sine', 160, t, 0.45, g);
	o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
}

function noiseHit(type, freq, decay, peak) {
	return (ctx, out, t) => {
		const g = env(ctx, out, t, { peak, attack: 0.001, decay });
		const f = ctx.createBiquadFilter();
		f.type = type;
		f.frequency.value = freq;
		f.connect(g);
		const n = noise(ctx);
		n.connect(f);
		n.start(t);
		n.stop(t + decay + 0.05);
	};
}

function snare(ctx, out, t) {
	noiseHit('highpass', 1200, 0.2, 0.6)(ctx, out, t);
	const g = env(ctx, out, t, { peak: 0.35, attack: 0.001, decay: 0.12 });
	const o = osc(ctx, 'triangle', 220, t, 0.15, g);
	o.frequency.exponentialRampToValueAtTime(140, t + 0.1);
}

function clap(ctx, out, t) {
	for (const offset of [0, 0.012, 0.026]) noiseHit('bandpass', 1500, 0.09, 0.7)(ctx, out, t + offset);
}

function tom(freq) {
	return (ctx, out, t) => {
		const g = env(ctx, out, t, { peak: 0.7, attack: 0.002, decay: 0.35 });
		const o = osc(ctx, 'sine', freq, t, 0.4, g);
		o.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.3);
	};
}

function cowbell(ctx, out, t) {
	const g = env(ctx, out, t, { peak: 0.2, attack: 0.001, decay: 0.3 });
	const f = ctx.createBiquadFilter();
	f.type = 'bandpass';
	f.frequency.value = 800;
	f.connect(g);
	osc(ctx, 'square', 540, t, 0.32, f);
	osc(ctx, 'square', 800, t, 0.32, f);
}

function blip(ctx, out, t) {
	const g = env(ctx, out, t, { peak: 0.25, attack: 0.001, decay: 0.08 });
	osc(ctx, 'sine', 1800, t, 0.1, g);
}

function powerUp(ctx, out, t) {
	const g = env(ctx, out, t, { peak: 0.18, attack: 0.002, decay: 0.5 });
	const o = osc(ctx, 'square', midiToHz(60), t, 0.5, g);
	[60, 64, 67, 72, 76, 79].forEach((m, i) => o.frequency.setValueAtTime(midiToHz(m), t + i * 0.07));
}

/** key -> { name, play(ctx, destination, when) } */
const SOUNDS = {};
KEYS.forEach((key, i) => {
	if (i < 9) SOUNDS[key] = { name: 'marimba', play: marimba(penta(i, 60)) };
	else if (i < 18) SOUNDS[key] = { name: 'chiptune', play: chip(penta(i - 9, 60)) };
	else if (i < 26) SOUNDS[key] = { name: 'bell', play: bell(penta(i - 18, 72)) };
});
Object.assign(SOUNDS, {
	B: { name: 'boing', play: boing },
	K: { name: 'kazoo', play: kazoo },
	X: { name: 'coin', play: coin },
	Z: { name: 'laser zap', play: laser },
	0: { name: 'kick drum', play: kick },
	1: { name: 'snare', play: snare },
	2: { name: 'closed hi-hat', play: noiseHit('highpass', 7000, 0.05, 0.35) },
	3: { name: 'open hi-hat', play: noiseHit('highpass', 6000, 0.35, 0.25) },
	4: { name: 'clap', play: clap },
	5: { name: 'low tom', play: tom(110) },
	6: { name: 'high tom', play: tom(200) },
	7: { name: 'cowbell', play: cowbell },
	8: { name: 'blip', play: blip },
	9: { name: 'power-up', play: powerUp },
});
export { SOUNDS };

/** Master volume plus a compressor so stacked sounds don't clip. */
function masterChain(ctx) {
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
	for (const { k, t } of recording) SOUNDS[k]?.play(ctx, out, t / 1000 + 0.01);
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
	if (!palette) return;

	/** @type {AudioContext | null} */
	let ctx = null;
	let master = null;
	let recording = load();
	let recordingOn = false;
	let recordStart = 0;
	let playTimers = [];

	const buttons = {};
	for (const key of KEYS) {
		const btn = document.createElement('button');
		btn.type = 'button';
		btn.className = `pad ${/\d/.test(key) ? 'drum' : ''} row${KEYS.indexOf(key) < 9 ? 1 : KEYS.indexOf(key) < 18 ? 2 : KEYS.indexOf(key) < 26 ? 3 : 4}`;
		btn.dataset.key = key;
		btn.setAttribute('aria-label', `${key}: ${SOUNDS[key].name}`);
		btn.innerHTML = `<span class="pad-key" aria-hidden="true">${key}</span><span class="pad-name" aria-hidden="true">${SOUNDS[key].name}</span>`;
		btn.addEventListener('click', () => hit(key));
		palette.append(btn);
		buttons[key] = btn;
	}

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

	function hit(key) {
		const c = audio();
		SOUNDS[key].play(c, master, c.currentTime + 0.005);
		flash(key);
		if (recordingOn) {
			const now = performance.now();
			if (!recording.length) recordStart = now;
			recording.push({ k: key, t: Math.round(now - recordStart) });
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
		for (const { k, t } of recording) {
			SOUNDS[k].play(c, master, start + t / 1000);
			playTimers.push(setTimeout(() => flash(k), 50 + t));
		}
		const last = recording[recording.length - 1].t;
		playTimers.push(setTimeout(stopPlayback, last + 600));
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
		sequenceEl.textContent = recording.length ? recording.map((r) => r.k).join(' ') : '(nothing yet)';
		recordBtn.setAttribute('aria-pressed', String(recordingOn));
		recordBtn.textContent = recordingOn ? '■ Stop recording' : '● Record';
		playBtn.disabled = !recording.length;
		exportBtn.disabled = !recording.length;
		clearBtn.disabled = !recording.length && !recordingOn;
	}

	function save() {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(recording));
		} catch {}
	}

	function load() {
		try {
			const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
			if (Array.isArray(data)) {
				return data
					.filter((r) => r && SOUNDS[r.k] && Number.isFinite(r.t) && r.t >= 0)
					.slice(0, MAX_SOUNDS);
			}
		} catch {}
		return [];
	}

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

	document.addEventListener('keydown', (e) => {
		if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
		const target = e.target;
		if (
			target instanceof HTMLElement &&
			(target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
		) {
			return;
		}
		const key = e.key.length === 1 ? e.key.toUpperCase() : '';
		if (SOUNDS[key]) {
			e.preventDefault();
			hit(key);
		}
	});

	if (recording.length) say(`Welcome back! Your last recording (${recording.length} sounds) is still here.`);
	render();
}
