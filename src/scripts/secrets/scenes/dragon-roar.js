// The dragon's roar: a deep growling voice (three detuned saws, roughened about 25 times a
// second and overdriven, so that small speakers get something of it too) over a rush of breath.

export const ROAR = 1.5; // seconds

/** @param {BaseAudioContext} a @param {AudioNode} out @param {number} t when @returns {() => void} hush */
export function roar(a, out, t) {
	const end = t + ROAR;
	const all = a.createGain();
	// Swells fast, holds, and dies away.
	all.gain.setValueAtTime(0.0001, t);
	all.gain.exponentialRampToValueAtTime(0.5, t + 0.18);
	all.gain.setValueAtTime(0.5, t + 0.85);
	all.gain.exponentialRampToValueAtTime(0.0001, end);
	all.connect(out);

	// The mouth opens, and closes again.
	const mouth = a.createBiquadFilter();
	mouth.type = 'lowpass';
	mouth.Q.value = 2;
	mouth.frequency.setValueAtTime(180, t);
	mouth.frequency.exponentialRampToValueAtTime(900, t + 0.4);
	mouth.frequency.exponentialRampToValueAtTime(160, end);
	mouth.connect(all);

	const drive = a.createWaveShaper();
	drive.curve = Float32Array.from({ length: 512 }, (_, i) => Math.tanh((i / 256 - 1) * 3.5));
	drive.connect(mouth);
	const throat = a.createGain();
	throat.gain.value = 0.6;
	throat.connect(drive);
	const nodes = [];
	const run = (o) => (o.start(t), o.stop(end), nodes.push(o), o);
	const rattle = run(Object.assign(a.createOscillator(), { type: 'triangle' }));
	rattle.frequency.setValueAtTime(29, t);
	rattle.frequency.linearRampToValueAtTime(19, end);
	const depth = a.createGain();
	depth.gain.value = 0.4;
	rattle.connect(depth).connect(throat.gain);

	for (const [f, vol] of [[46, 0.5], [47.6, 0.5], [92.5, 0.3]]) {
		const o = a.createOscillator();
		o.type = 'sawtooth';
		o.frequency.setValueAtTime(f * 0.8, t);
		o.frequency.exponentialRampToValueAtTime(f * 1.35, t + 0.35);
		o.frequency.exponentialRampToValueAtTime(f * 0.7, end);
		const g = a.createGain();
		g.gain.value = vol;
		run(o).connect(g).connect(throat);
	}

	const buf = a.createBuffer(1, Math.ceil(a.sampleRate * ROAR), a.sampleRate);
	const d = buf.getChannelData(0);
	for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	const breath = a.createBufferSource();
	breath.buffer = buf;
	const low = a.createBiquadFilter();
	low.type = 'lowpass';
	low.frequency.value = 420;
	run(breath).connect(low).connect(throat);

	return () => {
		for (const n of nodes) n.stop();
		all.disconnect();
	};
}
