// Everything that can be typed in terminal mode and what comes out, for the
// admin page (only that page imports this file). The build fails when a command
// or program exists in the terminal but not here, or the other way around.
import commandsSource from '../scripts/terminal/commands.js?raw';
import diskSource from '../scripts/terminal/fs.js?raw';

type Row = [what: string, result: string];
export type Group = { title: string; rows: Row[] };

const COMMANDS: Group[] = [
	{
		title: 'Files',
		rows: [
			['ls [-l] [-a] [-1] [dir]', 'Lists a directory. Directories are blue with /, programs green with *; every name can be clicked. -l: details, -a: also the dotfiles (.bashrc and .plan, two small jokes), -1: one per line.'],
			['cd [dir]', 'Goes to a directory. Alone: home. "cd ..": up. "cd -": back to the last one.'],
			['pwd', 'Prints the current directory, e.g. /home/roll.'],
			['cat file…', 'Prints a file, ASCII pictures included. Without a file: "Meow. (cat needs a file: cat welcome.txt)".'],
			['less file', 'Reads a file screen by screen. Space/f next, b back, arrows one line, g/G start/end, q quits.'],
			['head [-n 5] file', 'The first 10 (or n) lines.'],
			['tail [-n 5] file', 'The last 10 (or n) lines. -f: "Following... nothing ever changes here."'],
			['tree [-a] [dir]', 'The whole map as a tree, with a count of directories and files.'],
			['find [dir] [-name pattern]', 'Finds files by name, e.g. find -name "*.txt".'],
			['file name…', 'Guesses the type: "ASCII text, with feelings", "program, 100% organic, no animations", …'],
		],
	},
	{
		title: 'Text',
		rows: [
			['grep [-i] [-n] [-v] [-r] words [file…]', 'Finds lines with those words, match in red. -i any case, -n line numbers, -v lines without them, -r whole directories.'],
			['wc [-l] [-w] [-c] file', 'Counts lines, words and characters.'],
			['sort [-r] [-n] file', 'Sorts the lines. -r reversed, -n by number.'],
			['uniq file', 'Drops repeated lines that follow each other.'],
			['rev file', 'Every line backward.'],
			['tac file', 'The lines from last to first.'],
			['nl file', 'Numbers the lines.'],
			['echo words', 'Repeats the words. Knows $USER, $HOME, $PWD, $SHELL, $TERM, $EDITOR and $LANG.'],
			['seq [from] to', 'Counts. More than 1,000 numbers: "I have other plans today".'],
		],
	},
	{
		title: 'The website',
		rows: [
			['roll', 'Rolls the d20: goes to one of the 20 rooms and lists it. The room does not count as found.'],
			['open [dir]', 'Closes the terminal and opens that page (default: the current directory) on the normal website.'],
			['exit', 'Closes the terminal, back to the page the visitor came from. Ctrl+D does the same.'],
		],
	},
	{
		title: 'The system',
		rows: [
			['help [command]', 'Lists every command and the keys. With a name: the same as man.'],
			['man command', 'The manual page of one command. "man man": "Very meta."'],
			['clear', 'Empties the screen.'],
			['history [-c]', 'What was typed so far, numbered. -c forgets it.'],
			['whoami', '"visitor".'],
			['date', 'The real date and time.'],
			['cal', 'This month, today highlighted.'],
			['uname [-a]', '"WeirdLinux"; -a adds "… GNU/Goat".'],
			['hostname', '"dennismai".'],
			['uptime', 'Minutes since the page loaded, "1 user, 1 goat".'],
			['id', '"uid=1988(visitor) gid=20(crawlers) groups=20(crawlers),404(lost)".'],
			['ps', 'A fixed list of processes: dennis, d20 --spin, [missing], goat --watch, bash.'],
			['kill pid', 'A joke for each number from ps (1, 20, 404, 666, 1988). Stops nothing.'],
			['df', 'Disk space: /dev/cheese, 640K, 100% full.'],
			['which command', 'Where a command "lives": /usr/bin/…'],
			['env', 'The variables echo knows.'],
			['true', 'Does nothing, successfully. For && and ||.'],
			['false', 'Does nothing, and fails. For && and ||.'],
		],
	},
	{
		title: 'Less useful',
		rows: [
			['cowsay words', 'An ASCII cow says it. Also takes piped text.'],
			['fortune', 'A random piece of wisdom, or a cat fact.'],
			['neofetch', 'A pink ASCII wizard next to made-up system details.'],
			['sl', 'A steam locomotive, parked (no animations in here).'],
		],
	},
	{
		title: 'Only jokes (they never change anything)',
		rows: [
			['sudo', '"…not in the sudoers file. This incident will be reported to the Goat." and two others. "sudo make me a sandwich": "Okay." and a squeaky Halloumi sandwich.'],
			['su', '"You are already super. No need for a user."'],
			['chmod', 'The wizard lost the write permission, or the file feels fine as it is. 777: "readable, writable and edible by everyone. (It is not.)"'],
			['chown', 'The file "belongs to nobody" and "is a free spirit".'],
			['chgrp', '"the group voted. The answer is no."'],
			['passwd', '"your new password is hunter2", which does nothing.'],
			['rm', 'The file says "no u". With -r: "deleting everything... 3... 2... 1... Just kidding."'],
			['rmdir', '"that directory has tenants."'],
			['mv', 'The file "is comfortable where it is".'],
			['cp', '"one of each is enough."'],
			['mkdir', '"the building inspector (a goat) refused your permit."'],
			['touch', '"please do not touch the exhibits."'],
			['ln', '"this is not that kind of link page. Try roll 12."'],
			['dd', '"0 disks destroyed. You are welcome."'],
			['mkfs', '"Nice try. The disk says thank you."'],
			['shutdown', '"the website is not tired yet."'],
			['reboot', '"have you tried turning yourself off and on again?"'],
			['apt', '"0 upgraded, 0 newly installed, 1 cat not removed."'],
			['npm', '"added 1,988 packages to look at a text file."'],
			['git', '"nothing to commit, working tree weird". git push: "not before I say so."'],
			['vim', '"opened and closed for you. That is the hard part."'],
			['emacs', '"a fine operating system, but this one is taken."'],
			['nano', '"too small to see."'],
			['ssh', '"Connection refused. They saw you coming."'],
			['ping', '"pong."'],
			['curl', '"10 more. Feel the burn."'],
			['wget', '"there is no internet in here. Look around you."'],
			['make', '"No rule to make a target. We are pacifists."'],
		],
	},
];

