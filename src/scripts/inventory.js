// Fills the list of components/Inventory.astro.
import { inventory, ITEMS } from '../lib/inventory.js';
import { tokens } from '../lib/knot/token.js';
import { gold, goldText, storeOpen } from '../lib/purse.js';
import { cans, setWalkOff, sodaById, walkOff } from '../lib/shop.js';
import { d20Svg } from './secrets/smart-roll.js';
import { canSvg, goodSvg } from './shop/goods-art.js';

const $ = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));

// What the visitor carries: icon, name, how many. The pictures are only fetched for
// things that are there; the list doesn't wait for them.
const svg = (/** @type {string} */ html) => document.createRange().createContextualFragment(html).firstElementChild;
/** @type {Record<string, () => Promise<Element>>} */
const PICTURES = {
	needle: async () => (await import('./secrets/scenes/needle.js')).needlePicture(),
	d20: async () => svg(d20Svg(true)),
	paddle: async () => svg((await import('./secrets/prize-art.js')).paddleSvg()),
	riches: async () => svg((await import('./secrets/prize-art.js')).goldSvg()),
	...Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((n) => [`ball${n}`, async () => svg((await import('./secrets/ball.js')).ballSvg(n))])),
	...Object.fromEntries(/** @type {const} */ (['foot', 'rocks', 'brick', 'razor', 'walk', 'gem', 'purse']).map((id) => [id, async () => svg(goodSvg(id))])),
	token: async () => {
		const { drawCoin, N } = await import('./knot/token-drop.js');
		const coin = Object.assign(document.createElement('canvas'), { width: N, height: N, className: 'coin' });
		const g = coin.getContext('2d');
		if (g) drawCoin(g, 0, 0);
		return coin;
	},
};
const carry = (/** @type {string} */ id, /** @type {string} */ name, count = 1) => {
	const li = document.createElement('li');
	const [icon, what, many] = ['icon', 'name', 'count'].map((c) => Object.assign(document.createElement('span'), { className: `things__${c}` }));
	icon.setAttribute('aria-hidden', 'true');
	what.textContent = name;
	many.textContent = `×${count}`;
	li.append(icon, what, many);
	$('things').append(li);
	const picture = sodaById[id] ? Promise.resolve(svg(canSvg(sodaById[id].colors))) : PICTURES[id]?.();
	picture?.then((el) => icon.append(el), console.error);
	return what;
};
$('shoppe').hidden = !storeOpen();
if (storeOpen()) carry('purse', 'Gold', gold()).nextElementSibling.textContent = goldText(gold());
for (const id of inventory()) {
	const what = carry(id, ITEMS[id]);
	if (id !== 'walk') continue;
	// It plays when it wants to (scripts/secrets/walk-person.js), unless it is off.
	const b = Object.assign(document.createElement('button'), { type: 'button' });
	const label = () => (b.textContent = walkOff() ? 'Switch it on' : 'Switch it off');
	b.addEventListener('click', () => (setWalkOff(!walkOff()), label()));
	label();
	what.append(' ', b);
}
for (const [id, n] of Object.entries(cans())) carry(id, `${sodaById[id].name} (soda)`, n);
// The golden tokens for the labyrinth have their own store.
if (tokens()) carry('token', 'Golden token', tokens());
$('no-things').hidden = $('things').childElementCount > 0;
