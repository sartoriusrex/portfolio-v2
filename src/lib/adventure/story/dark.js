// The two dark places in the mines (issue #124). Neither is needed to win, and
// rumors point to both. On the map they stay black until flags in LOCAL's "dark"
// say that somebody has been inside with light.
//
//   Black Dwarves:  the tunnel of the night shift. Grues, and a suit of armor.
//   Golden Dwarves: a bunker with Elon Mosk in it. Two forks with clues that only
//                   somebody with light can see, and then every light goes out.
//
// Light is a torch (used up) or the leg lamp from Ye Olde Shoppe (g.lamp). Then the
// rocket: the Citadel can repair it, and flying it gives a badge (wins.js).
import { give, gold, has, hurt, mate, note, pass, pick, purse, scene, several, take, VISITS } from '../game.js';
import { ARMOR } from '../rules.js';

const visit = (at, spot, v) => VISITS.push({ at, spot, ...v });
const back = [{ t: 'Go on', to: 'town' }];
const name = (g) => mate(g).name;

/** What there is to see with: 'lamp', 'torch' or ''. */
const light = (g) => (g.lamp ? 'lamp' : has(g, 'torch') ? 'torch' : '');
const lit = { t: (g) => (light(g) === 'lamp' ? 'Switch on the leg lamp, and go in' : 'Light a torch, and go in'), when: light, note: (g) => (light(g) === 'torch' ? 'it’ll be used up' : '') };
const spend = (g) => light(g) === 'torch' && (take(g, 'torch'), note(g, 'One torch less.', 'dim'));

// ================================================================ the night shift

const worn = (g) => g.flags.nightshift;
visit('black-mines', 8, { when: (g) => !worn(g), look: (g) => `Every other tunnel in here has lamps. This one has hooks for lamps. “The night shift used to work down there,” says a dwarf, who’s stopped walking about ten meters behind you. “One day they came up without their armor, and they never said why.” It’s pitch black in there. Something sniffs.${light(g) ? '' : '\n\nYou don’t have any light with you. Some stores have torches.'}` });
visit('black-mines', 8, { when: worn, look: 'The tunnel of the night shift. The dwarves have put the lamps back up. There are a lot of scratches on the walls down there, and they all stop at the height of a dwarf.' });
visit('black-mines', 8, { ...lit, when: (g) => !worn(g) && light(g), do: spend, to: 'gloom.lit' });
visit('black-mines', 8, { when: (g) => !worn(g), t: 'Go in without any light', note: 'you won’t see what’s in there, but it’ll see you', to: 'gloom.dark' });
scene('gloom.lit', { title: 'The tunnel of the night shift', enter: (g) => (g.flags.gloomLit = true), text: (g) => `You hold up the light, and at the end of the tunnel four yellow eyes close, all at once, and somebody says “ow”.

“Grues,” whispers ${name(g)}. “They live in the dark, and they eat whoever walks around in it. They can’t stand light.”

They’re about as big as a cow, and mostly mouth. Behind them something is glittering.`, options: [{ t: 'Go at them while they’re rubbing their eyes', note: 'you go first', fight: 'grues', edge: { first: true }, to: 'gloom.found' }, { t: 'Back out again, slowly', to: 'town' }] });
scene('gloom.dark', { title: 'The tunnel of the night shift', text: (g) => `You walk in with your hands out in front of you. After ten steps you can’t see your hands. After twenty steps you’re holding something warm, and you say “${name(g)}?”, and ${name(g)} answers from behind you.

You let go of it.`, options: [{ t: 'Fight whatever it is', note: 'you can’t see, so you’ll miss more', fight: 'grues', edge: { dark: true }, to: 'gloom.feel' }, { t: 'Turn around, and run toward the light', to: 'gloom.out' }] });
scene('gloom.out', { title: 'The tunnel of the night shift', enter: (g) => hurt(g, 8), text: 'You run, and something keeps up with you for a while, and just before the first lamp it takes a bite, more as a souvenir than out of hunger.\n\n“You need a torch,” says the dwarf, who hasn’t moved.', options: back });
scene('gloom.feel', { title: 'The tunnel of the night shift', text: 'Whatever they were, they’re not anymore. It’s very quiet now, and you still can’t see a thing.\n\nThere has to be a reason why they stayed down here. You get on your hands and knees.', options: [{ t: 'Feel your way along the floor', roll: ['intelligence', 17], to: 'gloom.found', no: 'gloom.nothing' }, { t: 'Go back up', to: 'town' }] });
scene('gloom.nothing', { title: 'The tunnel of the night shift', enter: (g) => pass(g, 3), text: 'After three hours you’ve found a bucket, a boot, and a wall, and you’ve found the wall four times.\n\nIf there’s anything else down here, you’re not going to find it without a light.', options: back });
const swap = (g) => ARMOR[g.hero.armor.id];
scene('gloom.found', {
	title: 'What the night shift left behind',
	enter: (g) => (g.flags.nightshift = true),
	text: 'It’s hanging on a hook, all by itself: a suit of armor made of plates as black as a stove, with little numbers on them, so that a tired dwarf can put it on in the dark. There’s a name tag on the chest. THE NIGHT SHIFT, it says, and under that, smaller: PLEASE RETURN AFTER USE.\n\nThe dwarves don’t want it back. “Keep it,” they say, all of them, very quickly.',
	options: (g) => [
		{ t: 'Put it on, and leave your old armor', note: `armor class ${ARMOR.nightshift.ac}, ${Math.round(ARMOR.nightshift.takes * 100)}% of the damage gets through. You have: ${swap(g).name}, ${swap(g).ac}, ${Math.round(swap(g).takes * 100)}%`, do: (h) => give(h, 'nightshift'), to: 'town' },
		{ t: 'Keep your own, and sell this one to a museum', note: '400 gold', do: (h) => gold(h, 400), to: 'town' },
	],
});

