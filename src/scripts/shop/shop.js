// Ye Olde Shoppe's page: the bear, the shelves and the buttons (pages/ye-olde-shoppe.astro).
import { CHEAT_INFO } from '../../lib/cheat-info.js';
import { carries } from '../../lib/inventory.js';
import { gold, goldText, spend, storeOpen } from '../../lib/purse.js';
import { SECRET_INFO } from '../../lib/secret-info.js';
import { BUFFS, buyGood, buySoda, buySpecial, cans, changed, COLA, feasts, GOODS, hasSpecial, policyToday, priceOf, rates, sale, shelf, SNACKS, specials, tell, today, told, tokensLeft } from '../../lib/shop.js';
import { newOne } from '../roll/prize.js';
import { codeButtons } from '../secrets/copy-code.js';
import { loop, motionOff, toast, tone } from '../secrets/fx.js';
import { storePainter } from './bear.js';
import { canSvg, goodSvg } from './goods-art.js';

const $ = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));
const el = (tag, text = '', className = '') => Object.assign(document.createElement(tag), { textContent: text, className });
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// ---------- the bear ----------

const canvas = /** @type {HTMLCanvasElement} */ ($('store'));
const g = /** @type {CanvasRenderingContext2D} */ (canvas.getContext('2d'));
const paint = storePainter();
paint(g, 0, true);
let shown = true;
new IntersectionObserver(([e]) => (shown = e.isIntersecting)).observe(canvas);
let clock = 0, last = -1;
if (!motionOff())
	loop((dt) => {
		if (!shown) return;
		clock += dt;
		// 8 pictures a second are plenty for a bear.
		const f = Math.floor(clock * 8);
		if (f !== last) paint(g, (last = f) / 8);
	});

let inView = true;
new IntersectionObserver(([e]) => (inView = e.isIntersecting), { threshold: 0.6 }).observe($('says'));
/** Further down the page nobody sees his box: then it pops up on screen. */
function say(/** @type {string} */ text) {
	$('says').textContent = text;
	if (!inView) toast(`🐻 ${text}`, 5000, '#ffc928');
}
const HELLO = [
	'Hey, welcome in. Take your time. I’ve got nowhere to be until about March.',
	'Oh, hey. A customer. Don’t mind the beer, it’s mostly water.',
	'Welcome to Ye Olde Shoppe. The extra letters are free.',
	'Come on in. Look with your eyes, buy with your gold.',
];
const POOR = [
	'That’s more gold than you’ve got, friend. Games pay. Losing pays too, just less.',
	'I’d love to, but the rent on this shoppe is very olde and very real.',
	'You’re a little short. On gold, I mean.',
];
const SODA = [
	'Good choice. Four cans, still cold, mostly.',
	'Oh, that one. That one’s a whole thing.',
	'I had one of those once and saw my grandmother. In a good way.',
	'Four for you. I counted twice.',
];
const LINES = {
	token: 'One golden token. The labyrinth says hi. Well, it hums.',
	foot: 'It does nothing. It didn’t do much for the rabbit either.',
	rocks: 'Oh man, you get it. You GET it. Look at them!',
	brick: 'Careful where you drop that. The floor’s not insured.',
	razor: 'Hang up on somebody with it. You’ll see. Nothing’s ever felt that good.',
	walk: 'It turns itself on whenever it wants to. I’d call it broken, but I can’t prove it.',
	gem: 'You... okay. Wow. Okay. It really does nothing, I want that on the record.',
};
/** What he says when somebody buys a holiday thing. @type {Record<string, (got?: string) => string>} */
const HOLIDAY = {
	cervelat: () => 'Hold it over a fire. No fire in here, please. Everything in here is wood, and so am I, partly.',
	flag: () => 'I tried to fold it into a rectangle once. It folded itself back.',
	zurich: () => 'You... actually bought it. Okay. If you hear a helicopter, that’s for you. Please don’t wave, they find you.',
	policy: (got) => `${got}. Sign here, here and here, and initial the place where it says that you haven’t read it.`,
	bunny: () => 'I don’t know who did that to the ears. *burp* Pardon me.',
	peanuts: () => 'He asked if you’ve been good this year. I said I’m only the cashier.',
	lamp: () => 'It’s a major award. For whom, I couldn’t tell you.',
	glasses: () => 'You look great. That’s half a year over each eye.',
	broom: () => 'Good for you. I’d come along, but somebody has to watch the beer.',
	coupon: () => 'It expired when the store did. Historic, really.',
	poppy: () => 'Thank you. I wear mine on the inside of the shirt, close to the fluff.',
	'red-drink': () => 'Happy Juneteenth. That one’s good, it isn’t mine.',
	sparkler: () => 'Light it in your inventory, not in my store. Did I mention the wood?',
	dayoff: () => 'I took one of those in 2009. I’m still on it.',
	candy: () => 'Three of them. Which makes one. That’s what’s fun about it, I guess.',
	card: () => 'There’s a pen on the counter. Take as long as you like.',
	leftovers: () => 'Mom’s recipe. I don’t have a mom, so it’s somebody’s mom’s.',
	box: (got) => `Ooh, what is it? ... It’s ${got}. At the normal price, more or less. Happy Black Friday!`,
};
const SURE = 'That’s the house brand. I make it in the back. I’m legally a bear, so I have to warn you: don’t. Press it again if you mean it.';

