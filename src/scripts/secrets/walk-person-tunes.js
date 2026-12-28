// The Walk-person's ten tapes (issue #95): openings of very old melodies that belong to
// nobody anymore, as 80s synth pop, about 5 seconds each. Everything is synthesized here;
// no recordings, and no melodies from songs that still belong to somebody.
//
// A part is a string of "note:steps" ("-" is a rest). "|" is only for reading.

/** @type {{ title: string, by: string, step: number, beat: number, lead: string, second?: string, bass: string }[]} step: seconds; beat: steps between two drum beats */
export const TAPES = [
	{
		title: 'Symphony No. 5', by: 'Beethoven', step: 0.156, beat: 2,
		lead: '-:1 G4:1 G4:1 G4:1 | Eb4:4 | -:1 F4:1 F4:1 F4:1 | D4:4 | -:1 G4:1 G4:1 G4:1 | Eb4:1 Ab4:1 Ab4:1 Ab4:1 | G4:1 Eb5:1 Eb5:1 Eb5:1 | C5:4',
		bass: 'C2:1 C3:1 C2:1 C3:1 | C2:1 C3:1 C2:1 C3:1 | G2:1 G3:1 G2:1 G3:1 | G2:1 G3:1 G2:1 G3:1 | C2:1 C3:1 C2:1 C3:1 | C2:1 C3:1 C2:1 C3:1 | C2:1 C3:1 C2:1 C3:1 | C2:4',
	},
	{
		title: 'Für Elise', by: 'Beethoven', step: 0.15, beat: 3,
		lead: 'E5:1 D#5:1 | E5:1 D#5:1 E5:1 B4:1 D5:1 C5:1 | A4:3 C4:1 E4:1 A4:1 | B4:3 E4:1 G#4:1 B4:1 | C5:3 E4:1 E5:1 D#5:1 | E5:1 D#5:1 E5:1 B4:1 D5:1 C5:1 | A4:3',
		bass: '-:2 | -:6 | A2:1 E3:1 A3:1 A2:3 | E2:1 E3:1 G#3:1 E2:3 | A2:1 E3:1 A3:1 A2:3 | -:6 | A2:3',
	},
	{
		title: 'Toccata in D minor', by: 'Bach', step: 0.085, beat: 6,
		lead: 'A5:1 G5:1 A5:10 -:2 G5:1 F5:1 E5:1 D5:1 C#5:1 D5:9 | A4:1 G4:1 A4:7 -:1 E4:2 F4:2 C#4:2 D4:14',
		second: 'A4:1 G4:1 A4:10 -:2 G4:1 F4:1 E4:1 D4:1 C#4:1 D4:9 | A3:1 G3:1 A3:7 -:1 E3:2 F3:2 C#3:2 D3:14',
		bass: '-:19 D2:3 D3:3 D2:3 | -:16 D2:3 D3:3 D2:3 D3:5',
	},
	{
		title: 'Eine kleine Nachtmusik', by: 'Mozart', step: 0.155, beat: 2,
		lead: 'G4:2 -:1 D4:1 G4:2 -:1 D4:1 | G4:1 D4:1 G4:1 B4:1 D5:2 -:2 | C5:2 -:1 A4:1 C5:2 -:1 A4:1 | C5:1 A4:1 F#4:1 A4:1 D4:2 -:2',
		bass: 'G2:1 G3:1 G2:1 G3:1 G2:1 G3:1 G2:1 G3:1 | G2:1 G3:1 G2:1 G3:1 G2:1 G3:1 G2:1 G3:1 | D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 D2:1 D3:1 | D2:1 D3:1 D2:1 D3:1 D2:4',
	},
	{
		title: 'In the Hall of the Mountain King', by: 'Grieg', step: 0.155, beat: 2,
		lead: 'B3:1 C#4:1 D4:1 E4:1 F#4:1 D4:1 F#4:2 | F4:1 C#4:1 F4:2 E4:1 C4:1 E4:2 | B3:1 C#4:1 D4:1 E4:1 F#4:1 D4:1 F#4:1 B4:1 | A4:1 F#4:1 D4:1 F#4:1 A4:4',
		bass: 'B1:2 F#2:2 B1:2 F#2:2 | B1:2 F#2:2 B1:2 F#2:2 | B1:2 F#2:2 B1:2 F#2:2 | D2:2 A2:2 D2:4',
	},
	{
		title: 'Can-can', by: 'Offenbach', step: 0.14, beat: 2,
		lead: 'C5:4 | D5:1 F5:1 E5:1 D5:1 | G5:2 G5:2 | G5:1 A5:1 E5:1 F5:1 | D5:2 D5:2 | D5:1 F5:1 E5:1 D5:1 | C5:1 C6:1 B5:1 A5:1 | G5:1 F5:1 E5:1 D5:1 | C5:4',
		bass: 'C2:1 C3:1 C2:1 C3:1 | G2:1 G3:1 G2:1 G3:1 | C2:1 C3:1 C2:1 C3:1 | C2:1 C3:1 C2:1 C3:1 | G2:1 G3:1 G2:1 G3:1 | G2:1 G3:1 G2:1 G3:1 | C2:1 C3:1 C2:1 C3:1 | G2:1 G3:1 G2:1 G3:1 | C2:4',
	},
	{
		title: 'William Tell', by: 'Rossini', step: 0.092, beat: 4,
		lead: 'G4:1 G4:1 | G4:2 G4:1 G4:1 G4:2 G4:1 G4:1 | C5:2 D5:2 E5:2 G4:1 G4:1 | G4:2 G4:1 G4:1 C5:2 E5:1 E5:1 | D5:2 B4:2 G4:2 G4:1 G4:1 | G4:2 G4:1 G4:1 G4:2 G4:1 G4:1 | C5:2 D5:2 E5:2 C5:1 E5:1 | G5:5 F5:1 E5:1 D5:1 | C5:2 E5:2 C5:2',
		bass: '-:2 | C2:4 C3:4 | C2:4 C3:4 | C2:4 C3:4 | G2:4 G3:4 | C2:4 C3:4 | C2:4 C3:4 | G2:4 G3:4 | C2:6',
	},
	{
		title: 'Swan Lake', by: 'Tchaikovsky', step: 0.19, beat: 2,
		lead: 'E5:4 A4:1 B4:1 C5:1 D5:1 | E5:3 C5:1 E5:3 C5:1 | E5:3 A4:1 C5:1 A4:1 F4:1 C5:1 | A4:4',
		bass: 'A2:1 A3:1 A2:1 A3:1 | A2:1 A3:1 A2:1 A3:1 | A2:1 A3:1 A2:1 A3:1 | A2:1 A3:1 A2:1 A3:1 | A2:1 A3:1 A2:1 A3:1 | F2:1 F3:1 F2:1 F3:1 | A2:4',
	},
	{
		title: 'Spring', by: 'Vivaldi', step: 0.115, beat: 4,
		lead: 'C5:2 | E5:2 E5:2 E5:2 D5:1 C5:1 | G5:6 G5:1 F5:1 | E5:2 E5:2 E5:2 D5:1 C5:1 | G5:6 G5:1 F5:1 | E5:2 F5:1 G5:1 F5:2 E5:2 | D5:4',
		bass: '-:2 | C2:4 C3:4 | C2:4 C3:4 | C2:4 C3:4 | C2:4 C3:4 | C2:4 C3:4 | G2:4',
	},
	{
		title: 'Turkish March', by: 'Mozart', step: 0.1, beat: 4,
		lead: 'B4:1 A4:1 G#4:1 A4:1 | C5:2 -:2 D5:1 C5:1 B4:1 C5:1 | E5:2 -:2 F5:1 E5:1 D#5:1 E5:1 | B5:1 A5:1 G#5:1 A5:1 B5:1 A5:1 G#5:1 A5:1 | C6:4 A5:2 C6:2 | B5:2 A5:2 G5:2 A5:2 | B5:2 A5:2 G5:2 F#5:2 | E5:4',
		bass: '-:4 | A2:4 A3:4 | A2:4 A3:4 | A2:4 A3:4 | A2:4 A3:4 | E2:4 E3:4 | E2:4 E3:4 | E2:4',
	},
];

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "Eb4" as a MIDI number. */
export const midi = (n) => {
	const [, l, sign, oct] = /^([A-G])([#b]?)(\d)$/.exec(n);
	return 12 * (Number(oct) + 1) + SEMI[l] + (sign === '#' ? 1 : sign === 'b' ? -1 : 0);
};
/** @returns {{ note: number | null, at: number, len: number }[]} in steps */
export function part(s) {
	let at = 0;
	return s.split(/[\s|]+/).filter(Boolean).map((x) => {
		const [n, len] = x.split(':');
		const e = { note: n === '-' ? null : midi(n), at, len: Number(len) };
		at += e.len;
		return e;
	});
}
const steps = (s) => part(s).reduce((n, e) => n + e.len, 0);
/** How long a tape plays, in seconds. */
export const lengthOf = (tape) => steps(tape.lead) * tape.step + 0.3;

/**
 * Plays a tape. @param {BaseAudioContext} a @param {AudioNode} out @param {(typeof TAPES)[number]} tape
 * @param {number} t when @param {number} [vol] @returns {() => void} stop
 */
export function playTape(a, out, tape, t, vol = 0.3) {
	const all = a.createGain();
	all.gain.value = vol;
	all.connect(out);
	/** @type {AudioScheduledSourceNode[]} */
	const on = [];
	const hz = (m) => 440 * 2 ** ((m - 69) / 12);
	const voice = (type, freq, at, len, peak, dest, detune = 0) => {
		const o = a.createOscillator();
		const g = a.createGain();
		o.type = type;
		o.detune.value = detune;
		o.frequency.value = freq;
		g.gain.setValueAtTime(0.0001, at);
		g.gain.exponentialRampToValueAtTime(peak, at + 0.012);
		g.gain.exponentialRampToValueAtTime(peak * 0.5, at + Math.max(0.03, len * 0.7));
		g.gain.exponentialRampToValueAtTime(0.0001, at + len + 0.05);
		o.connect(g).connect(dest);
		o.start(at);
		o.stop(at + len + 0.08);
		on.push(o);
		return o;
	};
	const soft = (freq) => {
		const f = a.createBiquadFilter();
		f.type = 'lowpass';
		f.frequency.value = freq;
		f.connect(all);
		return f;
	};
	const [bright, warm] = [soft(3600), soft(700)];
	const at = (n) => t + n * tape.step;
	for (const [p, peak] of [[tape.lead, 0.2], [tape.second, 0.1]])
		for (const e of p ? part(p) : []) {
			if (e.note === null) continue;
			// Two saws a little apart, and a square an octave up: the 80s.
			for (const d of [-7, 7]) voice('sawtooth', hz(e.note), at(e.at), e.len * tape.step * 0.92, peak, bright, d);
			voice('square', hz(e.note + 12), at(e.at), e.len * tape.step * 0.6, peak * 0.25, bright);
		}
	for (const e of part(tape.bass)) if (e.note !== null) voice('sawtooth', hz(e.note), at(e.at), e.len * tape.step * 0.8, 0.45, warm);

	// Drums: bass drum, snare, and a hi-hat between them.
	const hiss = a.createBuffer(1, Math.ceil(a.sampleRate * 0.2), a.sampleRate);
	const d = hiss.getChannelData(0);
	for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	const hit = (when, type, freq, len, peak) => {
		const s = a.createBufferSource();
		const f = a.createBiquadFilter();
		const g = a.createGain();
		s.buffer = hiss;
		f.type = type;
		f.frequency.value = freq;
		g.gain.setValueAtTime(peak, when);
		g.gain.exponentialRampToValueAtTime(0.0001, when + len);
		s.connect(f).connect(g).connect(all);
		s.start(when);
		s.stop(when + len);
		on.push(s);
	};
	for (let n = 0, i = 0; n < steps(tape.lead); n += tape.beat, i++) {
		if (i % 2) hit(at(n), 'bandpass', 1800, 0.16, 0.5);
		else voice('sine', 120, at(n), 0.12, 0.8, all).frequency.exponentialRampToValueAtTime(42, at(n) + 0.12);
		hit(at(n + tape.beat / 2), 'highpass', 7000, 0.04, 0.14);
	}
	return () => {
		for (const s of on) s.stop();
		all.disconnect();
	};
}