const PROGRAMS: Group = {
	title: 'Programs in the directories (run with ./name)',
	rows: [
		['~/cat-fact', 'A random cat fact.'],
		['~/about-me/red-eyes', 'The eyes blink and suggest roll. Counts as the page secret.'],
		['~/contact/email', 'Asks for a subject and a message, then gives a link that opens the visitor\'s email app.'],
		['~/contact/question', 'The Contact quiz; the answer hatches an egg with my email address.'],
		['~/404/click-digits', 'The digits wobble. Counts as the page secret.'],
		['~/roll/01…/calendar', 'The poop fact of the day; Enter tears off a page.'],
		['~/roll/01…/swat-fly', 'Fart sound, a former fly. Page secret.'],
		['~/roll/02…/paint', 'Paint with letters: arrows, 8 colors, 8 brushes. s (or the Save button) downloads it as pixel-smudge.txt, letters only. The drawing hangs in masterpiece.txt until the page is left.'],
		['~/roll/03…/touch-flag', 'The goat comes down and screams. Page secret.'],
		['~/roll/06…/poke', 'Poke cats 1 to 6; all six → KABOOM. Page secret.'],
		['~/roll/07…/dos.com', 'Riddles, questions, jokes, the green glass door (page secret) and the adventure. Does not count toward the DOS page\'s own progress.'],
		['~/roll/07…/adventure', 'The adventure (option 5 of the DOS page) in letters: the same game and the same saves, with text maps.'],
		['~/roll/08…/touch-moon', 'The picture again with a burning sky. Page secret.'],
		['~/roll/09…/poke-donut', 'One of her lines and a hiss; every third poke is Mongo. Page secret.'],
		['~/roll/11…/leaked-footage', 'An ASCII rickroll, with a link to the video.'],
		['~/roll/11…/rec', 'DUN DUN DUNNNNN. Page secret.'],
		['~/roll/12…/counter', 'A visitor number; every third one is 666666 with a bleat. Two page secrets.'],
			['~/roll/12…/bomb', 'It ticks, and the city bus jumps the gap, in ASCII. Page secret.'],
		['~/roll/13…/piano', 'The keyboard plays notes; Tab changes the instrument. Ctrl+R records (up to 100 sounds) and stops, Ctrl+P plays it back, Ctrl+S downloads kazoo-orchestra.wav, Ctrl+X erases; phones get buttons. Same recording as on the normal page.'],
		['~/roll/14…/lava', 'One still picture of liquid neon; each key press stirs it once.'],
		['~/roll/17…/type', 'The Nyquist; pressed keys light up. Typing "dennis" makes a noise (page secret). V and X right after each other: the gas, in words, with the same result as on the page (page secret; it uses up the needle or costs a life). The needle itself is only on the normal page.'],
		['~/roll/20…/DO-NOT-RUN', 'The fake virus alerts, one Enter at a time, then "Phew. Everything\'s fine."'],
		['~/roll/(a game)/play', 'Also the .exe files in the rooms of the DOS, Windows, arcade and both console pages. Says the game needs the normal website and offers to go there (y/N).'],
	],
};

