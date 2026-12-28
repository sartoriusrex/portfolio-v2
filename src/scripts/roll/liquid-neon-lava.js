import { goFullscreen } from './fullscreen.js';
import { deusActive, onDeusChange } from '../../lib/deus.js';

// Liquid neon: a full-screen domain-warped noise shader. Underneath it runs a
// small, low-resolution gas simulation (velocity plus a "how far has the gas
// been pushed" displacement): pointer and finger strokes splat their velocity
// into it, a pressure solve makes the gas part around the stroke, vorticity
// confinement curls the wake into eddies, and the shader samples the noise
// through the displacement, so the colors are dragged along and slowly close
// back in. Clicks still send rings. Falls back to a 2D gradient without WebGL,
// and to the old pointer-pull only when the GPU can't render to float textures.
//
// Stored in localStorage "liquid-neon-lava.settings" =
//   { palette, useCustom, custom: ['#rrggbb', …1–4], deus: { flow, swirl, trail, brush, glow, density } }.
// The Deus knobs and the custom palette only apply while Deus Mode is on.

const PALETTES = {
	neon: ['#05050C', '#33135C', '#FE53BB', '#08F7FE', '#F5D300'],
	arcade: ['#05050C', '#7A8CFF', '#FF3CF0', '#39FF14', '#FFF700'],
	synthwave: ['#0B0418', '#652EC7', '#DE38C8', '#FFAA01', '#FEFEFE'],
	mint: ['#020C0B', '#0B4A40', '#12B296', '#09FBD3', '#08F7FE'],
	forest: ['#030A06', '#0E3B24', '#2E7D4F', '#7BC68F', '#D8F3C9'],
	amethyst: ['#08040F', '#2A0F4A', '#652EC7', '#B57BFF', '#F0D9FF'],
	ocean: ['#020814', '#06345C', '#0B7FA8', '#2CD3C7', '#C6FFF6'],
	sunset: ['#100408', '#5C1238', '#D9466F', '#FF9A3C', '#FFE29A'],
	ember: ['#0A0200', '#4A0A00', '#C42B00', '#FF7A00', '#FFD84A'],
	ice: ['#05080D', '#24344A', '#6F8FB3', '#BFD6EC', '#FFFFFF'],
	mist: ['#070707', '#2A2A2A', '#6E6E6E', '#B8B8B8', '#F2F2F2'],
	aurora: ['#020611', '#0B3D3A', '#1FD68B', '#7A5CFF', '#E070FF'],
};
const DEFAULT_PALETTE = 'neon';
const DEFAULT_CUSTOM = ['#FE53BB', '#7A5CFF', '#08F7FE', '#F5D300'];
const MAX_CUSTOM = 4;

// Deus knobs; these defaults are also what everyone gets without Deus Mode.
const TWEAKS = {
	flow: 0.5, // how fast the gas carries strokes along
	swirl: 0.5, // eddy (vorticity) strength
	trail: 0.5, // how long strokes linger
	brush: 0.3, // stroke width
	glow: 0.5, // brightness of the smear
	density: 1, // how thick the gas looks
};

// Slider ranges for the Deus knobs (same as DEUS_KNOBS in the page), used to
// pull settings saved under the old, wider ranges back inside the sliders.
const KNOB_RANGES = {
	flow: [0, 1],
	swirl: [0, 1],
	trail: [0.1, 0.9],
	brush: [0.1, 0.5],
	glow: [0, 1],
	density: [0.4, 1.6],
};

