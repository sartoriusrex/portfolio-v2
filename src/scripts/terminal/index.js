// Terminal mode: the screen, the keyboard and the shell. Opened by
// ../secrets/terminal-mode.js. No animations in here except the cursor (which
// stops blinking when animations are paused). The disk is in fs.js, the commands
// in commands.js, the Roll rooms' programs in programs.js.

import font from '../../fonts/Fira_mono/FiraMono-Regular.woff2?url';
import bold from '../../fonts/Fira_mono/FiraMono-Bold.woff2?url';
import { ALIASES, COMMANDS, globRe, JOKES } from './commands.js';
import { find, HOME, names, resolve, tilde } from './fs.js';
import { C, line, lines, plain, seg } from './text.js';

const CSS = `
@font-face { font-family: 'Term Mono'; font-weight: 400; font-display: swap; src: url('${font}') format('woff2'); }
@font-face { font-family: 'Term Mono'; font-weight: 700; font-display: swap; src: url('${bold}') format('woff2'); }
html.term-on { overflow: hidden !important; background: #000 !important; }
html.term-on body > *:not(.term), html.term-on body > *:not(.term) * { visibility: hidden !important; }
.term, .term * { box-sizing: border-box; margin: 0; padding: 0; border: 0; float: none; animation: none; transition: none; letter-spacing: normal; text-transform: none; text-shadow: none; text-align: left; font: inherit; color: inherit; background: none; width: auto; max-width: none; transform: none; }
.term { position: fixed; inset: 0; z-index: 2147483647; display: flex; flex-direction: column; background: #000; color: #b9f5c4; font: 16px/1.4 'Term Mono', 'Fira Mono', 'Courier New', monospace; cursor: text; }
.term .term-view { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden auto; overscroll-behavior: contain; padding: 12px max(12px, env(safe-area-inset-right, 0px)) 12px max(12px, env(safe-area-inset-left, 0px)); }
.term .term-view:focus { outline: none; }
.term .term-line { min-height: 1.4em; white-space: pre-wrap; overflow-wrap: anywhere; }
.term .term-art { white-space: pre; line-height: 1.2; overflow-x: auto; }
.term .term-art .term-line { min-height: 1.2em; white-space: pre; }
.term b { font-weight: 700; }
.term i { font-style: italic; }
.term s { text-decoration: line-through; }
.term a, .term button.term-link { display: inline; cursor: pointer; text-decoration: underline; text-underline-offset: 0.2em; text-decoration-thickness: 1px; white-space: inherit; }
.term a:hover, .term button.term-link:hover { background: #12401f; }
.term :focus-visible { outline: 2px solid #f5d300; outline-offset: 1px; }
.term .term-view:focus-visible { outline: none !important; box-shadow: none !important; }
.term .term-key { cursor: pointer; touch-action: manipulation; }
.term form { position: relative; }
.term input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; font-size: 16px; outline: none; }
.term .term-typed { white-space: pre-wrap; overflow-wrap: anywhere; min-height: 1.4em; }
.term .term-cursor { background: #b9f5c4; color: #000; animation: term-blink 1.06s step-end infinite; }
.term form:not(:focus-within) .term-cursor { background: none; color: inherit; box-shadow: inset 0 0 0 1px #b9f5c4; animation: none; }
html.motion-off .term .term-cursor { animation: none; }
@keyframes term-blink { 50% { background: transparent; color: inherit; } }
.term .term-bar { display: none; flex: none; gap: 6px; overflow-x: auto; padding: 6px max(8px, env(safe-area-inset-right, 0px)) calc(6px + env(safe-area-inset-bottom, 0px)) max(8px, env(safe-area-inset-left, 0px)); background: #0b1a10; }
.term .term-bar button { flex: none; min-width: 44px; height: 40px; padding: 0 10px; border: 1px solid #2f6b3f; border-radius: 4px; text-align: center; cursor: pointer; touch-action: manipulation; }
.term.is-screen .term-bar { display: flex; flex-wrap: wrap; }
@media (pointer: coarse) { .term .term-bar { display: flex; } }
.term [hidden] { display: none !important; }
.term .term-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
`;

