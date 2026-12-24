// Hints that live in the developer console: a trading card (heyzoos, on the
// Donut page) and one line (ichooseyou, on the changelog).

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

export function catchHint() {
	console.log("%cGotta catch'em all!", 'color:#ffd23a;font:700 16px monospace;');
	document.documentElement.dataset.consoleHint = '';
}