// ================================================================ the bunker

const WAYS = ['left', 'middle', 'right'];
/** The way to the bunker: three tunnels, the same for the whole game. */
export const route = (g) => {
	g.market ??= g.seed;
	return [5, 11, 17].map((k) => WAYS[(Math.imul(g.market ^ (k * 7919), 2654435761) >>> 9) % 3]);
};
const open = (g) => !g.bosses.mosk;
visit('golden-mines', 7, { when: (g) => open(g) && !g.flags.bunker, look: (g) => `It isn’t a tunnel that the dwarves have dug. They’ve put a sign in front of it. The sign says NO.\n\n“It’s got a lot of side tunnels, and no lamps,” says the guard. “Every light goes out down there. And at night you can hear somebody giving a speech. Then he claps.” There’s a smell of burned rubber coming out of it.${light(g) ? '' : '\n\nYou don’t have any light with you. The inn sells torches.'}` });
visit('golden-mines', 7, { when: (g) => open(g) && g.flags.bunker, look: 'You’ve scratched arrows into the walls on your way out. Even in the dark you can feel them.', t: 'Follow your arrows to the hatch', to: 'mosk.door' });
visit('golden-mines', 7, { when: (g) => !open(g), look: 'The dwarves have hung lamps in there, and renamed it. It’s a wine cellar now. Somebody’s still sweeping up small pieces of his statue.' });
visit('golden-mines', 7, { ...lit, when: (g) => open(g) && !g.flags.bunker && light(g), do: (g) => ((g.flags.deep = { lit: light(g) }), spend(g)), to: 'deep.1' });
visit('golden-mines', 7, { when: (g) => open(g) && !g.flags.bunker, t: 'Go in without any light', note: 'you won’t see where you’re going', do: (g) => (g.flags.deep = {}), to: 'deep.1' });