// ---------- the shelves ----------

let warned = false;
/** Draws what can have changed: the purse, and what the buttons say. */
let refresh = () => {};

/** @param {string} list @param {{ art: string, name: string, price: number, lines: [string, string][], label: () => [string, boolean], buy: () => void }} o */
function put(list, o) {
	const li = document.createElement('li');
	li.innerHTML = o.art;
	const text = document.createElement('div');
	text.append(el('h3', o.name), ...o.lines.map(([t, c]) => el('p', t, c)));
	const b = /** @type {HTMLButtonElement} */ (el('button'));
	b.type = 'button';
	b.addEventListener('click', () => {
		if (b.getAttribute('aria-disabled') === 'true') return;
		o.buy();
		refresh();
	});
	li.append(text, b);
	$(list).append(li);
	const before = refresh;
	refresh = () => {
		before();
		const [label, off] = o.label();
		// On a holiday the old price is crossed out in front of the new one.
		const was = !off && o.price && priceOf(o) < o.price ? goldText(o.price) : '';
		b.replaceChildren(...(was ? [el('s', was), ' '] : []), label);
		b.setAttribute('aria-disabled', String(off));
		b.setAttribute('aria-label', `${o.name}: ${label}${was ? `, was ${was}` : ''}`);
	};
}
const paid = (line) => {
	say(line);
	[880, 1175, 1568].forEach((freq, i) => tone({ freq, at: i * 0.07, dur: 0.12, type: 'square', vol: 0.05 }));
};
const poor = () => {
	say(pick(POOR));
	tone({ freq: 180, to: 120, dur: 0.2, vol: 0.06 });
};

/** What the bear has told this visitor so far, so that nobody has to write it down. */
function showTold() {
	const ids = told();
	$('told').hidden = !ids.length;
	const ul = document.createElement('ul');
	for (const id of ids) {
		const li = document.createElement('li');
		if (CHEAT_INFO[id]) {
			const code = document.createElement('code');
			code.append(...codeButtons(CHEAT_INFO[id][0]));
			li.append(code, ` (${CHEAT_INFO[id][1]})`);
		} else li.textContent = SECRET_INFO[id] ?? id;
		ul.append(li);
	}
	$('told').replaceChildren(el('h2', 'What the bear told you'), ul);
}