const STORE = 'liquid-neon-lava.settings';
const MAX_RIPPLES = 6;
const MAX_DPR = 2;
const MAX_STROKES = 4; // pointers splatted per frame (multi-touch)
const SIM_H = 128; // gas simulation rows (columns follow the aspect ratio)
const PRESSURE_ITERS = 10;
const SWIRL = 12; // vorticity confinement at swirl 1

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() { v_uv = a_pos * 0.5 + 0.5; gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

// Float textures are sampled NEAREST (linear filtering of half floats is an
// extra extension), so blend the four texels by hand.
const BILERP = `
vec4 bilerp(sampler2D s, vec2 uv, vec2 texel) {
	vec2 st = uv / texel - 0.5;
	vec2 i = floor(st);
	vec2 f = st - i;
	vec2 b = (i + 0.5) * texel;
	vec4 a = texture2D(s, b);
	vec4 c = texture2D(s, b + vec2(texel.x, 0.0));
	vec4 d = texture2D(s, b + vec2(0.0, texel.y));
	vec4 e = texture2D(s, b + texel);
	return mix(mix(a, c, f.x), mix(d, e, f.x), f.y);
}
`;

const FRAG = `
precision highp float;
// DEFINES
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_zoom;
uniform float u_warp;
uniform vec3 u_col[5];
uniform vec3 u_ripples[${MAX_RIPPLES}]; // xy = position (0..1), z = age in seconds (<0 = unused)
uniform sampler2D u_field; // xy = gas velocity, zw = how far the gas was pushed (screen heights)
uniform vec2 u_ftexel;
uniform float u_sim; // 0 when the simulation isn't available
uniform float u_glow;
uniform float u_density;
${BILERP}

float hash(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

float noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	vec2 u = f * f * (3.0 - 2.0 * f);
	return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
	           mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

float fbm(vec2 p) {
	float v = 0.0;
	float a = 0.5;
	mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
	for (int i = 0; i < 5; i++) {
		v += a * noise(p);
		p = rot * p * 2.03 + 17.0;
		a *= 0.5;
	}
	return v;
}

vec3 palette(float t) {
	t = clamp(t, 0.0, 1.0) * 4.0;
	if (t < 1.0) return mix(u_col[0], u_col[1], t);
	if (t < 2.0) return mix(u_col[1], u_col[2], t - 1.0);
	if (t < 3.0) return mix(u_col[2], u_col[3], t - 2.0);
	return mix(u_col[3], u_col[4], t - 3.0);
}

void main() {
	float aspect = u_res.x / u_res.y;
	vec2 uv = gl_FragCoord.xy / u_res;
	vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * u_zoom;
	vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0) * u_zoom;

	// The gas: look up the noise where this bit of gas came from.
	// (Skipped once the gas has settled, so an untouched screen costs nothing extra.)
	vec4 gas = vec4(0.0);
	if (u_sim > 0.5) {
#ifdef LINEAR_GAS
		gas = texture2D(u_field, uv);
#else
		gas = bilerp(u_field, uv, u_ftexel);
#endif
	}
	p -= gas.zw * u_zoom * 1.15;
	float pushed = length(gas.zw);
	float speed = length(gas.xy);

	// The pointer pulls the liquid toward itself.
	vec2 toMouse = m - p;
	float pull = exp(-dot(toMouse, toMouse) * 1.5 / (u_zoom * u_zoom));
	p += toMouse * pull * 0.35;

	// Click ripples push the liquid outward in rings.
	float glow = 0.0;
	for (int i = 0; i < ${MAX_RIPPLES}; i++) {
		vec3 r = u_ripples[i];
		if (r.z < 0.0) continue;
		vec2 c = (r.xy - 0.5) * vec2(aspect, 1.0) * u_zoom;
		vec2 d = p - c;
		float dist = length(d);
		float radius = r.z * 0.9 * u_zoom;
		float ring = exp(-pow((dist - radius) * 8.0 / u_zoom, 2.0)) * exp(-r.z * 1.4);
		p += normalize(d + 1e-4) * ring * 0.25 * u_zoom;
		glow += ring;
	}

	float t = u_time * 0.12;
	vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
	vec2 r = vec2(fbm(p + u_warp * 4.0 * q + vec2(1.7, 9.2) + 0.7 * t),
	              fbm(p + u_warp * 4.0 * q + vec2(8.3, 2.8) - 0.5 * t));
	float f = fbm(p + u_warp * 4.0 * r);

	float v = f * f * 1.6 + 0.6 * length(q) * f + 0.15 * r.x;
	// Thicker where the gas was stirred; the density knob scales it all.
	v = v * u_density + pushed * 0.5 * u_glow;
	vec3 col = palette(v);
	col += u_col[4] * pow(clamp(length(r) - 0.6, 0.0, 1.0), 2.0) * 0.6;
	col += u_col[3] * glow * 0.6 + u_col[2] * pull * 0.12;
	// The bright smear dragged along behind a stroke.
	float smear = smoothstep(0.02, 0.6, speed) * (0.5 + 0.5 * f);
	col += mix(u_col[3], u_col[4], 0.4 + 0.6 * f) * smear * 0.75 * u_glow;
	// soft vignette
	col *= 1.0 - 0.35 * pow(length(uv - 0.5) * 1.3, 2.0);
	gl_FragColor = vec4(col, 1.0);
}
`;

// One step of the gas: carry everything along its own velocity, add the
// eddy force, splat this frame's strokes, fade.
const ADVECT = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_field;
uniform vec2 u_texel;
uniform float u_h;      // cell size in screen heights
uniform float u_aspect;
uniform float u_dt;
uniform float u_curl;
uniform float u_velKeep;
uniform float u_dispKeep;
uniform float u_radius; // stroke radius in screen heights
uniform vec4 u_seg[${MAX_STROKES}]; // stroke segment, from xy to zw (0..1, y up)
uniform vec3 u_segV[${MAX_STROKES}]; // stroke velocity (screen heights/s), z = strength (0 = unused)
${BILERP}

float curlAt(vec2 uv) {
	float L = texture2D(u_field, uv - vec2(u_texel.x, 0.0)).y;
	float R = texture2D(u_field, uv + vec2(u_texel.x, 0.0)).y;
	float B = texture2D(u_field, uv - vec2(0.0, u_texel.y)).x;
	float T = texture2D(u_field, uv + vec2(0.0, u_texel.y)).x;
	return (R - L - T + B) * 0.5 / u_h;
}

void main() {
	vec4 here = texture2D(u_field, v_uv);
	vec4 f = bilerp(u_field, v_uv - u_dt * here.xy * vec2(1.0 / u_aspect, 1.0), u_texel);

	// Vorticity confinement: spin up the eddies the numerics would smear out.
	float C = curlAt(v_uv);
	float L = abs(curlAt(v_uv - vec2(u_texel.x, 0.0)));
	float R = abs(curlAt(v_uv + vec2(u_texel.x, 0.0)));
	float B = abs(curlAt(v_uv - vec2(0.0, u_texel.y)));
	float T = abs(curlAt(v_uv + vec2(0.0, u_texel.y)));
	vec2 n = vec2(R - L, T - B);
	n /= length(n) + 1e-4;
	f.xy += vec2(n.y, -n.x) * C * u_curl * u_h * u_dt;

	// Strokes push the gas along their path.
	vec2 sc = vec2(u_aspect, 1.0);
	for (int i = 0; i < ${MAX_STROKES}; i++) {
		vec3 sv = u_segV[i];
		if (sv.z <= 0.0) continue;
		vec2 a = u_seg[i].xy * sc;
		vec2 ba = u_seg[i].zw * sc - a;
		vec2 pa = v_uv * sc - a;
		float k = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-8), 0.0, 1.0);
		vec2 d = pa - ba * k;
		float w = exp(-dot(d, d) / (u_radius * u_radius)) * sv.z;
		f.xy += (sv.xy - f.xy * 0.5) * w;
	}

	f.xy *= u_velKeep;
	float sp = length(f.xy);
	if (sp > 4.0) f.xy *= 4.0 / sp;
	// How far the gas was pushed; it relaxes back so the colors close in again.
	f.zw = (f.zw + f.xy * u_dt) * u_dispKeep;
	float dl = length(f.zw);
	if (dl > 0.4) f.zw *= 0.4 / dl;
	gl_FragColor = f;
}
`;

const DIVERGENCE = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_field;
uniform vec2 u_texel;
uniform float u_h;
void main() {
	float L = texture2D(u_field, v_uv - vec2(u_texel.x, 0.0)).x;
	float R = texture2D(u_field, v_uv + vec2(u_texel.x, 0.0)).x;
	float B = texture2D(u_field, v_uv - vec2(0.0, u_texel.y)).y;
	float T = texture2D(u_field, v_uv + vec2(0.0, u_texel.y)).y;
	gl_FragColor = vec4((R - L + T - B) * 0.5 / u_h, 0.0, 0.0, 1.0);
}
`;

