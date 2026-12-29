// What the four silly icons on the System alert desktop open.

export const FINGER = String.raw`
            .-.
            | |
            |_|
            | |
            | |
         .-.|_|.-.
      .-.| || || |.-.
      | || || || || |
   .-.|_||_||_||_|| |
   \ \|             |
    \ '             |
     \              |
      \            /
       '.        .'
        |        |
        |________|`.slice(1);

/** [name, size, thumbnail] */
export const BIN = [
	['big-booty-charmander.png', '69 KB', '8fd3f4 0 0 12 12,ff8c2e 3 2 5 4,ff8c2e 2 5 7 6,ffe08a 4 7 3 4,222 4 3 1 1,222 6 3 1 1,ffd000 9 3 2 3'],
	['feet_pics_FINAL_final2.zip', '4.2 MB', 'f5c542 0 1 12 10,d99a1c 0 1 12 2,fff 5 1 2 1,555 5 3 2 1,fff 5 5 2 1,555 5 7 2 2'],
	['shirtless-lawn-gnomes-2009.jpg', '812 KB', '7ec850 0 7 12 5,9fd8ff 0 0 12 7,d42a2a 4 1 3 1,d42a2a 3 2 5 2,f2b98c 3 4 5 5,fff 4 6 3 2,2b4fa8 3 9 5 2'],
	['hot_singles_in_your_terminal.exe', '1.3 MB', '1a1a1a 0 1 12 10,8a8a8a 0 1 12 2,39ff14 2 5 1 1,39ff14 3 6 1 1,39ff14 2 7 1 1,39ff14 5 8 4 1'],
	['me_in_the_shower_(singing).mp3', '3.1 MB', '7a3fd0 0 0 12 12,fff 4 2 5 2,fff 4 2 1 6,fff 8 2 1 5,fff 2 7 3 2,fff 6 6 3 2'],
	['thicc-dragons-calendar.pdf', '12 MB', 'fff 1 0 10 12,d4201a 1 0 10 3,2fa03c 3 5 5 5,2fa03c 7 4 3 2,ffd84a 4 7 3 3'],
	['naughty_semicolons.js', '2 KB', 'f7df1e 0 0 12 12,222 3 3 2 2,222 3 7 2 2,222 2 9 2 1,222 8 3 2 2,222 8 7 2 2,222 7 9 2 1'],
	['sexy-spreadsheet-XXL.xlsx', '420 KB', '1d7a45 0 0 12 12,fff 2 3 3 2,fff 6 3 4 2,fff 2 6 3 1,fff 6 6 4 1,fff 2 8 3 2,fff 6 8 4 2'],
	['grandpas_speedo_collection.gif', '7.7 MB', '9fd8ff 0 0 12 12,f2b98c 2 0 8 12,e0267d 2 4 8 2,e0267d 3 6 6 1,e0267d 4 7 4 1,9fd8ff 5 9 2 3'],
	['butt-dial-recordings.wav', '88 MB', '222 0 0 12 12,00c2d1 1 5 1 2,00c2d1 3 3 1 6,00c2d1 5 1 1 10,00c2d1 7 4 1 4,00c2d1 9 2 1 8'],
	['nude_molerat_(nature_homework).png', '640 KB', '6b4a2f 0 0 12 12,f0b8a8 2 4 8 5,f0b8a8 8 3 3 4,222 9 4 1 1,fff 10 7 1 2,d99686 3 9 1 1,d99686 7 9 1 1'],
	['wet-n-wild-otters-uncut.avi', '700 MB', '2b7fc4 0 0 12 12,111 0 0 12 1,111 0 11 12 1,7a4a28 3 3 6 4,e0c09a 4 5 4 2,222 4 4 1 1,222 7 4 1 1,8fd3f4 1 8 10 1'],
	['do_not_open_mom.txt', '0 KB', 'dcdcdc 1 0 10 12,777 3 3 6 1,999 3 5 6 1,999 3 7 4 1'],
	['spank-the-printer.bat', '1 KB', 'c0c0c0 0 1 12 10,1f3f9e 0 1 12 2,fff 2 5 8 5,666 5 6 2 1,666 4 7 4 1,666 5 8 2 1'],
	['definitely_taxes.mov', '1.9 GB', '111 0 0 12 12,fff 1 1 1 1,fff 1 4 1 1,fff 1 7 1 1,fff 1 10 1 1,fff 10 1 1 1,fff 10 4 1 1,fff 10 7 1 1,fff 10 10 1 1,e84a8a 3 2 6 8,ffd0b0 5 4 2 4'],
];
/** A thumbnail, 12 x 12 pixels (as big as a dragon ball): "color x y w h, ...". */
export const thumb = (spec) =>
	`<svg class="thumb" viewBox="0 0 12 12" aria-hidden="true" shape-rendering="crispEdges">${spec
		.split(',')
		.map((r) => r.split(' '))
		.map(([c, x, y, w, h]) => `<rect fill="#${c}" x="${x}" y="${y}" width="${w}" height="${h}" />`)
		.join('')}</svg>`;
