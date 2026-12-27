// Every command. { use, brief, more?, group, run(ctx) }: help and man are built
// from this table, so a new command documents itself.
//
// ctx: see programs.js, plus args (string[]), raw (the text after the command),
// stdin (Line[] | null when piped into), sh (the shell: cwd, history, env, …).

import { rolls } from '../../lib/rolls.js';
import { randomCatFact } from '../../lib/cat-facts.js';
import { pickOne } from '../../lib/dos-content.ts';
import { base, find, HOME, names, resolve, roomName, tilde } from './fs.js';
import { C, line, lines, plain, plainAll, seg } from './text.js';

const USER = 'visitor';
const HOST = 'dennismai';
const BOOT = Date.now();

const say = (...options) => () => pickOne(options);
const flagsOf = (args) => ({
	flags: new Set(args.filter((a) => /^-[a-zA-Z0-9]+$/.test(a)).flatMap((a) => [...a.slice(1)])),
	rest: args.filter((a) => !/^-[a-zA-Z0-9]+$/.test(a)),
});
/** -n 5, -n5 or -5 → 5 (and the arguments without it). */
function count(args, fallback) {
	const rest = [...args];
	const i = rest.findIndex((a) => /^-n?\d*$/.test(a) && a !== '-');
	if (i < 0) return { n: fallback, rest };
	const own = rest[i].replace(/\D/g, '');
	const n = Number(own || rest[i + 1]);
	rest.splice(i, own ? 1 : 2);
	return { n: Number.isFinite(n) ? n : fallback, rest };
}

const quote = (s) => (/^[\w./~*+-]+$/.test(s) ? s : `'${s}'`);
const kind = (n) => (n.dir ? 'dir' : n.run ? 'exec' : 'file');
const mark = { dir: '/', exec: '*', file: '' };
const color = { dir: C.dir, exec: C.exec, file: undefined };
/** What clicking a name does. */
const open = (abs, n) => (n.dir ? `cd ${quote(tilde(abs))} && ls` : n.run ? quote(tilde(abs)) : `cat ${quote(tilde(abs))}`);
const nameSeg = (name, abs, n, suffix = true) => seg(name + (suffix ? mark[kind(n)] : ''), color[kind(n)], { cmd: open(abs, n) });
/** A believable size: the same name always weighs the same. */
const size = (name) => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9000, 7) + 120;

/** The lines a command works on: its files, or what was piped in. */
async function input(ctx, files) {
	if (!files.length) {
		if (ctx.stdin) return ctx.stdin;
		ctx.err(`${ctx.name}: give me a file (or pipe something in)`);
		return null;
	}
	const out = [];
	for (const f of files) {
		const doc = await readFile(ctx, f);
		if (!doc) return null;
		out.push(...doc.lines);
	}
	return out;
}

async function readFile(ctx, path) {
	const abs = resolve(ctx.sh.cwd, path);
	const n = find(abs);
	if (!n) return void ctx.err(`${ctx.name}: ${path}: No such file or directory`);
	if (n.dir) return void ctx.err(`${ctx.name}: ${path}: Is a directory`);
	if (!n.read) return void ctx.err(`${ctx.name}: ${path}: This is a program, not a story. Run it: ${open(abs, n)}`);
	try {
		return await n.read();
	} catch {
		return void ctx.err(`${ctx.name}: ${path}: Could not be read (are you offline?)`);
	}
}

const walk = (abs, node, visit, all = false) => {
	for (const name of names(node, all)) {
		const p = `${abs === '/' ? '' : abs}/${name}`;
		const kid = node.kids[name];
		visit(p, kid);
		if (kid.dir) walk(p, kid, visit, all);
	}
};

