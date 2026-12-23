// Hints that live in the developer console: a trading card (heyzoos, on the
// Donut page) and a wobbling egg (ichooseyou, on the changelog).

import { motionOff } from './fx.js';

const CARD = String.raw`
 .----------------------------------------.
 | .------------------------------------. |
 | | Uzi Jesus                  {▒}{░}  | |
 | '------------------------------------' |
 | .------------------------------------. |
 | |            \   . --- .   /         | |
 | |         --  .'  _____  '.  --      | |
 | |            /  .'/////'.  \         | |
 | |     _     |   | o   o |   |    _   | |
 | |    | |     \  |   >   |  /    | |  | |
 | |   _|_|      '.|\ === /|.'     |_|_ | |
 | |  |___ \      /| '###' |\     / ___|| |
 | |    || \\  .-'  \_###_/  '-. // ||  | |
 | |    ''  \\/   |    #    |   \/  ''  | |
 | |         \_/| |   \ /   | |\_/      | |
 | |            | |    |    | |         | |
 | '------------------------------------' |
 | ░▒░▒▒ ░▒▒░▒░▒  -- ▒░▒░▒▒░        (▒)   |
 | .------------------------------------. |
 | | ▒░▒▒░ ░▒░▒▒░▒ ▒▒░ ░▒▒░▒░ ▒░▒▒ ░▒▒░ | |
 | | ░▒▒░▒▒░ ▒░▒ ░▒▒░▒░▒ ▒▒░▒ ░▒░▒▒░    | |
 | |                                    | |
 | |   "I am the way, m0*4#3%f&*#3%$"   | |
 | '------------------------------------' |
 | ░▒ ▒░▒▒░ ░▒▒░▒            [ Level 140 ]|
 '----------------------------------------'
                                    T'Ghee`;

export function cardHint() {
	console.log('%c' + CARD, 'color:#f5d300;background:#14100a;font:700 12px/1.15 "Fira Mono","Courier New",monospace;');
	document.documentElement.dataset.consoleHint = '';
}

const BALL = String.raw`
       .-""-.
     .'  o   '.
    /  o    o  \
   | /\/\/\/\/\ |
   |  o    o    |
   | \/\/\/\/\/ |
    \    o   o /
     '.__  __.'
        '--'`.slice(1);
const CATCH = 'Seven of them. Which one do you choose?';

/** The egg as a picture that moves: a console can't animate text. */
function ballSvg() {
	const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
	const rows = BALL.split('\n')
		.map((row, y) => `<text x="10" y="${22 + y * 15}" fill="${y % 2 ? '#7fe3ff' : '#c9a0ff'}">${esc(row)}</text>`)
		.join('');
	const wobble = '<animateTransform attributeName="transform" type="rotate" dur="3s" repeatCount="indefinite" keyTimes="0;0.6;0.66;0.74;0.82;0.9;1" values="0 92 150;0 92 150;-13 92 150;11 92 150;-8 92 150;4 92 150;0 92 150"/>';
	return `<svg xmlns="http://www.w3.org/2000/svg" width="190" height="160"><rect width="190" height="160" fill="#101018"/><g xml:space="preserve" font-family="Courier New,monospace" font-size="14" font-weight="700">${wobble}${rows}</g></svg>`;
}

export function ballHint() {
	// Safari's console shows no pictures: it gets the egg as plain text.
	const plain = motionOff() || !/Chrome|Firefox/.test(navigator.userAgent);
	if (plain) console.log(`%c${BALL}\n\n${CATCH}`, 'color:#c9a0ff;font:700 13px/1.15 monospace;');
	else {
		const url = `data:image/svg+xml;base64,${btoa(ballSvg())}`;
		console.log('%c ', `padding:80px 95px;line-height:160px;font-size:1px;background:url("${url}") no-repeat;`);
		console.log(`%c${CATCH}`, 'color:#ffd23a;font:700 14px monospace;');
	}
	document.documentElement.dataset.consoleHint = '';
}
