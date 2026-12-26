// The "Insert coin" button's question: play the labyrinth, or the Cat Facts?
import { enter, tokens } from '../../lib/knot/token.js';
import { motionOff } from '../secrets/fx.js';
import { cancelToken } from './token-drop.js';

let dialog = null;

function build(catFacts) {
	const css = document.createElement('style');
	css.textContent = `
.knot-ask { margin: auto; max-width: min(26rem, calc(100vw - 32px)); padding: 24px; color: #fff700; background: #05050c; border: 4px solid #ff3cf0; box-shadow: 0 0 0 4px #00ffff; font: 28px/1.15 'VT323', monospace; text-align: center; }
.knot-ask::backdrop { background: rgba(5, 5, 12, 0.8); }
.knot-ask p { margin: 0 0 16px; font: inherit; color: inherit; }
.knot-ask .knot-ask__n { color: #00ffff; font-size: 22px; }
.knot-ask button { min-width: 96px; min-height: 48px; margin: 0 8px; font: inherit; color: #fff700; background: none; border: 3px solid #fff700; cursor: pointer; }
.knot-ask button:hover, .knot-ask button:focus-visible { color: #05050c; background: #39ff14; border-color: #39ff14; outline: none; }
`;
	document.head.append(css);
	dialog = document.createElement('dialog');
	dialog.className = 'knot-ask';
	dialog.setAttribute('aria-labelledby', 'knot-q');
	dialog.innerHTML = '<p id="knot-q">Do you want to play the labyrinth?</p><p class="knot-ask__n"></p><button type="button" value="yes">Yes</button><button type="button" value="no">No</button>';
	document.body.append(dialog);
	dialog.addEventListener('click', (e) => {
		const v = e.target instanceof HTMLButtonElement ? e.target.value : '';
		if (v === 'yes' && enter()) location.href = '/the-digital-knot.html';
		else if (v) {
			dialog.close();
			catFacts();
		}
	});
	// Esc closes it: neither. The token stays, and the browser gives the button its focus back.
	// (No 'close' listener for that: it fires late, and would take the focus from the Cat Facts.)
}

/**
 * @param {HTMLButtonElement} button "Insert coin"
 * @param {() => void} catFacts opens the Cat Facts box
 */
export function insertCoin(button, catFacts) {
	cancelToken(); // one that is falling, or about to
	const n = tokens();
	if (n) {
		if (!dialog) build(catFacts);
		dialog.querySelector('.knot-ask__n').textContent = n > 1 ? `You have ${n} golden tokens.` : 'You have 1 golden token.';
		dialog.showModal();
		return;
	}
	if (button.dataset.asking) return;
	const label = button.textContent;
	button.dataset.asking = '1';
	button.setAttribute('aria-live', 'assertive');
	button.textContent = 'Please insert token';
	setTimeout(() => {
		button.textContent = label;
		button.removeAttribute('aria-live');
		delete button.dataset.asking;
		catFacts();
	}, motionOff() ? 1800 : 1300);
}