// The font starts loading with this file, during the rain, so the first lines
// don't change font under the reader. (If it fails, the @font-face above tries again.)
new FontFace('Term Mono', `url('${font}') format('woff2')`, { weight: '400', display: 'swap' })
	.load()
	.then((face) => document.fonts.add(face))
	.catch(() => {});

class Interrupt extends Error {}

/**
 * @param {{ saved: { cwd?: string, history?: string[] } | null, save: (s: object) => void, onExit: () => void, isCode: (w: string) => boolean }} opts
 */
export function openTerminal({ saved, save, onExit, isCode }) {
	const css = document.createElement('style');
	css.textContent = CSS;
	document.head.append(css);
	const before = document.activeElement;
	const inerted = [...document.body.children].filter((e) => e instanceof HTMLElement && !e.inert && !/^(SCRIPT|STYLE)$/.test(e.tagName));
	inerted.forEach((e) => (/** @type {HTMLElement} */ (e).inert = true));
	document.documentElement.classList.add('term-on');

	const term = document.createElement('div');
	term.className = 'term';
	term.setAttribute('role', 'dialog');
	term.setAttribute('aria-modal', 'true');
	term.setAttribute('aria-label', 'Linux terminal. Type help for the commands, or exit to go back to the website.');
	term.innerHTML = `
		<div class="term-view" tabindex="-1">
			<div class="term-log" role="log" aria-live="polite"></div>
			<form autocomplete="off">
				<p class="term-typed" aria-hidden="true"></p>
				<input type="text" aria-label="Command line" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" />
			</form>
			<div class="term-screen" hidden></div>
			<p class="term-sr" role="status"></p>
		</div>
		<div class="term-bar" role="toolbar" aria-label="Keys"></div>`;
	document.body.append(term);
	const $ = (s) => /** @type {any} */ (term.querySelector(s));
	const view = $('.term-view');
	const log = $('.term-log');
	const form = $('form');
	const typed = $('.term-typed');
	const input = /** @type {HTMLInputElement} */ ($('input'));
	const stage = $('.term-screen');
	const bar = $('.term-bar');

	// ------------------------------------------------------------ drawing

	/** One line. */
	function draw(l) {
		const p = document.createElement('div');
		p.className = 'term-line';
		for (const s of l) {
			let el;
			if (s.href) {
				el = document.createElement('a');
				el.href = s.href;
				if (!s.href.startsWith('mailto:')) [el.target, el.rel] = ['_blank', 'noopener noreferrer'];
			} else if (s.cmd) {
				el = document.createElement('button');
				el.type = 'button';
				el.className = 'term-link';
				el.dataset.cmd = s.cmd;
			} else el = document.createElement(s.b ? 'b' : s.i ? 'i' : s.s ? 's' : 'span');
			if (s.key) {
				el.dataset.key = s.key;
				el.classList.add('term-key');
			}
			el.textContent = s.t;
			if (s.c) el.style.color = s.c;
			if (s.bg) el.style.background = s.bg;
			p.append(el);
		}
		return p;
	}

	const probe = document.createElement('span');
	/** Width of one character, as a share of the font size. */
	function charWidth() {
		probe.textContent = 'M'.repeat(50);
		probe.style.cssText = 'position:absolute;visibility:hidden;font-size:100px;white-space:pre;';
		view.append(probe);
		const w = probe.getBoundingClientRect().width / 5000;
		probe.remove();
		return w || 0.6;
	}
	const room = () => {
		const s = getComputedStyle(view);
		return { w: view.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), h: view.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom) };
	};
	/** Shrinks a picture until it fits (not below 4 px: then it scrolls sideways). */
	function fit(el, ls, scale = 1) {
		const widest = Math.max(1, ...ls.map((l) => plain(l).length));
		el.style.fontSize = `${Math.min(16 * scale, Math.max(4, Math.floor((room().w / widest / charWidth()) * 10) / 10))}px`;
	}

	const pictures = [];
	/** @param {import('./text.js').Doc} doc */
	function show(doc) {
		if (!doc.art) return log.append(...doc.lines.map(draw));
		const el = document.createElement('div');
		el.className = 'term-art';
		if (doc.lines.length > 1) {
			el.setAttribute('role', 'group');
			el.setAttribute('aria-label', 'ASCII art');
		}
		el.append(...doc.lines.map(draw));
		log.append(el);
		pictures.push([el, doc]);
		fit(el, doc.lines, doc.scale);
	}
	const bottom = () => (view.scrollTop = view.scrollHeight);

	// ------------------------------------------------------------ the shell

	const sh = {
		cwd: saved?.cwd && find(saved.cwd)?.dir ? saved.cwd : HOME,
		previous: HOME,
		/** @type {string[]} */
		history: Array.isArray(saved?.history) ? saved.history.filter((h) => typeof h === 'string') : [],
		go(abs) {
			sh.previous = sh.cwd;
			sh.cwd = abs;
		},
		env: () => ({ USER: 'visitor', HOME, PWD: sh.cwd, SHELL: '/bin/bash', TERM: 'nostalgia', EDITOR: 'notepad', LANG: 'en_US.WEIRD' }),
	};
	const remember = () => save({ cwd: sh.cwd, history: sh.history.slice(-200) });
	remember();

	let running = false;
	let closed = false;
	/** @type {null | { resolve: (v: any) => void, reject: (e: Error) => void }} */
	let asking = null;
	let question = '';
	/** @type {null | { opts: any, resolve: () => void, reject: (e: Error) => void }} */
	let screen = null;
	/** Set by Ctrl+C: whatever the running command prints next is dropped. */
	let job = 0;

	const promptLine = () => [seg('visitor@dennismai', C.exec), seg(':'), seg(tilde(sh.cwd), C.dir), seg('$ ')];

	function drawInput() {
		const v = input.value;
		const at = input.selectionStart ?? v.length;
		typed.hidden = running && !asking;
		typed.replaceChildren(...draw(asking ? line(question, C.white) : promptLine()).childNodes);
		const cursor = document.createElement('span');
		cursor.className = 'term-cursor';
		cursor.textContent = v[at] ?? ' ';
		typed.append(v.slice(0, at), cursor, v.slice(at + 1));
	}
	function status() {
		drawInput();
		bottom();
	}

	/** Words, quotes, $NAMES, *; plus the operators between commands. */
	function parse(text) {
		/** @type {{ op: string, words: { t: string, glob: boolean }[] }[]} */
		const out = [{ op: ';', words: [] }];
		let word = '';
		let started = false;
		let glob = false;
		let q = '';
		const env = sh.env();
		const end = () => {
			if (started) out[out.length - 1].words.push({ t: word, glob });
			word = '';
			started = glob = false;
		};
		for (let i = 0; i < text.length; i++) {
			const c = text[i];
			if (c === '$' && q !== "'") {
				const name = /^\w+/.exec(text.slice(i + 1))?.[0];
				if (name) {
					word += env[name] ?? '';
					started = true;
					i += name.length;
					continue;
				}
			}
			if (q) {
				if (c === q) q = '';
				else word += c;
			} else if ((c === "'" && !/\w$/.test(word)) || c === '"') {
				q = c;
				started = true;
			} else if (c === '\\' && i + 1 < text.length) {
				word += text[++i];
				started = true;
			} else if (/\s/.test(c)) end();
			else if (c === '#' && !started) break;
			else if (';|&'.includes(c)) {
				end();
				const op = text[i + 1] === c && c !== ';' ? c + c : c;
				i += op.length - 1;
				out.push({ op, words: [] });
			} else if (c === '>') {
				end();
				while (text[i + 1] === '>') i++;
				out[out.length - 1].words.push({ t: '>', glob: false });
				out[out.length - 1].op += '>';
			} else {
				if (c === '*' || c === '?') glob = true;
				word += c;
				started = true;
			}
		}
		end();
		return out.filter((c, i) => c.words.length || (i > 0 && c.op.startsWith('|')));
	}

	/** A pattern (all .txt files, say, or part of a directory name) → the files it means (or itself, if none). */
	function expand({ t, glob }) {
		if (!glob) return [t];
		const parts = t.split('/');
		let hits = [''];
		parts.forEach((part, i) => {
			const slash = i < parts.length - 1 ? '/' : '';
			hits = hits.flatMap((h) => {
				if (!/[*?]/.test(part)) return [h + part + slash];
				const dir = find(resolve(sh.cwd, h || '.'));
				const re = globRe(part);
				return dir?.dir ? names(dir).filter((n) => re.test(n)).map((n) => h + n + slash) : [];
			});
		});
		hits = hits.filter((h) => find(resolve(sh.cwd, h)));
		return hits.length ? hits : [t];
	}

	async function run(text) {
		const mine = ++job;
		running = true;
		let ok = true;
		/** @type {import('./text.js').Line[] | null} */
		let stdin = null;
		const parts = parse(text);
		try {
			for (let i = 0; i < parts.length && !closed; i++) {
				const { op, words } = parts[i];
				if (!op.startsWith('|') || op.startsWith('||')) stdin = null;
				if ((op.startsWith('&&') && !ok) || (op.startsWith('||') && ok)) continue;
				ok = true;
				let [name = '', ...args] = words.flatMap(expand);
				if (Object.hasOwn(ALIASES, name)) {
					const [n, ...a] = ALIASES[name].split(' ');
					name = n;
					args = [...a, ...args];
				}
				if (op.endsWith('>')) {
					show({ lines: [line('bash: this website is written in stone (read-only). Nothing was saved.', C.err)] });
					ok = false;
					continue;
				}
				const next = parts[i + 1]?.op;
				const piped = next === '|' || next === '|>';
				/** @type {import('./text.js').Line[]} */
				const pipe = [];
				const live = () => {
					if (mine !== job || closed) throw new Interrupt();
				};
				const ctx = {
					name,
					args,
					piped,
					stdin,
					sh,
					out(...items) {
						live();
						for (const it of items.length ? items : ['']) {
							const doc = typeof it === 'string' ? { lines: lines(it) } : Array.isArray(it) ? { lines: [it] } : it;
							if (piped) pipe.push(...doc.lines);
							else show(doc);
						}
						bottom();
					},
					err(message) {
						live();
						ok = false;
						show({ lines: lines(message, C.err) });
						bottom();
					},
					fail: () => (ok = false),
					clear() {
						log.replaceChildren();
						pictures.length = 0;
					},
					ask: (q) => ask(q, live),
					screen: (o) => fullScreen(o, live),
					/** A key for the full screen, as if somebody had pressed it. */
					press: (k) => press(k),
					// For a full-screen program with news of its own (a file is ready).
					redraw(news) {
						if (mine !== job || !screen) return;
						if (news) $('.term-sr').textContent = news;
						redraw();
					},
					leave(path) {
						close();
						location.assign(path);
					},
					exit: close,
				};
				await launch(ctx);
				stdin = piped ? pipe : null;
			}
		} catch (e) {
			if (!(e instanceof Interrupt)) {
				console.error(e);
				show({ lines: [line('Segmentation fault (goat dumped).', C.err)] });
			}
		}
		if (closed || mine !== job) return;
		running = false;
		remember();
		status();
	}

	function launch(ctx) {
		const { name } = ctx;
		if (!name) return;
		if (Object.hasOwn(COMMANDS, name)) return COMMANDS[name].run(ctx);
		if (Object.hasOwn(JOKES, name)) return ctx.out(JOKES[name](ctx));
		const node = find(resolve(sh.cwd, name));
		if (node && /[/~]/.test(name)) {
			if (node.run) return node.run(ctx);
			return ctx.err(`bash: ${name}: ${node.dir ? 'Is a directory' : 'Permission denied. It is only a text file: try cat'}`);
		}
		// The secret words of the normal website.
		if (isCode([name, ...ctx.args].join(''))) return ctx.out(line('That word has power, but not in here. It needs the normal website: exit', C.dim));
		if (node?.run) return ctx.err(`bash: ${name}: command not found. It is right here, though: ./${name}`);
		if (node?.dir) return ctx.err(`bash: ${name}: Is a directory. Go there with: cd ${name}`);
		if (node) return ctx.err(`bash: ${name}: command not found. Read it with: cat ${name}`);
		return ctx.err(`bash: ${name}: command not found. Type help for a list, or exit to go back to the website.`);
	}

	function ask(q, live) {
		live();
		question = q;
		status();
		return new Promise((resolve, reject) => {
			asking = { resolve, reject };
			status();
			focus();
		}).then((v) => {
			live();
			return v;
		});
	}

	function submit(text) {
		if (asking) {
			const a = asking;
			show({ lines: [[seg(question, C.white), seg(text)]] });
			asking = null;
			drawInput();
			return a.resolve(text);
		}
		if (running) return;
		show({ lines: [[...promptLine(), seg(text)]] });
		const t = text.trim();
		if (t && sh.history[sh.history.length - 1] !== t) sh.history.push(t);
		at = sh.history.length;
		run(t);
	}

	function interrupt() {
		if (!running) {
			show({ lines: [[...promptLine(), seg(`${input.value}^C`)]] });
			input.value = '';
			at = sh.history.length;
			return status();
		}
		job += 1;
		running = false;
		if (asking) show({ lines: [line(`${question}${input.value}^C`)] });
		else if (!screen) show({ lines: [line('^C')] });
		const held = [asking, screen];
		asking = null;
		closeScreen();
		input.value = '';
		held.forEach((h) => h?.reject(new Interrupt()));
		status();
	}

	// ------------------------------------------------------------ full-screen programs

	function fullScreen(opts, live) {
		live();
		return new Promise((resolve, reject) => {
			screen = { opts, resolve: () => resolve(undefined), reject };
			log.hidden = form.hidden = true;
			stage.hidden = false;
			term.classList.add('is-screen');
			setBar(opts.buttons.map(([label, key]) => [label, () => press(key)]));
			$('.term-sr').textContent = opts.label;
			view.focus({ preventScroll: true });
			redraw();
		});
	}
	function redraw() {
		if (!screen) return;
		const { opts } = screen;
		const cw = charWidth();
		const { w, h } = room();
		stage.style.fontSize = '';
		stage.className = `term-screen${opts.fit === false ? '' : ' term-art'}`;
		// First guess at 16 px, then again once the real font size is known.
		let ls = opts.draw({ rows: Math.floor(h / (opts.fit === false ? 22.4 : 19.2)), cols: Math.max(10, Math.floor(w / (cw * 16))) });
		if (opts.fit !== false) {
			fit(stage, ls, opts.scale);
			ls = opts.draw({ rows: Math.floor(h / (parseFloat(stage.style.fontSize) * 1.2)), cols: 80 });
		}
		const top = view.scrollTop;
		stage.replaceChildren(...ls.map(draw));
		view.scrollTop = top;
		// Long pages: a program can say which line has to be in sight (0: start at the top).
		const row = opts.scrollTo?.();
		if (row === 0) view.scrollTop = 0;
		else if (row) stage.children[row]?.scrollIntoView({ block: 'nearest' });
	}
	/** @param {string} k @param {KeyboardEvent} [e] */
	function press(k, e) {
		if (!screen) return;
		if (screen.opts.key(k, e) === true) {
			const s = screen;
			closeScreen();
			s.resolve();
		} else redraw();
	}
	function closeScreen() {
		if (!screen) return;
		screen = null;
		stage.hidden = true;
		stage.replaceChildren();
		log.hidden = form.hidden = false;
		term.classList.remove('is-screen');
		setBar(KEYS);
		bottom();
		focus();
	}

	// ------------------------------------------------------------ keyboard and touch

	let at = sh.history.length;
	function recall(step) {
		if (asking) return;
		at = Math.min(sh.history.length, Math.max(0, at + step));
		set(sh.history[at] ?? '');
	}
	function set(v) {
		input.value = v;
		input.setSelectionRange(v.length, v.length);
		drawInput();
	}
	function complete() {
		if (running) return;
		const upTo = input.value.slice(0, input.selectionStart ?? undefined);
		const after = input.value.slice(upTo.length);
		const word = /(?:[^\s;|&]|\\ )*$/.exec(upTo)?.[0] ?? '';
		const first = !upTo.slice(0, upTo.length - word.length).replace(/^.*[;|&]/, '').trim();
		let options;
		let stem = word;
		if (first && !/[/~]/.test(word)) options = [...Object.keys(COMMANDS), ...Object.keys(JOKES)].filter((n) => n.startsWith(word)).map((n) => [n, ' ']);
		else {
			const cut = word.lastIndexOf('/') + 1;
			stem = word.slice(cut);
			const dir = find(resolve(sh.cwd, word.slice(0, cut) || '.'));
			options = dir?.dir ? names(dir, stem.startsWith('.')).filter((n) => n.startsWith(stem)).map((n) => [n, dir.kids?.[n].dir ? '/' : ' ']) : [];
		}
		if (!options.length) return;
		let common = options[0][0];
		for (const [n] of options) while (!n.startsWith(common)) common = common.slice(0, -1);
		const add = common.slice(stem.length) + (options.length === 1 ? options[0][1] : '');
		if (add) {
			input.value = upTo + add + after;
			input.setSelectionRange(upTo.length + add.length, upTo.length + add.length);
			return drawInput();
		}
		show({ lines: [[...promptLine(), seg(input.value)], line(options.map(([n, s]) => n + s.trim()).join('  '))] });
		bottom();
	}

	function focus() {
		if (screen) view.focus({ preventScroll: true });
		else input.focus({ preventScroll: true });
	}

	term.addEventListener('keydown', (e) => {
		// The page underneath listens on the document: none of this is for it.
		e.stopPropagation();
		if (e.isComposing) return;
		const ctrl = e.ctrlKey && !e.altKey && !e.metaKey;
		const k = e.key.toLowerCase();
		if (ctrl && k === 'c') {
			// With text selected, Ctrl+C still copies.
			if (getSelection()?.toString()) return;
			e.preventDefault();
			return interrupt();
		}
		if (screen) {
			// Ctrl+letter, for the programs that ask for it: key() gets "^s".
			if (ctrl && screen.opts.ctrl?.includes(k)) {
				e.preventDefault();
				if (!e.repeat) press(`^${k}`, e);
				return;
			}
			if (e.ctrlKey || e.altKey || e.metaKey || /^F\d+$/.test(e.key)) return;
			if (screen.opts.scrolls && /^(PageUp|PageDown|Home|End)$/.test(e.key)) return;
			// A focused key button works like a button; Tab still walks to them.
			if (e.target instanceof Element && bar.contains(e.target) && /^(Enter| |Tab)$/.test(e.key)) return;
			if (e.key === 'Tab' && (e.shiftKey || !screen.opts.buttons.some(([, b]) => b === 'Tab'))) return;
			e.preventDefault();
			return press(e.key, e);
		}
		if (e.target !== input) {
			// Typing with a link focused goes to the command line.
			if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.altKey && !e.metaKey) focus();
			return;
		}
		if (ctrl && k === 'l') {
			e.preventDefault();
			log.replaceChildren();
			pictures.length = 0;
			status();
		} else if (ctrl && k === 'u') {
			e.preventDefault();
			set('');
		} else if (ctrl && k === 'd') {
			e.preventDefault();
			if (!input.value && !running) submit('exit');
		} else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
			e.preventDefault();
			recall(e.key === 'ArrowUp' ? -1 : 1);
		} else if (e.key === 'Tab' && !e.shiftKey && input.value) {
			// On an empty line Tab moves on to the links, as on any page.
			e.preventDefault();
			complete();
		}
	});
	for (const type of ['keyup', 'keypress', 'pointerdown', 'pointerup', 'mousedown', 'touchstart', 'touchend'])
		term.addEventListener(type, (e) => e.stopPropagation(), { passive: true });

	input.addEventListener('input', status);
	const onSelect = () => document.activeElement === input && drawInput();
	document.addEventListener('selectionchange', onSelect);
	form.addEventListener('submit', (e) => {
		e.preventDefault();
		if (running && !asking) return;
		const v = input.value;
		input.value = '';
		submit(v);
		bottom();
	});

	term.addEventListener('click', (e) => {
		e.stopPropagation();
		const el = e.target instanceof Element ? e.target : null;
		if (el?.closest('a, .term-bar')) return;
		const key = el?.closest('[data-key]')?.getAttribute('data-key');
		if (screen) {
			if (key) press(key);
			return;
		}
		const cmd = el?.closest('[data-cmd]')?.getAttribute('data-cmd');
		if (cmd && !running) {
			input.value = '';
			submit(cmd);
			// On a phone, no keyboard popping up after every tap.
			if (!matchMedia('(pointer: coarse)').matches) focus();
			return;
		}
		if (!getSelection()?.toString()) focus();
	});

	const insert = (t) => () => {
		const p = input.selectionStart ?? input.value.length;
		input.setRangeText(t, p, input.selectionEnd ?? p, 'end');
		focus();
		status();
	};
	/** @type {[string, () => void][]} */
	const KEYS = [
		['Tab', complete],
		['↑', () => recall(-1)],
		['↓', () => recall(1)],
		['/', insert('/')],
		['help', () => submit('help')],
		['exit', () => submit('exit')],
		['Ctrl+C', interrupt],
		['~', insert('~')],
		['-', insert('-')],
		['|', insert('|')],
	];
	function setBar(list) {
		bar.replaceChildren(
			...list.map(([label, act]) => {
				const b = document.createElement('button');
				b.type = 'button';
				b.textContent = label;
				const name = { '↑': 'Up', '↓': 'Down', '←': 'Left', '→': 'Right' }[label];
				if (name) b.setAttribute('aria-label', name);
				// Keep the keyboard open: don't take the focus from the line.
				b.addEventListener('mousedown', (e) => e.preventDefault());
				b.addEventListener('click', act);
				return b;
			}),
		);
	}
	setBar(KEYS);

	// ------------------------------------------------------------ size

	const vv = window.visualViewport;
	const resize = () => {
		// Phones: stay above the on-screen keyboard.
		if (vv && matchMedia('(pointer: coarse)').matches) {
			term.style.inset = 'auto 0';
			term.style.top = `${vv.offsetTop}px`;
			term.style.height = `${vv.height}px`;
		}
		for (const [el, doc] of pictures) fit(el, doc.lines, doc.scale);
		if (screen) redraw();
		else bottom();
	};
	addEventListener('resize', resize);
	vv?.addEventListener('resize', resize);
	vv?.addEventListener('scroll', resize);
	document.fonts?.ready.then(() => !closed && resize());

	function close() {
		if (closed) return;
		closed = true;
		removeEventListener('resize', resize);
		vv?.removeEventListener('resize', resize);
		vv?.removeEventListener('scroll', resize);
		document.removeEventListener('selectionchange', onSelect);
		term.remove();
		css.remove();
		document.documentElement.classList.remove('term-on');
		inerted.forEach((e) => (/** @type {HTMLElement} */ (e).inert = false));
		if (before instanceof HTMLElement && before.isConnected) before.focus({ preventScroll: true });
		onExit();
	}

	resize();
	status();
	focus();
}
