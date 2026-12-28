// The time, for cooldowns and everything that runs out (issue #98). It never goes back: when the
// computer's clock is behind the latest time seen here, it counts on from that time, until the
// clock has caught up. A clock set forward can't be told from time that has passed, so that works.
//
// localStorage "site.clock" = { at: the latest time seen, skew: how far the clock is behind }
import { vault } from './vault.js';

const KEY = 'site.clock';
let last = 0;
let skew = 0;

function load() {
	try {
		const v = JSON.parse(vault.getItem(KEY) ?? 'null');
		if (Number.isFinite(v?.at) && v.at > last) {
			last = v.at;
			skew = Number(v.skew) || 0;
		}
	} catch {}
}

/** Date.now(), but never earlier than before. Cheap: the games ask every frame. */
export function now() {
	const real = Date.now();
	if (real >= last) {
		skew = 0;
		return (last = real);
	}
	if (real + skew < last) skew = last - real;
	return (last = real + skew);
}

function save() {
	load();
	try {
		vault.setItem(KEY, JSON.stringify({ at: now(), skew }));
	} catch {}
}

load();
if (typeof document !== 'undefined') {
	save();
	setInterval(save, 60000);
	addEventListener('pagehide', save);
	addEventListener('storage', (e) => e.key === KEY && load());
}