/** @type {Record<string, { use?: string, brief: string, more?: string, group: string, run: (ctx: any) => any }>} */
export const COMMANDS = {
	// ------------------------------------------------------------ files
	ls: {
		group: 'files',
		use: 'ls [-l] [-a] [dir]',
		brief: 'list what is in a directory',
		more: 'Blue names ending in / are directories, green names ending in * are programs. You can click or tap any of them.',
		run(ctx) {
			const { flags, rest } = flagsOf(ctx.args);
			const targets = rest.length ? rest : ['.'];
			targets.forEach((t, i) => {
				const abs = resolve(ctx.sh.cwd, t);
				const n = find(abs);
				if (!n) return ctx.err(`ls: cannot access '${t}': No such file or directory`);
				if (targets.length > 1 && n.dir) ctx.out(...(i ? [line()] : []), `${t}:`);
				const list = n.dir ? names(n, flags.has('a')).map((name) => [name, `${abs === '/' ? '' : abs}/${name}`, n.kids[name]]) : [[t, abs, n]];
				if (flags.has('l')) {
					ctx.out(`total ${list.length}`);
					for (const [name, p, k] of list)
						ctx.out([seg(`${k.dir ? 'dr-xr-xr-x' : k.run ? '-r-xr-xr-x' : '-r--r--r--'} dennis web ${String(k.dir ? 4096 : size(name)).padStart(5)} Dec 19 16:20 `, C.dim), nameSeg(name, p, k)]);
				} else if (flags.has('1') || ctx.piped || list.some(([name]) => name.length > 20)) for (const [name, p, k] of list) ctx.out([nameSeg(name, p, k, !ctx.piped)]);
				else if (list.length) ctx.out(list.flatMap(([name, p, k], j) => [...(j ? [seg('  ')] : []), nameSeg(name, p, k)]));
			});
		},
	},
	cd: {
		group: 'files',
		use: 'cd [dir]',
		brief: 'go to a directory',
		more: 'cd alone goes home, cd .. goes up, cd - goes back to where you just were.',
		run(ctx) {
			const to = ctx.args[0] ?? '~';
			const abs = to === '-' ? ctx.sh.previous : resolve(ctx.sh.cwd, to);
			const n = find(abs);
			if (!n) return ctx.err(`cd: ${to}: No such file or directory`);
			if (!n.dir) return ctx.err(`cd: ${to}: Not a directory`);
			ctx.sh.go(abs);
			if (to === '-') ctx.out(tilde(abs));
		},
	},
	pwd: { group: 'files', brief: 'show where you are', run: (ctx) => ctx.out(ctx.sh.cwd) },
	cat: {
		group: 'files',
		use: 'cat file...',
		brief: 'show a file',
		more: 'Also shows ASCII pictures. The other kind of cat is around here somewhere, too.',
		async run(ctx) {
			if (!ctx.args.length) return ctx.stdin ? ctx.out({ lines: ctx.stdin }) : ctx.out('Meow. (cat needs a file: cat welcome.txt)');
			for (const f of ctx.args) {
				const doc = await readFile(ctx, f);
				if (doc) ctx.out(doc);
			}
		},
	},
	less: {
		group: 'files',
		use: 'less file',
		brief: 'read a file one screen at a time',
		more: 'Space or f: next page. b: back. Up and down arrows: one line. g and G: start and end. q: quit.',
		async run(ctx) {
			let doc = ctx.stdin && !ctx.args.length ? { lines: ctx.stdin } : null;
			if (!doc) {
				if (!ctx.args[0]) return ctx.err('less: missing file name (less is more, but not nothing)');
				doc = await readFile(ctx, ctx.args[0]);
			}
			if (doc) await pager(ctx, doc, ctx.args[0] ?? 'stdin');
		},
	},
	head: {
		group: 'files',
		use: 'head [-n lines] file',
		brief: 'the first lines of a file',
		async run(ctx) {
			const { n, rest } = count(ctx.args, 10);
			const ls = await input(ctx, rest);
			if (ls) ctx.out({ lines: ls.slice(0, n) });
		},
	},
	tail: {
		group: 'files',
		use: 'tail [-n lines] file',
		brief: 'the last lines of a file',
		async run(ctx) {
			const { n, rest } = count(ctx.args.filter((a) => a !== '-f'), 10);
			const ls = await input(ctx, rest);
			if (ls) ctx.out({ lines: n ? ls.slice(-n) : [] });
			if (ctx.args.includes('-f')) ctx.out(line('(Following... nothing ever changes here. Done following.)', C.dim));
		},
	},
	tree: {
		group: 'files',
		use: 'tree [dir]',
		brief: 'the whole map',
		run(ctx) {
			const { flags, rest } = flagsOf(ctx.args);
			const abs = resolve(ctx.sh.cwd, rest[0] ?? '.');
			const top = find(abs);
			if (!top?.dir) return ctx.err(`tree: ${rest[0]}: ${top ? 'Not a directory' : 'No such file or directory'}`);
			let dirs = 0;
			let files = 0;
			ctx.out([nameSeg(rest[0] ?? '.', abs, top, false)]);
			const draw = (p, node, indent) => {
				const list = names(node, flags.has('a'));
				list.forEach((name, i) => {
					const last = i === list.length - 1;
					const kid = node.kids[name];
					const path = `${p === '/' ? '' : p}/${name}`;
					if (kid.dir) dirs += 1;
					else files += 1;
					ctx.out([seg(`${indent}${last ? '`-- ' : '|-- '}`, C.dim), nameSeg(name, path, kid)]);
					if (kid.dir) draw(path, kid, `${indent}${last ? '    ' : '|   '}`);
				});
			};
			draw(abs, top, '');
			ctx.out(line(), `${dirs} directories, ${files} files`);
		},
	},
	find: {
		group: 'files',
		use: 'find [dir] [-name pattern]',
		brief: 'look for files by name',
		run(ctx) {
			const i = ctx.args.indexOf('-name');
			const pattern = i >= 0 ? (ctx.args[i + 1] ?? '*') : '*';
			const from = i !== 0 && ctx.args[0] && !ctx.args[0].startsWith('-') ? ctx.args[0] : '.';
			const abs = resolve(ctx.sh.cwd, from);
			const n = find(abs);
			if (!n) return ctx.err(`find: '${from}': No such file or directory`);
			const re = globRe(pattern);
			walk(abs, n, (p, k) => re.test(base(p)) && ctx.out([seg(tilde(p), color[kind(k)], { cmd: open(p, k) })]));
		},
	},
	file: {
		group: 'files',
		use: 'file name...',
		brief: 'guess what a file is',
		run(ctx) {
			for (const a of ctx.args) {
				const n = find(resolve(ctx.sh.cwd, a));
				ctx.out(`${a}: ${!n ? 'cannot open (No such file or directory)' : n.dir ? 'directory' : n.run ? 'program, 100% organic, no animations' : /\.pdf$/.test(a) ? 'PDF document, very professional' : 'ASCII text, with feelings'}`);
			}
		},
	},

	// ------------------------------------------------------------ text
	grep: {
		group: 'text',
		use: 'grep [-i] [-n] [-v] [-r] words [file...]',
		brief: 'find lines with certain words',
		async run(ctx) {
			const { flags, rest } = flagsOf(ctx.args);
			const [words, ...files] = rest;
			if (!words) return ctx.err('grep: what am I looking for?');
			let re;
			try {
				re = new RegExp(words, flags.has('i') ? 'i' : '');
			} catch {
				re = new RegExp(words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags.has('i') ? 'i' : '');
			}
			let targets = files;
			if (flags.has('r') || flags.has('R')) {
				targets = [];
				for (const f of files.length ? files : ['.']) {
					const abs = resolve(ctx.sh.cwd, f);
					const n = find(abs);
					if (!n) ctx.err(`grep: ${f}: No such file or directory`);
					else if (!n.dir) targets.push(f);
					else walk(abs, n, (p, k) => k.read && targets.push(tilde(p)));
				}
			}
			const sources = targets.length ? await Promise.all(targets.map(async (f) => [f, (await readFile(ctx, f))?.lines ?? []])) : [['', await input(ctx, [])]];
			for (const [f, ls] of sources)
				(ls ?? []).forEach((l, i) => {
					const t = plain(l);
					const hit = re.exec(t);
					if (Boolean(hit) === flags.has('v')) return;
					const where = [...(targets.length > 1 ? [seg(`${f}:`, C.pink)] : []), ...(flags.has('n') ? [seg(`${i + 1}:`, C.dim)] : [])];
					ctx.out(hit?.[0] ? [...where, seg(t.slice(0, hit.index)), seg(hit[0], C.err, { b: true }), seg(t.slice(hit.index + hit[0].length))] : [...where, ...l]);
				});
		},
	},
	wc: {
		group: 'text',
		use: 'wc file',
		brief: 'count lines, words and characters',
		async run(ctx) {
			const { flags, rest } = flagsOf(ctx.args);
			const ls = await input(ctx, rest);
			if (!ls) return;
			const t = plainAll(ls);
			const all = [['l', ls.length], ['w', t.split(/\s+/).filter(Boolean).length], ['c', t.length]];
			ctx.out([...all.filter(([k]) => !flags.size || flags.has(String(k))).map(([, v]) => String(v).padStart(6)), ' ', rest.join(' ')].join(''));
		},
	},
	sort: textTool('sort the lines of a file', (ls, f) => {
		const s = [...ls].sort((a, b) => (f.has('n') ? parseFloat(plain(a)) - parseFloat(plain(b)) : plain(a).localeCompare(plain(b))));
		return f.has('r') ? s.reverse() : s;
	}),
	uniq: textTool('drop repeated lines', (ls) => ls.filter((l, i) => !i || plain(l) !== plain(ls[i - 1]))),
	rev: textTool('.sdrawkcab enil yreve', (ls) => ls.map((l) => line([...plain(l)].reverse().join('')))),
	tac: textTool('cat, but it landed on its back', (ls) => [...ls].reverse()),
	nl: textTool('number the lines', (ls) => ls.map((l, i) => [seg(`${String(i + 1).padStart(5)}  `, C.dim), ...l])),
	echo: { group: 'text', use: 'echo words', brief: 'repeat after me', run: (ctx) => ctx.out(ctx.args[0] === '-n' ? ctx.args.slice(1).join(' ') : ctx.args.join(' ')) },
	seq: {
		group: 'text',
		use: 'seq [from] to',
		brief: 'count, like on a road trip',
		run(ctx) {
			const [a, b] = ctx.args.length > 1 ? ctx.args.map(Number) : [1, Number(ctx.args[0])];
			if (!Number.isInteger(a) || !Number.isInteger(b)) return ctx.err('seq: that is not a number');
			if (Math.abs(b - a) > 999) return ctx.err('seq: I have other plans today');
			for (let i = a; a <= b ? i <= b : i >= b; i += a <= b ? 1 : -1) ctx.out(String(i));
		},
	},

	// ------------------------------------------------------------ the website
	roll: {
		group: 'website',
		brief: 'throw the d20 and land in one of the 20 rooms',
		more: 'The same die as in the menu of the normal website. The rooms are in ~/roll. Only the normal website counts them as found.',
		run(ctx) {
			const here = rolls.find((r) => ctx.sh.cwd.startsWith(`${HOME}/roll/${roomName(r)}`));
			const r = pickOne(rolls.filter((x) => x !== here));
			ctx.out(line(`You rolled a ${r.n}: ${r.title}`, C.head, { b: true }));
			ctx.sh.go(`${HOME}/roll/${roomName(r)}`);
			return COMMANDS.ls.run({ ...ctx, args: [] });
		},
	},
	open: {
		group: 'website',
		use: 'open [dir]',
		brief: 'leave the terminal and open this page on the normal website',
		run(ctx) {
			const abs = resolve(ctx.sh.cwd, ctx.args[0] ?? '.');
			const top = abs.split('/')[2] ?? '';
			const r = rolls.find((x) => abs.startsWith(`${HOME}/roll/${roomName(x)}`));
			if (!find(abs)) return ctx.err(`open: ${ctx.args[0]}: No such file or directory`);
			ctx.leave(r ? `/${r.slug}.html` : ({ 'about-me': '/about.html', contact: '/contact.html', changelog: '/changelog.html', faq: '/faq.html', 404: '/404.html', roll: '/roll.html' }[top] ?? '/'));
		},
	},
	exit: {
		group: 'website',
		brief: 'close the terminal and go back to the normal website',
		more: 'You land on the page you came from. Ctrl+D on an empty line does the same.',
		run: (ctx) => ctx.exit(),
	},

	// ------------------------------------------------------------ the system
	help: {
		group: 'system',
		use: 'help [command]',
		brief: 'this list',
		run(ctx) {
			if (ctx.args[0]) return COMMANDS.man.run(ctx);
			ctx.out(
				[seg('This is my website, as a Linux terminal. Everything is a file. Start with '), seg('ls', C.link, { cmd: 'ls' }), seg(' or '), seg('tree', C.link, { cmd: 'tree' }), seg('.')],
				[seg('To go back to the normal website, type '), seg('exit', C.link, { cmd: 'exit' }), seg('.')],
			);
			const titles = { files: 'Files', text: 'Text', website: 'The website', system: 'The system', fun: 'Less useful' };
			for (const [g, title] of Object.entries(titles)) {
				ctx.out(line(), line(title, C.head, { b: true }));
				for (const [name, c] of Object.entries(COMMANDS)) if (c.group === g) ctx.out([seg('  '), seg(name, C.link, { cmd: `man ${name}` }), seg(' '.repeat(10 - name.length)), seg(c.brief)]);
			}
			ctx.out(
				line(),
				line('Permissions', C.head, { b: true }),
				`  ${Object.keys(JOKES).join(', ')}: they exist. That is all I will say.`,
				line(),
				line('Keys', C.head, { b: true }),
				'  Tab completes, up and down arrows repeat, Ctrl+C stops, Ctrl+L clears.',
				'  Pipes (|), && and ; work: cat welcome.txt | cowsay',
				line('More about one command: man ls', C.dim),
			);
		},
	},
	man: {
		group: 'system',
		use: 'man command',
		brief: 'the manual for one command',
		run(ctx) {
			const name = ctx.args[ctx.args.length - 1];
			if (!name) return ctx.out('What manual page do you want? For example: man exit');
			if (name === 'man' && ctx.name === 'man') ctx.out(line('Very meta.', C.dim));
			const c = COMMANDS[name];
			if (!c && Object.hasOwn(JOKES, name)) return ctx.out(line('NAME', C.head), `     ${name} - changes things`, line('BUGS', C.head), '     Does not change things.');
			if (!Object.hasOwn(COMMANDS, name)) return ctx.err(`No manual entry for ${name}. You are on your own.`);
			ctx.out(
				line(`${name.toUpperCase()}(1)          dennismai.dev Manual          ${name.toUpperCase()}(1)`, C.dim),
				line('NAME', C.head),
				`     ${name} - ${c.brief}`,
				line('SYNOPSIS', C.head),
				`     ${c.use ?? name}`,
				...(c.more ? [line('DESCRIPTION', C.head), `     ${c.more}`] : []),
				line('SEE ALSO', C.head),
				[seg('     '), seg('help', C.link, { cmd: 'help' }), seg(' for every command, '), seg('exit', C.link, { cmd: 'exit' }), seg(' for the normal website')],
			);
		},
	},
	clear: { group: 'system', brief: 'wipe the screen', run: (ctx) => ctx.clear() },
	history: {
		group: 'system',
		brief: 'what you typed so far',
		run(ctx) {
			if (ctx.args[0] === '-c') return void (ctx.sh.history.length = 0);
			ctx.sh.history.forEach((h, i) => ctx.out([seg(`${String(i + 1).padStart(5)}  `, C.dim), seg(h)]));
		},
	},
	whoami: { group: 'system', brief: 'the big question', run: (ctx) => ctx.out(USER) },
	date: { group: 'system', brief: 'what day it is out there', run: (ctx) => ctx.out(new Date().toString()) },
	cal: {
		group: 'system',
		brief: 'this month',
		run(ctx) {
			const now = new Date();
			const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
			const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
			const title = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
			const cells = [...Array(first).fill(0), ...Array.from({ length: days }, (_, i) => i + 1)];
			const rows = Array.from({ length: Math.ceil(cells.length / 7) }, (_, i) => cells.slice(i * 7, i * 7 + 7));
			ctx.out({
				art: true,
				lines: [
					line(title.padStart(Math.floor((20 + title.length) / 2)), C.head),
					line('Su Mo Tu We Th Fr Sa', C.dim),
					...rows.map((r) => r.flatMap((d, i) => [seg(i ? ' ' : ''), d === now.getDate() ? seg(String(d).padStart(2), '#000', { bg: C.white }) : seg(d ? String(d).padStart(2) : '  ')])),
				],
			});
		},
	},
	uname: { group: 'system', use: 'uname [-a]', brief: 'which system this is', run: (ctx) => ctx.out(ctx.args.length ? `WeirdLinux ${HOST} 20.0-d20 #1988 Fri Dec 19 16:20:00 1988 html/js GNU/Goat` : 'WeirdLinux') },
	hostname: { group: 'system', brief: 'the name of this machine', run: (ctx) => ctx.out(HOST) },
	uptime: { group: 'system', brief: 'how long you have been in here', run: (ctx) => ctx.out(`up ${Math.max(1, Math.round((Date.now() - BOOT) / 60000))} min, 1 user, 1 goat, load average: 0.20, 0.20, 0.20`) },
	id: { group: 'system', brief: 'who you are, in numbers', run: (ctx) => ctx.out(`uid=1988(${USER}) gid=20(crawlers) groups=20(crawlers),404(lost)`) },
	ps: {
		group: 'system',
		brief: 'what is running',
		run: (ctx) => ctx.out(line('  PID TTY      TIME     CMD', C.head), '    1 ?        38:00:00 dennis', '   20 ?        00:20:00 d20 --spin', '  404 ?        00:00:00 [missing]', '  666 ?        13:13:13 goat --watch', ' 1988 tty1     00:00:01 bash'),
	},
	kill: { group: 'system', use: 'kill pid', brief: 'stop a process', run: (ctx) => ctx.out({ 1: 'dennis: still here.', 20: 'The die keeps spinning.', 404: 'Already missing.', 666: 'The goat looks at you. You take it back.', 1988: 'That is the terminal you are typing in. Try exit.' }[ctx.args[ctx.args.length - 1]] ?? 'No such process. Violence is rarely the answer.') },
	df: { group: 'system', brief: 'disk space', run: (ctx) => ctx.out(line('Filesystem   Size  Used  Avail  Mounted on', C.head), '/dev/cheese  640K  640K     0  /   (ought to be enough for anybody)') },
	which: {
		group: 'system',
		use: 'which command',
		brief: 'where a command lives',
		run: (ctx) => ctx.args.forEach((a) => (Object.hasOwn(COMMANDS, a) || Object.hasOwn(JOKES, a) ? ctx.out(`/usr/bin/${a}`) : ctx.err(`which: no ${a} here`))),
	},
	env: { group: 'system', brief: 'the environment', run: (ctx) => Object.entries(ctx.sh.env()).forEach(([k, v]) => ctx.out(`${k}=${v}`)) },

	true: { group: 'system', brief: 'agree', run: () => {} },
	false: { group: 'system', brief: 'disagree', run: (ctx) => ctx.fail() },

	// ------------------------------------------------------------ fun
	cowsay: {
		group: 'fun',
		use: 'cowsay words',
		brief: 'a cow says it',
		run(ctx) {
			const words = (ctx.args.length ? ctx.args.join(' ') : ctx.stdin ? plainAll(ctx.stdin) : 'Moo.').replace(/\s+/g, ' ').trim();
			const rows = [''];
			for (const w of words.split(' ')) {
				if (`${rows[rows.length - 1]} ${w}`.length > 40) rows.push('');
				rows[rows.length - 1] = `${rows[rows.length - 1]} ${w}`.trim();
			}
			const w = Math.max(...rows.map((r) => r.length));
			ctx.out({
				art: true,
				lines: [` ${'_'.repeat(w + 2)}`, ...rows.map((r) => `| ${r.padEnd(w)} |`), ` ${'-'.repeat(w + 2)}`, '        \\   ^__^', '         \\  (oo)\\_______', '            (__)\\       )\\/\\', '                ||----w |', '                ||     ||'].map((l) => line(l)),
			});
		},
	},
	fortune: {
		group: 'fun',
		brief: 'wisdom, or a cat fact',
		run: (ctx) =>
			ctx.out(
				pickOne([
					'You will soon type another command.',
					'The die knows.',
					'A goat will remember you.',
					'Cheese is the answer. The question is not important.',
					'Beware of velociraptors arriving on the dot.',
					'Someone is thinking of you. It is a cat. It wants food.',
					randomCatFact(),
				]),
			),
	},
	neofetch: {
		group: 'fun',
		brief: 'show off your system',
		run(ctx) {
			const art = ['      /\\      ', '     /* \\     ', '    /  * \\    ', '   / *    \\   ', '  /________\\  ', '   | o  o |   ', '   |  /\\  |   ', '    \\VVVV/    ', '     \\VV/     '];
			const info = [`${USER}@${HOST}`, '-----------------', 'OS: WeirdLinux 20.0 (Halloumi)', 'Host: a corner of the web', 'Kernel: d20', 'Shell: bash, sort of', `Resolution: ${innerWidth}x${innerHeight}`, 'CPU: 1 wizard', 'Memory: 640K, mostly nostalgia'];
			ctx.out({ art: true, lines: art.map((a, i) => [seg(a, C.pink), seg(`  ${info[i] ?? ''}`, i ? undefined : C.head)]) });
		},
	},
	sl: {
		group: 'fun',
		brief: 'you meant ls',
		run: (ctx) => ctx.out({ art: true, lines: ['      ====        ________', '  _D _|  |_______/        \\__I_I_____===__|', '   |(_)---  |   H\\________/ |   |        =|', '   /     |  |   H  |  |     |   |         |', '  |      |  |   H  |__--------------------|', '  | ________|___H__/__|_____/[][]~\\_______|', '  |/ |   |-----------I_____I [][] []  D   |', '   \\_/      \\O=====O=====O=====O_/      \\_/'].map((l) => line(l)) }, line('(A steam locomotive. It would move, but there are no animations in here.)', C.dim)),
	},
};

/** A command that takes lines and gives lines back. */
function textTool(brief, change) {
	return {
		group: 'text',
		use: '<command> file',
		brief,
		async run(ctx) {
			const { flags, rest } = flagsOf(ctx.args);
			const ls = await input(ctx, rest);
			if (ls) ctx.out({ lines: change(ls, flags) });
		},
	};
}
for (const [name, c] of Object.entries(COMMANDS)) c.use = c.use?.replace('<command>', name);

export const globRe = (p) => new RegExp(`^${p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);

/** Splits a line into rows of at most `cols` characters, at spaces where it can. */
function fold(l, cols) {
	/** @type {import('./text.js').Line[]} */
	const out = [[]];
	let used = 0;
	for (const s of l)
		for (const word of s.t.match(/\s+|\S+/g) ?? []) {
			for (let rest = word; rest; ) {
				if (used && used + rest.length > cols) {
					out.push([]);
					used = 0;
					rest = rest.trimStart();
					if (!rest) break;
				}
				const part = rest.slice(0, cols);
				out[out.length - 1].push({ ...s, t: part });
				used += part.length;
				rest = rest.slice(cols);
			}
		}
	return out;
}

async function pager(ctx, doc, name) {
	let top = 0;
	let end = 0;
	let tall = 1;
	await ctx.screen({
		label: `less: ${name}`,
		fit: Boolean(doc.art),
		scale: doc.scale,
		buttons: [
			['Next', ' '],
			['Back', 'b'],
			['Quit', 'q'],
		],
		draw: ({ rows, cols }) => {
			const all = doc.art ? doc.lines : doc.lines.flatMap((l) => fold(l, cols));
			tall = Math.max(1, rows - 1);
			end = Math.max(0, all.length - tall);
			top = Math.min(end, Math.max(0, top));
			return [...all.slice(top, top + tall), line(top >= end ? `${name} (END) - q quits` : `${name} ${Math.round(((top + tall) / all.length) * 100)}% - Space: more, q: quit`, '#000', { bg: C.white })];
		},
		key: (k) => {
			if (k === 'q' || k === 'Escape') return true;
			if (k === ' ' || k === 'f' || k === 'PageDown') top += tall;
			else if (k === 'b' || k === 'PageUp') top -= tall;
			else if (k === 'ArrowDown' || k === 'j' || k === 'Enter') top += 1;
			else if (k === 'ArrowUp' || k === 'k') top -= 1;
			else if (k === 'g' || k === 'Home') top = 0;
			else if (k === 'G' || k === 'End') top = end;
		},
	});
}

// ---------------------------------------------------------------- commands that change nothing

const what = (ctx, fallback = 'it') => ctx.args.filter((a) => !a.startsWith('-')).pop() ?? fallback;

/** Asked to change something: a joke, and nothing changes. @type {Record<string, (ctx: any) => string>} */
export const JOKES = {
	sudo: (ctx) =>
		/^make me a sandwich/i.test(ctx.args.join(' '))
			? 'Okay. (You get a Halloumi sandwich. It is squeaky.)'
			: pickOne([`${USER} is not in the sudoers file. This incident will be reported to the Goat.`, 'You said the magic word. It was the wrong one.', 'Password: ******** (Nice try. That was "cheese", wasn\'t it?)']),
	su: say('You are already super. No need for a user.'),
	chmod: (ctx) => (/777|a\+w/.test(ctx.args.join(' ')) ? `chmod: ${what(ctx, 'everything')} is now readable, writable and edible by everyone. (It is not.)` : pickOne(['chmod: the wizard has the only write permission, and he lost it.', `chmod: ${what(ctx)} thanks you for the offer, but feels fine as it is.`])),
	chown: (ctx) => `chown: ${what(ctx)} belongs to nobody. ${what(ctx)} is a free spirit.`,
	chgrp: say('chgrp: the group voted. The answer is no.'),
	passwd: say('passwd: your new password is "hunter2". It looks like ******* to you. Also, it does nothing.'),
	rm: (ctx) => (/-\w*r/.test(ctx.args.join(' ')) ? 'rm: deleting everything... 3... 2... 1... Just kidding. It is all still here. Breathe.' : pickOne([`rm: ${what(ctx)} says: "no u".`, 'rm: nope. Everything here stays.'])),
	rmdir: say('rmdir: that directory has tenants.'),
	mv: (ctx) => `mv: ${what(ctx)} is comfortable where it is.`,
	cp: say('cp: one of each is enough.'),
	mkdir: say('mkdir: the building inspector (a goat) refused your permit.'),
	touch: say('touch: please do not touch the exhibits.'),
	ln: say('ln: this is not that kind of link page. Try roll 12.'),
	dd: say('dd: 0 disks destroyed. You are welcome.'),
	mkfs: say('mkfs: Nice try. The disk says thank you.'),
	shutdown: say('shutdown: the website is not tired yet. (exit takes you back to it.)'),
	reboot: say('reboot: have you tried turning yourself off and on again?'),
	apt: say('apt: 0 upgraded, 0 newly installed, 1 cat not removed.'),
	npm: say('npm: added 1,988 packages to look at a text file.'),
	git: (ctx) => (/^push/.test(ctx.args.join(' ')) ? 'git: not before I say so.' : 'git: nothing to commit, working tree weird'),
	vim: say('vim: opened and closed for you. That is the hard part.'),
	emacs: say('emacs: a fine operating system, but this one is taken.'),
	nano: say('nano: too small to see.'),
	ssh: say('ssh: Connection refused. They saw you coming.'),
	ping: (ctx) => `ping: ${what(ctx, 'pong')}: pong.`,
	curl: say('curl: 10 more. Feel the burn.'),
	wget: say('wget: there is no internet in here. Look around you.'),
	make: say('make: *** No rule to make a target. We are pacifists.'),
};

export const ALIASES = { ll: 'ls -l', la: 'ls -a', dir: 'ls', more: 'less', cls: 'clear', quit: 'exit', logout: 'exit', info: 'man', rtfm: 'help', vi: 'vim', yarn: 'npm' };
