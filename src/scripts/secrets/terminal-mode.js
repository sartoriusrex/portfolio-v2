// whiterabbit / dejavu: the whole site turns into a Linux terminal until the visitor types exit. This file is only the door, loaded on
// every page; the terminal itself (src/scripts/terminal/) is fetched when needed.
//
// While it is open, <html> has the class "term-on" and sessionStorage
// "secrets.terminal" remembers it, so a reload (or another page in the same tab)
// opens it again without the show.

import { loading } from '../loading.js';
import { claimCheat, motionOff, toast } from './fx.js';

const KEY = 'secrets.terminal';
export const TERMINAL_CODES = ['whiterabbit', 'dejavu'];

/** Only letters count, like the typed codes. @param {string} phrase */
export const isTerminalCode = (phrase) => TERMINAL_CODES.includes(phrase.toLowerCase().replace(/[^a-z]/g, ''));

function remembered() {
	try {
		return JSON.parse(sessionStorage.getItem(KEY) || 'null');
	} catch {
		return null;
	}
}
function remember(state) {
	try {
		if (state) sessionStorage.setItem(KEY, JSON.stringify(state));
		else sessionStorage.removeItem(KEY);
	} catch {}
}

/** The terminal, and the digital rain in front of it if there is one. @param {boolean} show */
const fetchTerminal = (show) => Promise.all([import('../terminal/index.js'), show && !motionOff() ? import('../terminal/rain.js') : null]);

/** Somebody is typing one of the codes: the files are on their way before the last letter. */
export function expectTerminal() {
	// If this fails, enterTerminal() tries again, and says so if it must.
	fetchTerminal(true).catch(() => {});
}

/**
 * @param {{ show?: boolean, isCode?: (word: string) => boolean }} [opts]
 *   show: play the digital rain first. isCode: is this word a cheat code?
 * @returns {boolean} false if something else has the screen
 */
export function enterTerminal({ show = true, isCode = () => false } = {}) {
	const release = claimCheat({ quiet: true });
	if (!release) return false;
	loading(fetchTerminal(show)).then(
		([{ openTerminal }, falling]) => {
			// A page in full screen would hide us.
			if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
			const wake = sleepPage();
			const open = () =>
				openTerminal({
					saved: remembered(),
					save: remember,
					isCode,
					onExit: () => {
						remember(null);
						wake();
						release();
					},
				});
			if (falling) falling.rain(open);
			else open();
		},
		() => {
			release();
			toast('The rabbit got away. Try again.');
		},
	);
	return true;
}

/** Pauses the page behind the terminal the way a hidden tab would. Returns the undo. */
function sleepPage() {
	const tell = () => document.dispatchEvent(new Event('visibilitychange'));
	const videos = [...document.querySelectorAll('video')].filter((v) => !v.paused);
	Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
	tell();
	videos.forEach((v) => v.pause());
	return () => {
		Reflect.deleteProperty(document, 'hidden');
		tell();
		if (!motionOff()) videos.forEach((v) => v.play().catch(() => {}));
	};
}

/** Was it open before this page loaded? Then open it again. */
export function resumeTerminal(opts) {
	if (remembered()) enterTerminal({ ...opts, show: false });
}