const JACOBI = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_pressure;
uniform sampler2D u_div;
uniform vec2 u_texel;
uniform float u_h;
void main() {
	float L = texture2D(u_pressure, v_uv - vec2(u_texel.x, 0.0)).x;
	float R = texture2D(u_pressure, v_uv + vec2(u_texel.x, 0.0)).x;
	float B = texture2D(u_pressure, v_uv - vec2(0.0, u_texel.y)).x;
	float T = texture2D(u_pressure, v_uv + vec2(0.0, u_texel.y)).x;
	float d = texture2D(u_div, v_uv).x;
	gl_FragColor = vec4((L + R + B + T - d * u_h * u_h) * 0.25, 0.0, 0.0, 1.0);
}
`;

// Subtract the pressure gradient: the gas parts around a stroke instead of
// piling up in front of it.
const GRADIENT = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_field;
uniform sampler2D u_pressure;
uniform vec2 u_texel;
uniform float u_h;
void main() {
	float L = texture2D(u_pressure, v_uv - vec2(u_texel.x, 0.0)).x;
	float R = texture2D(u_pressure, v_uv + vec2(u_texel.x, 0.0)).x;
	float B = texture2D(u_pressure, v_uv - vec2(0.0, u_texel.y)).x;
	float T = texture2D(u_pressure, v_uv + vec2(0.0, u_texel.y)).x;
	vec4 f = texture2D(u_field, v_uv);
	// A touch of blur (more on the push than the velocity) irons out the
	// checkerboard ripples this cheap solver leaves behind.
	vec4 n = (texture2D(u_field, v_uv - vec2(u_texel.x, 0.0)) + texture2D(u_field, v_uv + vec2(u_texel.x, 0.0))
	        + texture2D(u_field, v_uv - vec2(0.0, u_texel.y)) + texture2D(u_field, v_uv + vec2(0.0, u_texel.y))) * 0.25;
	f = mix(f, n, vec4(0.2, 0.2, 0.45, 0.45));
	f.xy -= vec2(R - L, T - B) * 0.5 / u_h;
	gl_FragColor = f;
}
`;

