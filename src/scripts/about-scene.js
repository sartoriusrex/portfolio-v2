// The About page's night scene: the red eyes in the forest blink slowly at
// irregular intervals, and clicking them points the visitor to the Roll page.
// (Stars, river and cloud are plain CSS; see _about-scene.scss.)

import { noteSecret } from '../lib/achievements.js';
import { showRollHint } from './roll-hint';

const eyes = /** @type {HTMLButtonElement | null} */ (document.querySelector('.wizard-eyes'));
const container = document.querySelector('.container--wizard');

// Set by the layout from the visitor's choice or the system's reduced-motion setting.
const motionOff = () => document.documentElement.classList.contains('motion-off');

let timer = 0;

function blink(ms = 650) {
	if (!eyes) return;
	eyes.classList.add('shut');
	window.setTimeout(() => eyes.classList.remove('shut'), ms);
}

function schedule() {
	clearTimeout(timer);
	if (motionOff()) {
		eyes?.classList.remove('shut');
		return;
	}
	// every 4 to 9 seconds, sometimes twice in a row
	timer = window.setTimeout(() => {
		if (!document.hidden) {
			blink();
			if (Math.random() < 0.25) window.setTimeout(() => blink(450), 1100);
		}
		schedule();
	}, 4000 + Math.random() * 5000);
}

if (eyes) {
	schedule();
	document.addEventListener('motionchange', schedule);

	eyes.addEventListener('click', () => {
		if (!motionOff()) blink(300);
		noteSecret('about-eyes');
		showRollHint({
			text: 'The eyes blink. Something out there wants you to roll the die.',
			link: 'Go roll it →',
			after: container,
			returnFocus: eyes,
		});
	});
}
