// The Golden Paddle of Shenron, one of the dragon's three wishes (issue #91): it waits in
// the next inn. g.flags.paddle: 'waiting', then the spot where it was left ("bree.3"), then
// 'taken'. Who took it has it in the bag; hero.paddle = in their hands, or g.flags.paddleMate =
// the companion wields it.
import { matesOf } from '../combat.js';
import { CLASSES } from '../rules.js';
import { note, scene, several } from '../game.js';

const mates = (g) => matesOf(g.hero.cls, g.hero.level);
const mine = (g) => {
	g.flags.paddle = 'taken';
	g.hero.items.paddle = 1;
};

scene('paddle.find', {
	title: 'The table tennis table',
	enter: (g) => (g.flags.paddle = `${g.at}.${g.spot}`),
	text: (g) =>
		`${g.seen['paddle.find'] > 1 ? 'It’s still there. Nobody has touched it, and a man at the bar says that’s because it hums.' : 'There’s a table tennis table in the back room. Nobody here can tell you what table tennis is, or who carried the table in, but they’ve all been eating around it since this morning, because of what’s lying on it.'}\n\nIt’s a paddle, and it’s made of gold. There’s a green dragon on the blade, and the dragon is looking at you. Along the handle, in very small letters, it says:\n\n“If thou be worthy, then my power be yours.”`,
	options: (g) => [
		// Several heroes: the screen asks which one of them.
		several(g) ? { t: 'Take it', do: mine, to: 'paddle.wield' } : { t: 'Take it', to: 'paddle.who' },
		{ t: 'Leave it where it is', to: 'spot' },
	],
});
scene('paddle.who', {
	title: 'Who takes it?',
	text: (g) => `The paddle hums a little louder. ${mates(g).length > 1 ? 'Your companions all look at it, and then they all look at you.' : `${mates(g)[0].name} looks at it, and then at you.`}`,
	options: (g) => [
		{ t: 'I do', do: mine, to: 'paddle.wield' },
		...mates(g).map((m) => ({ t: `${m.name} the ${CLASSES[m.cls].name} does`, do: () => (g.paddleFor = m.cls), to: 'paddle.mate' })),
		{ t: 'Nobody. Put it back', to: 'spot' },
	],
});
scene('paddle.wield', {
	title: 'It’s warm',
	text: 'It weighs nothing, and it fits like it’s been waiting for this one hand. Somewhere far away, something very large and very green nods.\n\nWield it from now on? You can always change your mind in the bag.',
	options: (g) => [
		{ t: 'Wield it', do: () => ((g.hero.paddle = true), note(g, `${several(g) ? `${g.hero.name} wields` : 'You wield'} the Golden Paddle of Shenron. Blows and spells are twice as strong.`, 'big')), to: 'spot' },
		{ t: 'Put it in the bag for now', to: 'spot' },
	],
});
scene('paddle.mate', {
	title: 'It’s warm',
	text: (g) => {
		const m = mates(g).find((x) => x.cls === g.paddleFor) ?? mates(g)[0];
		return `${m.name} picks it up, and gives it one careful swing, and in the kitchen all of the plates fall off the shelf.\n\n“I like it,” says ${m.name}.\n\nShould ${m.name} wield it from now on?`;
	},
	options: (g) => {
		const m = mates(g).find((x) => x.cls === g.paddleFor) ?? mates(g)[0];
		return [
			{ t: `Yes, ${m.name} wields it`, do: () => ((g.flags.paddle = 'taken'), (g.flags.paddleMate = m.cls), note(g, `${m.name} wields the Golden Paddle of Shenron. Blows and spells are twice as strong.`, 'big')), to: 'spot' },
			{ t: 'No, it goes in your bag', do: mine, to: 'spot' },
		];
	},
});