// Fades the pressure guess between frames (keeps the solve stable).
const SCALE = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_pressure;
void main() { gl_FragColor = texture2D(u_pressure, v_uv) * 0.8; }
`;

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const rgbToHex = (rgb) => '#' + rgb.map((c) => Math.round(Math.min(1, Math.max(0, c)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const mixRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const isHex = (s) => typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s);

/** Five shader stops (dark base + four) from 1–4 visitor colors. */
export function customStops(colors) {
	const cs = colors.map(hexToRgb);
	const base = mixRgb(hexToRgb('#05050C'), cs[0], 0.12);
	let stops;
	if (cs.length === 1) {
		const c = cs[0];
		stops = [mixRgb([0, 0, 0], c, 0.45), c, mixRgb(c, [1, 1, 1], 0.45), mixRgb(c, [1, 1, 1], 0.85)];
	} else {
		stops = [0, 1, 2, 3].map((k) => {
			const x = (k / 3) * (cs.length - 1);
			const i = Math.min(cs.length - 2, Math.floor(x));
			return mixRgb(cs[i], cs[i + 1], x - i);
		});
	}
	return [base, ...stops].map(rgbToHex);
}

function load() {
	const s = { palette: DEFAULT_PALETTE, useCustom: false, custom: DEFAULT_CUSTOM.slice(), deus: { ...TWEAKS } };
	try {
		const v = JSON.parse(localStorage.getItem(STORE) || 'null');
		if (v && typeof v === 'object') {
			if (typeof v.palette === 'string' && v.palette in PALETTES) s.palette = v.palette;
			s.useCustom = v.useCustom === true;
			if (Array.isArray(v.custom)) {
				const c = v.custom.filter(isHex).slice(0, MAX_CUSTOM);
				if (c.length) s.custom = c;
			}
			if (v.deus && typeof v.deus === 'object') {
				for (const k in TWEAKS) {
					if (!Number.isFinite(v.deus[k])) continue;
					const [lo, hi] = KNOB_RANGES[k];
					s.deus[k] = Math.min(hi, Math.max(lo, v.deus[k]));
				}
			}
		}
	} catch {}
	return s;
}

export function init() {
	let canvas = document.getElementById('lava');
	const form = document.getElementById('lava-controls');
	const playBtn = document.getElementById('lava-play');
	const bigPlay = document.getElementById('lava-bigplay');
	const statusEl = document.getElementById('lava-status');
	const fallbackNote = document.getElementById('lava-fallback');
	const paletteSel = document.getElementById('lava-palette');
	const deusBox = document.getElementById('lava-deus');
	const swatchList = document.getElementById('lava-swatches');
	const addColorBtn = document.getElementById('lava-add-color');
	const resetBtn = document.getElementById('lava-deus-reset');

	const saved = load();
	const settings = { speed: 3, zoom: 6, warp: 1, palette: saved.palette };
	let useCustom = saved.useCustom;
	let custom = saved.custom;
	const deusTweaks = saved.deus; // what the Deus knobs are set to (saved)
	let deus = deusActive();
	const tw = () => (deus ? deusTweaks : TWEAKS); // what applies right now

	const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
	const ripples = []; // { x, y, born } born = scene time
	const pointers = new Map(); // id → { lx, ly, x, y, k } last-frame and current position (0..1), strength
	let sceneTime = 0;
	let last = 0;
	let raf = 0;
	let playing = !document.documentElement.classList.contains('motion-off');
	let gl = null;
	let draw = () => {};
	let step = () => {};
	let gasQuietFor = Infinity; // seconds since the last stroke
	// By then velocity and push have decayed to well under 1%.
	const settleTime = () => 8 * tw().trail;

	function save() {
		try {
			localStorage.setItem(STORE, JSON.stringify({ palette: settings.palette, useCustom, custom, deus: deusTweaks }));
		} catch {}
	}

	function currentColors() {
		return deus && useCustom ? customStops(custom) : PALETTES[settings.palette];
	}

	// ------------------------------------------------------------------ WebGL
	gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
	let program = null;
	let sim = null;
	if (gl) {
		try {
			sim = makeSim(gl);
			// With linear half-float filtering the GPU blends the gas texels itself.
			program = makeProgram(gl, VERT, sim?.linear ? FRAG.replace('// DEFINES', '#define LINEAR_GAS') : FRAG);
		} catch (err) {
			console.warn('Liquid neon: shader failed, using the 2D fallback.', err);
			gl = null;
			// A canvas that already has a WebGL context can't give out a 2D one.
			const fresh = canvas.cloneNode(true);
			canvas.replaceWith(fresh);
			canvas = fresh;
		}
	}

	if (gl && program) {
		const buf = gl.createBuffer();
		gl.bindBuffer(gl.ARRAY_BUFFER, buf);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		const loc = uniforms(gl, program);
		const bindQuad = (prog) => {
			gl.useProgram(prog);
			const aPos = gl.getAttribLocation(prog, 'a_pos');
			gl.enableVertexAttribArray(aPos);
			gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
		};
		const ripBuf = new Float32Array(MAX_RIPPLES * 3);

		step = (dt) => {
			if (!sim) return;
			const strokes = [];
			for (const pt of pointers.values()) {
				if (pt.lx === pt.x && pt.ly === pt.y) continue;
				if (strokes.length < MAX_STROKES) strokes.push(pt);
			}
			// Nothing stirred for a while: the gas has settled, skip the work.
			if (strokes.length) gasQuietFor = 0;
			else gasQuietFor += dt;
			if (gasQuietFor > settleTime()) return;
			sim.step(dt, strokes, tw(), canvas.width / canvas.height, bindQuad);
			for (const pt of pointers.values()) {
				pt.lx = pt.x;
				pt.ly = pt.y;
			}
		};

		draw = () => {
			bindQuad(program);
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(loc.u_res, canvas.width, canvas.height);
			gl.uniform1f(loc.u_time, sceneTime);
			gl.uniform2f(loc.u_mouse, mouse.x, 1 - mouse.y);
			gl.uniform1f(loc.u_zoom, settings.zoom);
			gl.uniform1f(loc.u_warp, settings.warp);
			gl.uniform3fv(loc.u_col, currentColors().flatMap(hexToRgb));
			ripBuf.fill(-1);
			ripples.forEach((rp, i) => {
				ripBuf[i * 3] = rp.x;
				ripBuf[i * 3 + 1] = 1 - rp.y;
				ripBuf[i * 3 + 2] = sceneTime - rp.born;
			});
			gl.uniform3fv(loc.u_ripples, ripBuf);
			const t = tw();
			gl.uniform1f(loc.u_glow, t.glow);
			gl.uniform1f(loc.u_density, t.density);
			gl.uniform1f(loc.u_sim, sim && gasQuietFor <= settleTime() ? 1 : 0);
			if (sim) {
				gl.activeTexture(gl.TEXTURE0);
				gl.bindTexture(gl.TEXTURE_2D, sim.fieldTex());
				gl.uniform1i(loc.u_field, 0);
				gl.uniform2f(loc.u_ftexel, 1 / sim.w, 1 / sim.h);
			}
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		};
		canvas.addEventListener('webglcontextlost', (e) => {
			e.preventDefault();
			cancelAnimationFrame(raf);
		});
		canvas.addEventListener('webglcontextrestored', () => location.reload());
	} else {
		// ------------------------------------------------------------ 2D fallback
		fallbackNote.hidden = false;
		const ctx2d = canvas.getContext('2d');
		draw = () => {
			const { width: w, height: h } = canvas;
			const cols = currentColors();
			const t = sceneTime * 0.3;
			const gx = mouse.x * w + Math.cos(t) * w * 0.2;
			const gy = mouse.y * h + Math.sin(t * 1.3) * h * 0.2;
			const g = ctx2d.createRadialGradient(gx, gy, 0, w / 2, h / 2, Math.max(w, h) * (0.4 + settings.zoom * 0.15));
			cols.slice(1).forEach((c, i) => g.addColorStop((i / 3 + t * 0.05 * settings.warp) % 1, c));
			ctx2d.fillStyle = cols[0];
			ctx2d.fillRect(0, 0, w, h);
			ctx2d.fillStyle = g;
			ctx2d.fillRect(0, 0, w, h);
		};
	}

	// ----------------------------------------------------------------- sizing
	// On a phone that can't keep up, the picture gets coarser instead of slower.
	let sharpness = 1;
	let frames = 0;
	let spent = 0;
	/** @param {number} took seconds since the last frame */
	function keepUp(took) {
		// Not the first frames, nor a pause in between.
		if (took > 0.5 || ++frames <= 5) return;
		spent += took;
		if (spent < 0.7) return;
		const each = spent / (frames - 5);
		if (each > 1 / 45 && sharpness > 0.3) {
			// Half as wide and high is a quarter of the work.
			sharpness = Math.max(0.3, sharpness * Math.max(0.5, Math.sqrt(1 / 55 / each)));
			resize();
		}
		frames = spent = 0;
	}
	function resize() {
		const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR) * sharpness;
		const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
		const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}
		if (!playing) draw();
	}
	new ResizeObserver(resize).observe(canvas);
	resize();

	// ------------------------------------------------------------------- loop
	function frame(now) {
		const took = last ? (now - last) / 1000 : 0;
		const dt = Math.min(took, 0.1);
		last = now;
		sceneTime += dt * settings.speed;
		mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 6);
		mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 6);
		while (ripples.length && sceneTime - ripples[0].born > 4) ripples.shift();
		if (dt > 0) step(dt);
		if (took) keepUp(took);
		draw();
		raf = requestAnimationFrame(frame);
	}

	function start() {
		if (raf || document.hidden) return;
		last = 0;
		raf = requestAnimationFrame(frame);
	}

	function stop() {
		cancelAnimationFrame(raf);
		raf = 0;
	}

	function setPlaying(on) {
		playing = on;
		playBtn.textContent = on ? 'Pause' : 'Play';
		if (on) bigPlay.hidden = true;
		statusEl.textContent = on ? 'Animation playing.' : 'Animation paused.';
		if (on) start();
		else {
			stop();
			draw();
		}
	}

	playBtn.addEventListener('click', () => setPlaying(!playing));
	bigPlay.addEventListener('click', () => {
		goFullscreen();
		setPlaying(true);
	});

	document.addEventListener('visibilitychange', () => {
		if (document.hidden) stop();
		else if (playing) start();
	});

	document.addEventListener('motionchange', () => {
		if (document.documentElement.classList.contains('motion-off')) setPlaying(false);
	});

	// --------------------------------------------------------------- pointer
	function pointerPos(e) {
		const rect = canvas.getBoundingClientRect();
		return { x: (e.clientX - rect.left) / rect.width, y: (e.clientY - rect.top) / rect.height };
	}

	// Mouse hovering stirs gently; a held button, a finger or a pen stirs fully.
	function track(e, p) {
		const k = e.pointerType === 'mouse' && !e.buttons ? 0.5 : 1;
		const pt = pointers.get(e.pointerId);
		if (pt) {
			pt.x = p.x;
			pt.y = p.y;
			pt.k = k;
		} else pointers.set(e.pointerId, { lx: p.x, ly: p.y, x: p.x, y: p.y, k });
	}

	canvas.addEventListener('pointermove', (e) => {
		const p = pointerPos(e);
		track(e, p);
		mouse.tx = p.x;
		mouse.ty = p.y;
		if (!playing) {
			mouse.x = p.x;
			mouse.y = p.y;
			draw();
		}
	});

	canvas.addEventListener('pointerdown', (e) => {
		goFullscreen();
		const p = pointerPos(e);
		track(e, p);
		mouse.tx = p.x;
		mouse.ty = p.y;
		if (ripples.length >= MAX_RIPPLES) ripples.shift();
		ripples.push({ x: p.x, y: p.y, born: sceneTime });
		if (!playing) {
			// Show a frozen ripple in mid-splash.
			ripples[ripples.length - 1].born = sceneTime - 0.35;
			mouse.x = p.x;
			mouse.y = p.y;
			draw();
		}
	});

	const forget = (e) => {
		if (e.pointerType !== 'mouse' || e.type !== 'pointerup') pointers.delete(e.pointerId);
	};
	for (const type of ['pointerup', 'pointercancel', 'pointerleave']) canvas.addEventListener(type, forget);

	// ---------------------------------------------------------------- controls
	const fmt = (el) => {
		const dp = String(el.step).includes('.') ? String(el.step).split('.')[1].length : 0;
		return Number(el.value).toFixed(Math.max(1, dp));
	};
	const showOut = (el) => {
		const out = form.querySelector(`output[for="${el.id}"]`);
		if (out) out.textContent = fmt(el);
	};

	function syncPaletteSelect() {
		let opt = paletteSel.querySelector('option[value="custom"]');
		if (deus && !opt) {
			opt = document.createElement('option');
			opt.value = 'custom';
			opt.textContent = '⚡ Custom';
			paletteSel.append(opt);
		} else if (!deus && opt) opt.remove();
		paletteSel.value = deus && useCustom ? 'custom' : settings.palette;
	}

	function renderSwatches() {
		swatchList.replaceChildren(
			...custom.map((hex, i) => {
				const li = document.createElement('li');
				const input = document.createElement('input');
				input.type = 'color';
				input.value = hex.toLowerCase();
				input.dataset.index = String(i);
				input.setAttribute('aria-label', `Custom color ${i + 1}`);
				const rm = document.createElement('button');
				rm.type = 'button';
				rm.className = 'swatch-rm';
				rm.dataset.index = String(i);
				rm.textContent = '×';
				rm.setAttribute('aria-label', `Remove custom color ${i + 1}`);
				rm.disabled = custom.length <= 1;
				li.append(input, rm);
				return li;
			}),
		);
		addColorBtn.disabled = custom.length >= MAX_CUSTOM;
	}

	function syncDeusInputs() {
		for (const k in TWEAKS) {
			const el = form.elements.namedItem(`deus-${k}`);
			if (el instanceof HTMLInputElement) {
				el.value = String(deusTweaks[k]);
				showOut(el);
			}
		}
	}

	function applyDeus() {
		deus = deusActive();
		deusBox.hidden = !deus;
		syncPaletteSelect();
		if (!playing) draw();
	}

	function useCustomNow() {
		useCustom = true;
		paletteSel.value = 'custom';
	}

	form.addEventListener('submit', (e) => e.preventDefault());
	form.addEventListener('input', (e) => {
		const el = e.target;
		if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement)) return;
		if (el === paletteSel) {
			if (el.value === 'custom') useCustom = true;
			else {
				useCustom = false;
				settings.palette = el.value in PALETTES ? el.value : DEFAULT_PALETTE;
			}
			save();
			statusEl.textContent = `Colors: ${el.selectedOptions[0]?.textContent ?? el.value}.`;
		} else if (el.name in settings) {
			settings[el.name] = Number(el.value);
			showOut(el);
		} else if (el.name.startsWith('deus-')) {
			const k = el.name.slice(5);
			if (k in TWEAKS && deus) {
				deusTweaks[k] = Number(el.value);
				showOut(el);
				save();
			}
		} else if (el.type === 'color' && el.dataset.index) {
			custom[Number(el.dataset.index)] = el.value.toUpperCase();
			if (deus) useCustomNow();
			save();
		}
		if (!playing) draw();
	});

	swatchList.addEventListener('click', (e) => {
		const btn = e.target instanceof Element ? e.target.closest('.swatch-rm') : null;
		if (!(btn instanceof HTMLButtonElement) || custom.length <= 1) return;
		const i = Number(btn.dataset.index);
		custom.splice(i, 1);
		renderSwatches();
		swatchList.querySelectorAll('input')[Math.min(i, custom.length - 1)]?.focus();
		statusEl.textContent = `Removed a color, ${custom.length} left.`;
		save();
		if (!playing) draw();
	});

	addColorBtn.addEventListener('click', () => {
		if (custom.length >= MAX_CUSTOM) return;
		// A new color: the last one turned a third of the way round the wheel.
		const [r, g, b] = hexToRgb(custom[custom.length - 1]);
		custom.push(rgbToHex([b, r, g]));
		renderSwatches();
		if (deus) useCustomNow();
		const inputs = swatchList.querySelectorAll('input');
		inputs[inputs.length - 1]?.focus();
		statusEl.textContent = `Added a color, ${custom.length} of ${MAX_CUSTOM}.`;
		save();
		if (!playing) draw();
	});

	resetBtn.addEventListener('click', () => {
		Object.assign(deusTweaks, TWEAKS);
		syncDeusInputs();
		save();
		statusEl.textContent = 'Deus knobs reset.';
		if (!playing) draw();
	});

	// Every visit starts from the defaults. Browsers (Firefox especially) put
	// back the slider positions from the last visit on reload, so write the
	// defaults into the sliders instead of reading the sliders.
	for (const el of form.elements) {
		if (el instanceof HTMLInputElement && el.name in settings && el.type === 'range') {
			el.value = String(settings[el.name]);
			showOut(el);
		}
	}
	renderSwatches();
	syncDeusInputs();
	applyDeus();
	onDeusChange(applyDeus);

	// Give a still frame some motion to look at.
	sceneTime = 12.3;
	bigPlay.hidden = playing;
	setPlaying(playing);

	// For testing from the console: ?debug → window.lavaDebug.
	if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
		Object.assign(window, { lavaDebug: { settings, pointers, get deus() { return deus; }, get custom() { return custom; }, tweaks: tw } });
	}
}

function uniforms(gl, prog) {
	const loc = {};
	const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
	for (let i = 0; i < n; i++) {
		const name = gl.getActiveUniform(prog, i).name.replace(/\[0\]$/, '');
		loc[name] = gl.getUniformLocation(prog, name);
	}
	return loc;
}

// The gas simulation, or null when this GPU can't render to float textures.
function makeSim(gl) {
	const half = gl.getExtension('OES_texture_half_float');
	const full = gl.getExtension('OES_texture_float');
	gl.getExtension('EXT_color_buffer_half_float');
	gl.getExtension('WEBGL_color_buffer_float');
	const types = [half && half.HALF_FLOAT_OES, full && gl.FLOAT].filter(Boolean);
	const linearExt = { [half?.HALF_FLOAT_OES]: 'OES_texture_half_float_linear', [gl.FLOAT]: 'OES_texture_float_linear' };
	let filter = gl.NEAREST;

	let progs;
	try {
		progs = {
			advect: makeProgram(gl, VERT, ADVECT),
			div: makeProgram(gl, VERT, DIVERGENCE),
			jacobi: makeProgram(gl, VERT, JACOBI),
			grad: makeProgram(gl, VERT, GRADIENT),
			scale: makeProgram(gl, VERT, SCALE),
		};
	} catch (err) {
		console.warn('Liquid neon: gas shaders failed, strokes stay subtle.', err);
		return null;
	}
	const locs = Object.fromEntries(Object.entries(progs).map(([k, p]) => [k, uniforms(gl, p)]));

	let type = 0;
	const target = (w, h) => {
		const tex = gl.createTexture();
		gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, type, null);
		const fb = gl.createFramebuffer();
		gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
		const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
		gl.clearColor(0, 0, 0, 0);
		gl.clear(gl.COLOR_BUFFER_BIT);
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		return ok ? { tex, fb } : null;
	};
	const free = (t) => {
		if (!t) return;
		gl.deleteTexture(t.tex);
		gl.deleteFramebuffer(t.fb);
	};

	// Find a float type this GPU can render to.
	for (const t of types) {
		type = t;
		const probe = target(4, 4);
		if (probe) {
			free(probe);
			break;
		}
		type = 0;
	}
	if (!type) return null;
	if (gl.getExtension(linearExt[type])) filter = gl.LINEAR;

	const s = { w: 0, h: 0, field: [], pressure: [], div: null };
	function build(aspect) {
		const h = SIM_H;
		const w = Math.max(24, Math.min(320, Math.round(h * aspect)));
		if (w === s.w && h === s.h) return true;
		[...s.field, ...s.pressure, s.div].forEach(free);
		s.w = w;
		s.h = h;
		s.field = [target(w, h), target(w, h)];
		s.pressure = [target(w, h), target(w, h)];
		s.div = target(w, h);
		return [...s.field, ...s.pressure, s.div].every(Boolean);
	}

	const segBuf = new Float32Array(MAX_STROKES * 4);
	const segVBuf = new Float32Array(MAX_STROKES * 3);
	const bindTex = (unit, tex, l, name) => {
		gl.activeTexture(gl.TEXTURE0 + unit);
		gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.uniform1i(l[name], unit);
	};
	const into = (t) => {
		gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
	};

	return {
		get w() {
			return s.w;
		},
		get h() {
			return s.h;
		},
		linear: filter === gl.LINEAR,
		fieldTex: () => s.field[0]?.tex ?? null,
		step(dt, strokes, tw, aspect, bindQuad) {
			if (!build(aspect)) return;
			const texel = [1 / s.w, 1 / s.h];
			const cell = 1 / s.h;
			gl.viewport(0, 0, s.w, s.h);

			// Strokes: segment since last frame, velocity in screen heights per second.
			segVBuf.fill(0);
			strokes.forEach((pt, i) => {
				segBuf.set([pt.lx, 1 - pt.ly, pt.x, 1 - pt.y], i * 4);
				let vx = ((pt.x - pt.lx) * aspect) / Math.max(dt, 1 / 120);
				let vy = -(pt.y - pt.ly) / Math.max(dt, 1 / 120);
				const sp = Math.hypot(vx, vy);
				// Slow drags still show; fast swipes are big but don't blow up.
				const gain = Math.min(2.8, 3.5 / Math.max(sp, 1e-6));
				vx *= gain;
				vy *= gain;
				segVBuf.set([vx, vy, Math.min(1, 0.5 + sp * 0.4) * pt.k], i * 3);
			});

			const flowDt = dt * tw.flow;
			bindQuad(progs.advect);
			let l = locs.advect;
			bindTex(0, s.field[0].tex, l, 'u_field');
			gl.uniform2fv(l.u_texel, texel);
			gl.uniform1f(l.u_h, cell);
			gl.uniform1f(l.u_aspect, aspect);
			gl.uniform1f(l.u_dt, flowDt);
			gl.uniform1f(l.u_curl, SWIRL * tw.swirl);
			// Velocity half-life ~0.45 s, push relaxes over ~1.2 s, both × trail.
			gl.uniform1f(l.u_velKeep, Math.exp(-dt / (0.65 * tw.trail)));
			gl.uniform1f(l.u_dispKeep, Math.exp(-dt / (1.1 * tw.trail)));
			gl.uniform1f(l.u_radius, 0.085 * tw.brush);
			gl.uniform4fv(l.u_seg, segBuf);
			gl.uniform3fv(l.u_segV, segVBuf);
			into(s.field[1]);
			s.field.reverse();

			bindQuad(progs.div);
			l = locs.div;
			bindTex(0, s.field[0].tex, l, 'u_field');
			gl.uniform2fv(l.u_texel, texel);
			gl.uniform1f(l.u_h, cell);
			into(s.div);

			bindQuad(progs.scale);
			bindTex(0, s.pressure[0].tex, locs.scale, 'u_pressure');
			into(s.pressure[1]);
			s.pressure.reverse();

			bindQuad(progs.jacobi);
			l = locs.jacobi;
			gl.uniform2fv(l.u_texel, texel);
			gl.uniform1f(l.u_h, cell);
			bindTex(1, s.div.tex, l, 'u_div');
			for (let i = 0; i < PRESSURE_ITERS; i++) {
				bindTex(0, s.pressure[0].tex, l, 'u_pressure');
				into(s.pressure[1]);
				s.pressure.reverse();
			}

			bindQuad(progs.grad);
			l = locs.grad;
			gl.uniform2fv(l.u_texel, texel);
			gl.uniform1f(l.u_h, cell);
			bindTex(0, s.field[0].tex, l, 'u_field');
			bindTex(1, s.pressure[0].tex, l, 'u_pressure');
			into(s.field[1]);
			s.field.reverse();

			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		},
	};
}

function makeProgram(gl, vertSrc, fragSrc) {
	const compile = (type, src) => {
		const s = gl.createShader(type);
		gl.shaderSource(s, src);
		gl.compileShader(s);
		if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'compile failed');
		return s;
	};
	const p = gl.createProgram();
	gl.attachShader(p, compile(gl.VERTEX_SHADER, vertSrc));
	gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fragSrc));
	gl.linkProgram(p);
	if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link failed');
	return p;
}
