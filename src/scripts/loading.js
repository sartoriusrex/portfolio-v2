// Says that something is still on its way. For everything that is fetched after a click or a key:
//
//   const { bus50 } = await loading(import('./scenes/bus.js'));
//   await loading(import('../adventure/screen.js'), () => { const p = print('Loading...'); return () => p.remove(); });
//
// Only when it takes longer than AFTER_MS, so nobody on a fast connection sees it flash. It
// passes on what was loaded, and also the error: whoever asked says so and lets the visitor try
// again (gotLost in fx.js, or words of their own). The words stand still and are read out.
//
// What happens before a page's own scripts are there is in components/Early.astro.

import { hideToast, toast } from './secrets/fx.js';

/** A click without any answer feels broken after 0.2 s. */
export const AFTER_MS = 200;

/** Words that fit the page. @type {Record<string, string>} */
const WORDS = {
	'enormous-butter-seal': '⌛ Please wait...',
	'green-glass-terminal': 'Loading...',
};
const words = () => WORDS[/** @type {any} */ (window).__ROLL_SLUG__] ?? 'Loading…';

function sayIt() {
	toast(words(), 0, '', true);
	return () => {
		// Unless somebody else has said something in the meantime.
		if (document.querySelector('.secret-toast')?.textContent === words()) hideToast();
	};
}

/**
 * @template T
 * @param {Promise<T>} work
 * @param {() => (() => void)} [show] shows it, and returns how to take it away again
 * @returns {Promise<T>}
 */
export async function loading(work, show = sayIt) {
	/** @type {(() => void) | undefined} */
	let hide;
	const timer = setTimeout(() => (hide = show()), AFTER_MS);
	try {
		return await work;
	} finally {
		clearTimeout(timer);
		hide?.();
	}
}
