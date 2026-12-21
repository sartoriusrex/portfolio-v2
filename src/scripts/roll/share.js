// Share a game score: the phone share sheet where there is one, otherwise the
// clipboard (with a fallback for stricter browsers). Use from a click handler.
//
//   import { shareScore } from '../scripts/roll/share.js';
//   button.addEventListener('click', () => shareScore(button, 'I scored 12 in Paddle Fury 🏓'));

export async function copyText(str) {
	try {
		await navigator.clipboard.writeText(str);
	} catch {
		const area = document.createElement('textarea');
		area.value = str;
		area.setAttribute('readonly', '');
		area.style.cssText = 'position:fixed;left:-9999px';
		document.body.append(area);
		area.select();
		const ok = document.execCommand('copy');
		area.remove();
		if (!ok) throw new Error('copy failed');
	}
}

/**
 * @param {HTMLElement} button the share button (its label changes briefly)
 * @param {string} text the brag line, without the link
 * @returns {Promise<'shared' | 'copied' | 'cancelled' | 'failed'>}
 */
export async function shareScore(button, text) {
	const url = location.origin + location.pathname;
	// Remember the real label once, so a second click during "Copied!" can't
	// make "Copied!" the label for good.
	button.dataset.label ??= button.textContent;
	const label = button.dataset.label;
	const flash = (msg) => {
		button.textContent = msg;
		clearTimeout(Number(button.dataset.flashTimer));
		button.dataset.flashTimer = String(setTimeout(() => (button.textContent = label), 2500));
	};
	try {
		if (navigator.share && matchMedia('(pointer: coarse)').matches) {
			await navigator.share({ text, url });
			return 'shared';
		}
		await copyText(`${text} ${url}`);
		flash('Copied! Paste it anywhere.');
		return 'copied';
	} catch (err) {
		if (err && err.name === 'AbortError') return 'cancelled';
		flash('Could not copy, sorry.');
		return 'failed';
	}
}
