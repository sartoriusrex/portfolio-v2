// A hint to a cheat code (bullettime), printed to the developer console on
// the Home and About pages. Blank lines above and below make it stand apart.

export function whiteRabbit() {
	console.log('%c\n\n\nWake up, Crawler. Follow the white rabbit.\n\n\n', 'font: 13px/1.5 monospace; color: #39FF14;');
	// blacksheepwall says "Also in the console" on pages that log a hint.
	document.documentElement.dataset.consoleHint = '';
}