/** The six-star dragon ball hides behind this name. */
export const BALL_FILE = ['bulma-vegeta-fan-art.gif', '9001 KB'];
/** A line in the bin, without its thumbnail. @param {string[]} f */
export const binLine = ([name, size]) => ` ${name.padEnd(Math.max(...BIN.map(([n]) => n.length)) + 1)}${size}\n`;
export const binFoot = (n) => `\n${n} items. You can empty the bin,\nbut not your conscience.`;

// An ordinary orange tabby on a sofa. The page blurs it beyond recognition.
export const CAT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" preserveAspectRatio="xMidYMid slice">
<rect width="320" height="220" fill="#54708a"/><rect y="150" width="320" height="70" fill="#7b3f58"/>
<path d="M225 165q60-10 50-70" stroke="#e8842a" stroke-width="20" fill="none" stroke-linecap="round"/>
<ellipse cx="165" cy="150" rx="78" ry="50" fill="#f0922f"/><ellipse cx="150" cy="168" rx="40" ry="28" fill="#fbe3c4"/>
<path d="M190 108l12 30M212 114l8 28M170 102l8 28" stroke="#b9591a" stroke-width="9"/>
<path d="M72 62l8-44 32 26zM168 62l-8-44-32 26z" fill="#e8842a"/>
<ellipse cx="120" cy="80" rx="52" ry="44" fill="#f0922f"/><ellipse cx="120" cy="98" rx="24" ry="17" fill="#fbe3c4"/>
<path d="M120 40v20M104 43l4 17M136 43l-4 17" stroke="#b9591a" stroke-width="7"/>
<circle cx="100" cy="76" r="9" fill="#2c3a12"/><circle cx="140" cy="76" r="9" fill="#2c3a12"/><path d="M114 90h12l-6 7z" fill="#d86a78"/></svg>`;

// The Games folder (the games themselves are in games.js).
/** Its icons, like the thumbnails above. @type {Record<string, string>} */
export const GAME_ICONS = {
	'SOL.EXE': '111 1 0 8 11,fff 2 1 6 9,d4201a 3 2 1 1,d4201a 4 4 2 3,d4201a 3 5 4 1,111 5 2 7 10,2b4fa8 6 3 5 8,8fb4ff 7 4 1 1,8fb4ff 9 6 1 1,8fb4ff 7 8 1 1',
	'HEARTS.EXE': '0f7a3a 0 0 12 12,e0267d 2 2 3 4,e0267d 7 2 3 4,e0267d 3 3 6 5,e0267d 4 8 4 1,e0267d 5 9 2 1,fff 3 3 1 1',
	'GOATSKI.EXE': '9fd8ff 0 0 12 12,dceeff 0 5 5 7,dceeff 5 7 4 5,dceeff 9 9 3 3,1f7a3a 1 1 3 4,6b4a2f 2 5 1 1,fe53bb 6 2 2 2,2b4fa8 6 4 2 2,222 5 6 5 1',
	'CATS.EXE': 'c85a78 0 0 12 12,e88aa0 0 0 12 1,8a3450 0 11 12 1,e8923a 2 2 3 3,e8923a 7 2 3 3,e8923a 2 4 8 6,1a1420 3 6 2 1,1a1420 7 6 2 1,fff6e8 5 7 2 2',
	'INSTALL.EXE': '222 1 1 10 10,c0c0c0 3 1 6 4,222 7 2 1 2,fff 3 6 6 5,999 4 7 4 1,999 4 9 4 1',
	'SAVEGAME.DAT': 'd4d4d4 1 0 10 12,777 3 2 6 1,777 3 4 3 1,d4201a 7 4 2 2,d4201a 3 7 2 2,777 6 9 3 1',
	'README.TXT': 'd4d4d4 1 0 10 12,777 3 2 6 1,777 3 4 6 1,777 3 6 6 1,777 3 8 4 1',
};
/** Files in it that aren't games. INSTALL.EXE has its own lines (one per disk). */
export const GAME_JUNK = {
	'INSTALL.EXE': { size: '1 KB', text: '' },
	'SAVEGAME.DAT': { size: '7 KB', text: 'This saved game is corrupt. You were on level 99. You were so close.' },
	'README.TXT': {
		size: '2 KB',
		text: 'GAMES, VERSION 1.0\n\nThese games are for lunch breaks only.\n\nIf the boss walks by, look worried and\npoint at the screen. Works every time.\n\nKNOWN PROBLEMS\n- There is a Goat in GOATSKI.EXE.\n  He is not a problem. You are.',
	},
};