const HIDDEN: Group = {
	title: 'Hidden files (only ls -a shows them)',
	rows: [
		['/.perfect-website.txt', 'A parody of motherfuckingwebsite.com, with goats instead of swearing. Links to the original at the end.'],
		['~/.plan', 'My to-do list. Item 3 hints at the file above.'],
		['~/.bashrc', 'A few settings, and a hello.'],
	],
};

const SHELL: Group = {
	title: 'Keys and typing',
	rows: [
		['Tab', 'Completes commands and file names.'],
		['↑ / ↓', 'Goes through what was typed before.'],
		['Ctrl+C', 'Stops the running program, or drops the line.'],
		['Ctrl+L / Ctrl+U / Ctrl+D', 'Clears the screen / clears the line / exits.'],
		['a | b', 'Hands the output of a to b: cat welcome.txt | cowsay.'],
		['a ; b · a && b · a || b', 'b afterward / only if a worked / only if a failed.'],
		['* and ?', 'Match file names: cat *.txt.'],
		['> file', 'Refused: "this website is written in stone (read-only)."'],
		['another cheat code', '"That word has power, but not in here. It needs the normal website: exit".'],
		['anything else', '"command not found", with a pointer to help and exit.'],
	],
};

// Same names here and in the terminal?
const between = (from: string, to: string) => commandsSource.slice(commandsSource.indexOf(from), commandsSource.indexOf(to));
const keys = (source: string, re: RegExp) => [...source.matchAll(re)].map((m) => m[1]);
const same = (kind: string, real: string[], listed: string[]) => {
	const off = [...real.filter((n) => !listed.includes(n)).map((n) => `${n} is missing`), ...listed.filter((n) => !real.includes(n)).map((n) => `${n} does not exist`)];
	if (!real.length || off.length) throw new Error(`src/lib/terminal-guide.ts, ${kind}: ${off.join(', ') || 'nothing found in the terminal source'}`);
};
same(
	'commands',
	[...keys(between('export const COMMANDS', '/** A command that takes lines'), /^\t(\w+): (?:\{|textTool)/gm), ...keys(between('export const JOKES', 'export const ALIASES'), /^\t(\w+): /gm)],
	COMMANDS.flatMap((g) => g.rows.map(([what]) => what.split(' ')[0])),
);
same(
	'programs',
	keys(diskSource, /'?([\w.-]+)'?: exe\(/g),
	PROGRAMS.rows.map(([what]) => what.split('/').pop() ?? ''),
);

const aliases = keys(commandsSource, /export const ALIASES = \{(.*)\}/g)[0] ?? '';
const ALIASES: Group = { title: 'Short forms', rows: [...aliases.matchAll(/(\w+): '([^']+)'/g)].map(([, short, long]) => [short, `Same as ${long}.`]) };

export const TERMINAL_GUIDE: Group[] = [...COMMANDS, ALIASES, PROGRAMS, HIDDEN, SHELL];
