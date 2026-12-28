// The picture to keep after a win (issue #77): made in the browser, sent nowhere
// unless the player shares it.
import { matesOf } from '../../lib/adventure/combat.js';
import { names, party as heroes, several } from '../../lib/adventure/game.js';
import { dumbest, epitaph } from '../../lib/adventure/graves.js';
import { CLASSES, MATES } from '../../lib/adventure/rules.js';
import { drawArt, H, W } from './art.js';

/** Who stands on the mountain at the end. */
export const party = (g) => ({ who: several(g) ? heroes(g).map((h) => h.cls) : [g.hero.cls, ...(CLASSES[g.hero.cls].mate === 'all' ? Object.keys(MATES) : [CLASSES[g.hero.cls].mate])].slice(0, 5), goat: Boolean(g.pal), tamed: Boolean(g.flags.tamed) });

/** @returns {Promise<HTMLCanvasElement>} 1152 x 1008 */
export async function winCard(g) {
	await document.fonts?.load("40px 'VT323'").catch(() => {});
	const small = document.createElement('canvas');
	[small.width, small.height] = [W, H];
	drawArt(/** @type {CanvasRenderingContext2D} */ (small.getContext('2d')), 'ending', 4, { ...party(g), still: true });
	const c = document.createElement('canvas');
	[c.width, c.height] = [W * 6, H * 6 + 360];
	const x = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
	x.fillStyle = '#0b0a14';
	x.fillRect(0, 0, c.width, c.height);
	x.imageSmoothingEnabled = false;
	x.drawImage(small, 0, 0, W * 6, H * 6);
	x.fillStyle = '#ffd95a';
	x.fillRect(0, H * 6, c.width, 6);
	/** One line, as big as fits. */
	const say = (text, y, size, color) => {
		let s = size;
		do x.font = `${s}px 'VT323', monospace`; while (x.measureText(text).width > c.width - 96 && (s -= 2) > 18);
		x.fillStyle = color;
		x.textAlign = 'center';
		x.fillText(text, c.width / 2, y);
	};
	const mates = matesOf(g.hero.cls, 0).map((m) => m.name);
	const worst = dumbest(g);
	const top = H * 6;
	const all = heroes(g).map((h) => `a ${CLASSES[h.cls].name}`);
	say(several(g) ? names(g) : `${g.hero.name} the ${CLASSES[g.hero.cls].name}`, top + 74, 76, '#ffffff');
	say(g.flags.tamed ? 'made friends with the Black Dragon' : 'beat the Black Dragon', top + 122, 46, '#ff8ac8');
	say(several(g) ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : `with ${mates.length > 1 ? `${mates.slice(0, -1).join(', ')} and ${mates.at(-1)}` : mates[0]}`, top + 164, 36, '#c0c0c0');
	say(`${g.day} ${g.day === 1 ? 'day' : 'days'}   ·   level ${g.hero.level}   ·   ${g.deaths === 0 ? 'never died' : g.deaths === 1 ? 'died once' : `died ${g.deaths} times`}`, top + 218, 44, '#55ffff');
	if (worst) say(`Dumbest death: day ${worst.day}. ${epitaph(worst.by)}`, top + 268, 38, '#ffff55');
	say('dennismai.dev', top + 328, 34, '#9a9a9a');
	return c;
}
/** @returns {Promise<File>} */
export async function cardFile(g) {
	const c = await winCard(g);
	const blob = await new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('no picture'))), 'image/png'));
	return new File([blob], `${names(g).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'hero'}-beat-the-dragon.png`, { type: 'image/png' });
}
export function download(file) {
	const a = document.createElement('a');
	a.href = URL.createObjectURL(file);
	a.download = file.name;
	a.click();
	setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