if (!storeOpen()) {
	$('closed').hidden = false;
	say('Sorry, friend, I can’t let you touch anything without gold. Bear rules.');
} else {
	$('closed').hidden = true;
	$('open').hidden = false;
	$('purse-icon').innerHTML = goodSvg('purse');
	const day = today();
	const party = sale();
	const days = () => feasts().map((h) => h.id + h.year).join();
	const now = days();
	const near = [...new Set(feasts().map((h) => h.name))];
	say(party ? `Hey, it’s ${party}! Everything’s 15% off. My boss said 10, but I am my boss.` : near.length ? `It’s almost ${near[0]}, or it’s right now, I’ve lost my calendar. I put something special on the shelf.` : pick(HELLO));
	if (party) {
		$('sale').textContent = `15% off everything for ${party}`;
		$('sale').hidden = false;
	}
	showTold();
	refresh = () => ($('gold').textContent = goldText(gold()));

	// Around a holiday: its own shelf, in dollars and francs, with the exchange rate and the bear's fee.
	const shelfNow = specials();
	if (shelfNow.length) {
		$('holidays').hidden = false;
		$('holiday-name').textContent = `For ${near.join(', ').replace(/, ([^,]*)$/, ' and $1')}`;
		const money = [...new Set(shelfNow.map((x) => x.money))];
		$('rate').textContent = `Only until the holiday is over. Today ${money.map((m) => `${m === '$' ? '1 dollar' : '1 Swiss franc'} costs ${rates()[m].toFixed(2)} gold`).join(', and ')}, plus a handling fee, because somebody has to handle it.${party ? ' The 15% off doesn’t count for these.' : ''}`;
	}
	for (const x of shelfNow) {
		const c = changed(x);
		const snack = SNACKS.find((s) => s.id === x.id);
		const policy = x.id === 'policy' ? policyToday() : null;
		const does = snack ? (snack.meal ? `In the adventure: ${snack.meal === 1 ? 'all' : 'half'} of your health back.` : snack.buff === 'Fun Size' ? 'Fun Size: you’re 3% faster, for a minute.' : `${snack.buff}: ${BUFFS[snack.buff]}.`) : '';
		put('specials', {
			art: goodSvg(/** @type {any} */ (snack?.art ?? x.id)),
			name: policy?.name ?? x.name,
			price: 0,
			lines: [[policy ? `${policy.text} It works in the adventure, once.` : x.text, ''], ...(does ? /** @type {[string, string][]} */ ([[does, 'buff']]) : []), [`${x.money} ${x.cost}.00 = ${c.gold} gold + ${c.fee} handling fee`, 'rate']],
			label: () => {
				if (x.id === 'policy' ? policyToday()?.id !== policy?.id || !policy : hasSpecial(x)) return [x.id === 'policy' ? 'You’re covered' : 'Yours already', true];
				const have = x.n ? cans()[x.id] : 0;
				return [`${goldText(c.all)} gold${x.n && x.n > 1 ? ` for ${x.n}` : ''}${have ? ` (you have ${have})` : ''}`, false];
			},
			buy: () => {
				const { wrong, got } = buySpecial(x.id);
				if (wrong === 'poor') return poor();
				// The holiday ended while the page was open.
				if (wrong) return location.reload();
				paid(HOLIDAY[x.id](got));
			},
		});
	}

	for (const s of [...shelf(day), COLA])
		put('sodas', {
			art: canSvg(s.colors),
			name: s.name,
			price: s.price,
			lines: [[`From ${s.from}. ${s.flavor[0].toUpperCase()}${s.flavor.slice(1)}.`, ''], [BUFFS[s.buff] ? `${s.buff}: ${BUFFS[s.buff]}` : `${s.buff}.`, 'buff']],
			label: () => [`${priceOf(s)} gold for 4${cans()[s.id] ? ` (you have ${cans()[s.id]})` : ''}`, false],
			buy: () => {
				if (s === COLA && !warned && gold() >= priceOf(s)) {
					warned = true;
					return say(SURE);
				}
				if (!buySoda(s.id)) return poor();
				paid(s === COLA ? 'I warned you. I want everybody to remember that I warned you.' : pick(SODA));
			},
		});

	for (const x of GOODS) {
		const kind = /** @type {const} */ ({ hint: 'secret', code: 'cheat' })[x.id];
		const out = () => (kind ? !newOne(kind, told()) : x.id === 'token' ? !tokensLeft() : carries(x.id));
		put('goods', {
			art: goodSvg(/** @type {any} */ (x.id)),
			name: x.name,
			price: x.price,
			lines: [[x.text, ''], ...(x.id === 'token' ? /** @type {[string, string][]} */ ([['Five a day, then I’m out.', '']]) : [])],
			label: () => {
				if (out()) return [x.once ? 'Yours already' : kind ? 'You know them all' : 'Sold out until tomorrow', true];
				return [`${goldText(priceOf(x))} gold${x.id === 'token' ? ` (${tokensLeft()} left today)` : ''}`, false];
			},
			buy: () => {
				if (!kind) {
					const wrong = buyGood(x.id);
					if (wrong === 'poor') return poor();
					if (!wrong) paid(LINES[x.id]);
					return;
				}
				const id = newOne(kind, told());
				if (!id) return;
				if (!spend(priceOf(x))) return poor();
				tell(id);
				paid('Come closer. Closer. Okay, not that close. I wrote it down for you, right down here.');
				showTold();
			},
		});
	}
	refresh();
	// Another tab, or a new day.
	addEventListener('storage', () => (refresh(), showTold()));
	document.addEventListener('visibilitychange', () => {
		if (document.hidden) return;
		if (today() !== day || sale() !== party || days() !== now) location.reload();
		else refresh();
	});
}