const forks = (n, next, clues) => ({
	title: 'Under the Golden Mines',
	options: (g) => [...WAYS.map((w) => ({ t: w === 'middle' ? 'Straight ahead' : `Go ${w}`, do: () => pass(g, 1), to: route(g)[n] === w ? next : 'deep.lost' })), { t: 'Turn back, while you still know where that is', to: 'town' }],
	text: (g) => (g.flags.deep?.lit ? clues[route(g)[n]] : 'You can’t see anything. You find out that there are three tunnels here by walking into the walls between them.') + (n === 0 ? '\n\nSomewhere far away somebody says something, and then laughs at it.' : ''),
});
scene('deep.1', forks(0, 'deep.2', {
	left: 'Three tunnels. It looks like nobody has ever been here, but in the left one the dust on the floor has been swept away, in one wide stripe, as if somebody’s coat was too long.',
	middle: 'Three tunnels. There are cobwebs in all of them, but the ones in the middle are torn, up to about the height of a large man.',
	right: 'Three tunnels. On the floor of the right one there’s an empty can. You hold the light closer. It’s an energy drink, and it isn’t from this century.',
}));
scene('deep.2', forks(1, 'deep.3', {
	left: 'Three tunnels again. A cable is stapled to the ceiling, badly. It hangs down in big loops, and it goes into the left one.',
	middle: 'Three tunnels again. Somebody has painted an arrow on the wall next to the right one, and a sign next to the left one that says THIS WAY TO THE BUNKER. Nobody who has a bunker would do that. Nothing at all is written next to the middle one.',
	right: 'Three tunnels again. Out of two of them comes cold air. Out of the right one comes warm air, and it smells like burned rubber and hair tonic.',
}));
scene('deep.3', {
	title: 'Under the Golden Mines',
	enter: (g) => {
		const d = (g.flags.deep ??= {});
		if (d.lit) note(g, d.lit === 'lamp' ? 'The leg lamp flickers, and hums, and goes out. The battery is empty.' : 'The torch goes out. There’s no wind. It just goes out.', 'bad');
		d.dark = true;
	},
	text: (g) => `${g.flags.deep?.lit ? 'And now it’s dark, the kind of dark where it doesn’t matter if your eyes are open.' : 'It’s still dark. It’s been dark the whole time.'} Three tunnels, you think. Out of one of them comes a voice, and it’s talking about itself, but down here every sound comes from everywhere.`,
	options: (g) => [
		{ t: 'Hold your breath, and listen', when: () => !g.flags.deep?.heard, roll: ['intelligence', 16], do: () => (g.flags.deep.heard = 'yes'), to: 'deep.heard', no: 'deep.echo' },
		...WAYS.map((w) => ({ t: w === 'middle' ? 'Straight ahead' : `Go ${w}`, do: () => pass(g, 1), to: route(g)[2] === w ? 'deep.wall' : 'deep.lost' })),
		{ t: 'Feel your way back out', to: 'town' },
	],
});
scene('deep.heard', { title: 'Under the Golden Mines', text: (g) => `“...and they all CLAPPED,” says the voice, and you turn your head very slowly until it’s the same in both ears.\n\nIt’s ${route(g)[2] === 'middle' ? 'straight ahead' : `on the ${route(g)[2]}`}. You’re sure.`, options: [{ t: 'Good', to: 'deep.3' }] });
scene('deep.echo', { title: 'Under the Golden Mines', enter: (g) => (g.flags.deep.heard = 'no'), text: '“...clapped,” says the voice, from the left. “Clapped,” it says from the right. “Clapped,” it says from behind you, and that can’t be right at all, because that’s where you’ve come from.\n\nYou’ll have to guess.', options: [{ t: 'Well', to: 'deep.3' }] });
scene('deep.wall', { title: 'Under the Golden Mines', text: 'The tunnel stops, and the voice is right underneath you. There must be a door in here somewhere, or a hatch. All you can feel is rock.', options: [{ t: 'Go over the floor with your fingertips', roll: ['dexterity', 14], to: 'mosk.door', no: 'deep.lost' }, { t: 'Feel your way back out', to: 'town' }] });
scene('deep.lost', { title: 'Under the Golden Mines', enter: (g) => (hurt(g, 8), pass(g, 5), delete g.flags.deep), text: (g) => `You walk for a long time. The tunnel goes down, and then up, and then around, and you hit your head on every single thing that hangs from the ceiling.

Then there’s light, and it’s the gate, and the guard is looking at you. “That’s where you went in,” he says.

${name(g)} doesn’t say anything, but does it very loudly.`, options: back });
scene('mosk.door', {
	title: 'A hatch in the floor',
	enter: (g) => {
		delete g.flags.deep;
		if (!g.flags.bunker) note(g, 'You scratch an arrow into the wall, so that you can find this place again.', 'good');
		g.flags.bunker = true;
	},
	text: 'There’s an iron ring in the floor. You lift it, just a little, and red light comes out, and the voice.\n\n“...because I have a black belt in MMA,” it says. “And I know rocket science. People don’t know that about me. I tell them, but they don’t know it.” Then somebody claps, and it’s only one person, and it’s the same person.\n\nHe hasn’t heard you. He’s talking.',
	options: [{ t: 'Climb down the ladder', to: 'mosk.meet' }, { t: 'Close it again, very quietly', to: 'town' }],
});
scene('mosk.meet', {
	title: 'The bunker',
	text: (g) => `It’s a room full of concrete. There’s one bed, there are nineteen screens on the wall, and he’s on all of them.

In front of them stands a fat, bald man in a black uniform. He’s designed it himself, and the last four buttons have given up. This is Nazi Elon Mosk. He used to be the richest man in the country, and people liked his carts. Then he told everybody that people like him should be in charge, and what should happen to everybody else, and after that nobody came to his parties anymore. So he moved down here, and he’s waiting for the country to apologize.

“You’re here to worship me,” he says. “I should warn you first. I have a black belt in MMA.”

“There aren’t any belts in MMA,” says ${name(g)}.

“I BOUGHT one,” says Nazi Elon Mosk. Behind him, through a window, you can see a rocket. It’s leaning against the wall, and it’s smoking a little.`,
	options: [{ t: 'Fight him', fight: 'mosk', to: 'mosk.won' }, { t: 'Ask him about the rocket', to: 'mosk.rocket' }, { t: 'Back up the ladder while he’s looking at himself', to: 'town' }],
});
scene('mosk.rocket', { title: 'The bunker', text: '“That’s rocket science,” he says. “You wouldn’t understand it.”\n\nYou ask him why it’s smoking.\n\nHe looks at the rocket. He looks at you. “It’s SUPPOSED to do that,” he says, and for the next forty minutes he explains gravity, which he thinks he’s invented. The people who built the rocket have all quit, it turns out, on the same day.', options: [{ t: 'Fight him. It’s the only way to make it stop', fight: 'mosk', to: 'mosk.won' }, { t: 'Say that you’ve left something on the stove', to: 'town' }] });
scene('mosk.won', {
	title: 'The bunker',
	enter: (g) => {
		gold(g, 100000);
		give(g, 'rocketkey');
		g.flags.rocket = 'broken';
	},
	text: (g) => `He isn’t dead. He’s lying on his back like a beetle, and he’s telling the ceiling that he let you win. His belt has come off. It’s got a price tag on it.

The Golden Dwarves come down with lamps. They look at the nineteen screens, and then at him, and then they give him a broom. He’ll be sweeping the smelter for the next forty years, and the foreman says that he’s already had ideas about how to make it worse.

In his safe are a hundred thousand gold pieces, and he’s on every one of them. ${several(g) ? 'You all' : 'You'} agree to spend them quickly. Next to them is a set of keys, on a little rubber rocket. The real one doesn’t fly, but there are engineers in the Citadel who’d love to have a look at it.`,
	options: back,
});

