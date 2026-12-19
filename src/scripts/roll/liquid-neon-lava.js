import { goFullscreen } from './fullscreen.js';

// Liquid neon: a full-screen domain-warped noise shader that follows the
// pointer and ripples where you click. Falls back to a 2D gradient when
// WebGL isn't available.

const PALETTES = {
	neon: ['#05050C', '#33135C', '#FE53BB', '#08F7FE', '#F5D300'],
	arcade: ['#05050C', '#7A8CFF', '#FF3CF0', '#39FF14', '#FFF700'],
	synthwave: ['#0B0418', '#652EC7', '#DE38C8', '#FFAA01', '#FEFEFE'],
	mint: ['#020C0B', '#0B4A40', '#12B296', '#09FBD3', '#08F7FE'],
};

const MAX_RIPPLES = 6;
const MAX_DPR = 2;

const VERT = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_zoom;
uniform float u_warp;
uniform vec3 u_col[5];
uniform vec3 u_ripples[${MAX_RIPPLES}]; // xy = position (0..1), z = age in seconds (<0 = unused)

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
	vec3 col = palette(v);
	col += u_col[4] * pow(clamp(length(r) - 0.6, 0.0, 1.0), 2.0) * 0.6;
	col += u_col[3] * glow * 0.6 + u_col[2] * pull * 0.12;
	// soft vignette
	col *= 1.0 - 0.35 * pow(length(uv - 0.5) * 1.3, 2.0);
	gl_FragColor = vec4(col, 1.0);
}
`;

const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function init() {
	let canvas = document.getElementById('lava');
	const form = document.getElementById('lava-controls');
	const playBtn = document.getElementById('lava-play');
	const bigPlay = document.getElementById('lava-bigplay');
	const statusEl = document.getElementById('lava-status');
	const fallbackNote = document.getElementById('lava-fallback');

	const settings = { speed: 1, zoom: 2.5, warp: 1, palette: 'neon' };
	const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
	const ripples = []; // { x, y, born } born = scene time
	let sceneTime = 0;
	let last = 0;
	let raf = 0;
	let playing = !document.documentElement.classList.contains('motion-off');
	let gl = null;
	let draw = () => {};

	// ------------------------------------------------------------------ WebGL
	gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
	let program = null;
	let loc = {};
	if (gl) {
		try {
			program = makeProgram(gl, VERT, FRAG);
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
		gl.useProgram(program);
		const aPos = gl.getAttribLocation(program, 'a_pos');
		gl.enableVertexAttribArray(aPos);
		gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
		for (const name of ['u_res', 'u_time', 'u_mouse', 'u_zoom', 'u_warp', 'u_col', 'u_ripples']) {
			loc[name] = gl.getUniformLocation(program, name);
		}
		draw = () => {
			gl.viewport(0, 0, canvas.width, canvas.height);
			gl.uniform2f(loc.u_res, canvas.width, canvas.height);
			gl.uniform1f(loc.u_time, sceneTime);
			gl.uniform2f(loc.u_mouse, mouse.x, 1 - mouse.y);
			gl.uniform1f(loc.u_zoom, settings.zoom);
			gl.uniform1f(loc.u_warp, settings.warp);
			gl.uniform3fv(loc.u_col, PALETTES[settings.palette].flatMap(hexToRgb));
			const r = new Float32Array(MAX_RIPPLES * 3).fill(-1);
			ripples.forEach((rp, i) => {
				r[i * 3] = rp.x;
				r[i * 3 + 1] = 1 - rp.y;
				r[i * 3 + 2] = sceneTime - rp.born;
			});
			gl.uniform3fv(loc.u_ripples, r);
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
			const cols = PALETTES[settings.palette];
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
	function resize() {
		const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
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
		const dt = last ? Math.min((now - last) / 1000, 0.1) : 0;
		last = now;
		sceneTime += dt * settings.speed;
		mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 6);
		mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 6);
		while (ripples.length && sceneTime - ripples[0].born > 4) ripples.shift();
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

	canvas.addEventListener('pointermove', (e) => {
		const p = pointerPos(e);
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

	// ---------------------------------------------------------------- controls
	form.addEventListener('submit', (e) => e.preventDefault());
	form.addEventListener('input', (e) => {
		const el = e.target;
		if (!(el instanceof HTMLInputElement || el instanceof HTMLSelectElement)) return;
		if (el.name in settings) {
			settings[el.name] = el.type === 'range' ? Number(el.value) : el.value;
			const out = form.querySelector(`output[for="${el.id}"]`);
			if (out) out.textContent = Number(el.value).toFixed(1);
		}
		if (!playing) draw();
	});
	for (const el of form.elements) {
		if (el.name in settings) settings[el.name] = el.type === 'range' ? Number(el.value) : el.value;
	}

	// Give a still frame some motion to look at.
	sceneTime = 12.3;
	bigPlay.hidden = playing;
	setPlaying(playing);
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
