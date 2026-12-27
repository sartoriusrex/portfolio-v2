import './secrets/index.js';
import './secrets/black-cat.js';
import { setSiteSound, siteSoundOff } from './site-sound.js';
import { toast } from './secrets/fx.js';

// Runs on every page: the switches and the nav's contrast switch.

const root = document.documentElement;

// ---------- the switches: light or dark, sound, animations ----------
// (components/Switches.astro; the page itself follows the classes on <html>)

export function motionOff() {
	return root.classList.contains('motion-off');
}

function applyMotion() {
	// Looping, autoplaying videos (the GIFs on the about page).
	document.querySelectorAll('video[autoplay]').forEach((video) => {
		if (motionOff()) video.pause();
		else video.play().catch(() => {});
	});
	document.dispatchEvent(new CustomEvent('motionchange', { detail: { off: motionOff() } }));
}

const SWITCH = {
	theme() {
		window.siteTheme?.toggle();
		if (window.siteTheme?.night() && window.siteTheme.light()) toast("It's past 10. Your eyes, your rules. (Until 6 am.)", 4000);
	},
	sound: () => setSiteSound(!siteSoundOff()),
	motion() {
		root.classList.toggle('motion-off');
		try {
			localStorage.setItem('motion', motionOff() ? 'off' : 'on');
		} catch (e) {
			// Storage blocked: the choice still holds for this page.
		}
		applyMotion();
	},
};
for (const button of document.querySelectorAll('[data-switch]')) button.addEventListener('click', () => SWITCH[button.dataset.switch]());

applyMotion();

// ---------- nav contrast ----------
// The nav bar is half see-through, and its cyan text vanishes over light sections.
// Sections marked data-nav-surface="light" switch it to dark text while they sit
// under the middle of the nav bar. Over "dark" ones (the arcade, the wizard's night)
// the bar gets more solid in light mode (navigation.scss), as soon as they reach the
// words in its lower half.

const header = document.querySelector('header');
/** Kind of section, and the part of the bar (0: top, 1: bottom) it has to be under. */
const PARTS = { light: [0.5, 0.5], dark: [0.4, 0.92] };
let surfaceObservers = [];

function watchSurfaces() {
	surfaceObservers.forEach((observer) => observer.disconnect());
	surfaceObservers = [];
	if (!header) return;
	for (const [kind, [from, to]] of Object.entries(PARTS)) {
		const sections = document.querySelectorAll(`[data-nav-surface="${kind}"]`);
		if (!sections.length) continue;
		const top = Math.round(header.offsetHeight * from);
		const bottom = Math.round(header.offsetHeight * to);
		const under = new Set();
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) under.add(entry.target);
					else under.delete(entry.target);
				}
				header.classList.toggle(`nav--on-${kind}`, under.size > 0);
			},
			// Shrink the viewport to that part of the nav bar (at least a 1px line).
			{ rootMargin: `-${top}px 0px -${window.innerHeight - bottom - 1}px 0px` },
		);
		sections.forEach((el) => observer.observe(el));
		surfaceObservers.push(observer);
	}
}

watchSurfaces();
let resizeTimer;
window.addEventListener('resize', () => {
	clearTimeout(resizeTimer);
	resizeTimer = setTimeout(watchSurfaces, 150);
});