// ================================================================ the rocket

const COST = 3300000;
const wreck = (g) => g.flags.rocket === 'broken';
visit('citadel', 1, { when: wreck, look: 'The engineers have already heard about the rocket. They’ve had it brought up here with four airships, and they’re walking around it with their hands behind their backs. “Who built this?” asks one of them. “It’s mostly glue.” They can fix it, they say, and then they write down a number, and turn the paper around, and one of them has to look away.', t: 'Have the rocket repaired', cost: COST, do: (g) => (g.flags.rocket = 'ready'), to: 'rocket.ready' });
visit('citadel', 1, { when: (g) => g.flags.rocket === 'ready', look: 'The rocket is standing in the courtyard, straight up, and nothing’s coming out of it that shouldn’t.', t: 'Get in, and press the big button', do: (g) => ((g.flags.rocket = 'flown'), note(g, 'A badge for the certificate on this site: Rocket Scientist.', 'big')), to: 'rocket.fly' });
visit('citadel', 1, { when: (g) => g.flags.rocket === 'flown', look: 'The rocket is standing in the courtyard, a little blacker than before. The tank’s empty. “It flies wherever it wants to,” says an engineer. “We’re working on that.”' });
visit('citadel', 2, { when: wreck, look: 'There’s a new counter next to the machine: MOSKCOIN, says the sign, THE MONEY OF THE FUTURE. Mosk invented it, and it’s worth whatever people think it’s worth. The numbers on the wall go up, and everybody cheers. The numbers go down, and somebody cries into a hat.' });
visit('citadel', 2, { when: wreck, t: 'Put all of your gold into Moskcoin, and wait a day', note: 'you roll a d20. From 10 up it doubles, below that half of it is gone', off: (g) => (purse(g) < 1000 ? 'at least 1000 gold' : purse(g) >= COST ? 'you have enough for the rocket. Walk away' : ''), do: coin, to: 'coin' });
/** The only way to 3,300,000: five good days more than bad ones, starting with Mosk's own gold. */
function coin(g) {
	const all = purse(g);
	const d = 1 + pick(g, [...Array(20).keys()]);
	pass(g, 24);
	note(g, `The die shows ${d}.`);
	g.coin = d >= 10;
	gold(g, g.coin ? all : -Math.floor(all / 2));
}
scene('coin', { title: 'Moskcoin', text: (g) => (g.coin ? pick(g, ['The number goes up. Nobody knows why. A man in a hoodie hugs you, and tells you never to sell.', 'It’s doubled overnight, because somebody has drawn a dog on it.', 'It goes up and up. “I’m a genius,” says everybody at the counter, at the same time.']) : pick(g, ['The number goes down. Nobody knows why. “This is good for Moskcoin,” says a man in a hoodie, and his voice breaks.', 'Half of it is gone, because somebody has said something at a dinner party.', 'Overnight somebody has sold a lot of it. It was the inventor. He’s allowed to send one letter a week, when he’s done sweeping.'])), options: [{ t: 'Back to the counter', to: 'spot' }, { t: 'Leave', to: 'town' }] });
scene('rocket.ready', { title: 'Hall of Engineers', text: 'It takes them one night. They take out the glue, and a statue of him, and a second statue of him, and after that it’s forty percent lighter and there’s room for people.\n\n“She’ll fly,” says the oldest engineer, and wipes her hands. “We just can’t tell you where.”', options: [{ t: 'Go and look at it', to: 'spot' }] });
// Later: a 50% chance to come down in a new part of the world.
scene('rocket.fly', { title: 'Up', text: (g) => `Somebody counts backwards, and then somebody sits down on your chest, and then the sky turns from blue to black, and it’s completely quiet.

You can see all of it from up here: the coast, the plains, the Horns, and a thin line of smoke. It’s so small. ${name(g)} closes one eye and holds up a thumb, and the whole country is behind it.

There’s something else out there, too, on the other side of all that water, and you’ve never seen it on any map. Then the tank is empty, and the rocket turns around by itself, because it only knows one address.

You land exactly where you started. The engineers are standing on the tables. The oldest one pins something to your chest: ROCKET SCIENTIST. “It’s real,” she says. “You didn’t buy it.”`, options: [{ t: 'Walk down the ladder in slow motion, in an orange suit, to a power ballad', to: 'town' }] });
