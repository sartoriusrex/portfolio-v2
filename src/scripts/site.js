import './secrets/index.js';
import './secrets/black-cat.js';
import { setSiteSound, siteSoundOff } from './site-sound.js';

// Runs on every page: the motion and sound toggles and the nav's contrast switch.

const root = document.documentElement;

// ---------- motion toggle ----------

const motionButton = document.querySelector('.button--motion');

export function motionOff() {
	return root.classList.contains('motion-off');
}

function syncMotionButton() {
	if (!motionButton) return;
	const off = motionOff();
	motionButton.setAttribute('aria-pressed', String(off));
	motionButton.textContent = off ? 'Play animations' : 'Pause animations';
}

function applyMotion() {
	// Looping, autoplaying videos (the GIFs on the about page).
	document.querySelectorAll('video[autoplay]').forEach((video) => {
		if (motionOff()) video.pause();
		else video.play().catch(() => {});
	});
	syncMotionButton();
	document.dispatchEvent(new CustomEvent('motionchange', { detail: { off: motionOff() } }));
}

motionButton?.addEventListener('click', () => {
	root.classList.toggle('motion-off');
	try {
		localStorage.setItem('motion', motionOff() ? 'off' : 'on');
	} catch (e) {
		// Storage blocked: the choice still holds for this page.
	}
	applyMotion();
});

applyMotion();

// ---------- sound toggle ----------

const soundButton = document.querySelector('.button--sound');

function syncSoundButton() {
	if (soundButton) soundButton.textContent = siteSoundOff() ? 'Turn on sound' : 'Turn off sound';
}

soundButton?.addEventListener('click', () => {
	setSiteSound(!siteSoundOff());
	syncSoundButton();
});
// Switched in another tab, or on another page before coming back to this one.
addEventListener('storage', syncSoundButton);
addEventListener('pageshow', syncSoundButton);

syncSoundButton();

// ---------- nav contrast ----------
// The nav bar is transparent, and its cyan text vanishes over light sections.
// Sections marked data-nav-surface="light" switch it to dark text while they sit
// under the middle of the nav bar.

const header = document.querySelector('header');
const lightSurfaces = document.querySelectorAll('[data-nav-surface="light"]');
let surfaceObserver;

function watchSurfaces() {
	surfaceObserver?.disconnect();
	if (!header || lightSurfaces.length === 0) return;

	const line = Math.round(header.offsetHeight / 2);
	const under = new Set();

	surfaceObserver = new IntersectionObserver(
		(entries) => {
			for (const entry of entries) {
				if (entry.isIntersecting) under.add(entry.target);
				else under.delete(entry.target);
			}
			header.classList.toggle('nav--on-light', under.size > 0);
		},
		// Shrink the viewport to a 1px line through the middle of the nav bar.
		{ rootMargin: `-${line}px 0px -${window.innerHeight - line - 1}px 0px` },
	);
	lightSurfaces.forEach((el) => surfaceObserver.observe(el));
}

watchSurfaces();
let resizeTimer;
window.addEventListener('resize', () => {
	clearTimeout(resizeTimer);
	resizeTimer = setTimeout(watchSurfaces, 150);
});
