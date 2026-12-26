// Stopping at the stone of a hero from another game (issue #77). See ../graves.js.
import { die } from '../combat.js';
import { gold, mate, note, party, pass, scene, several } from '../game.js';
import { epitaph } from '../graves.js';
import { CLASSES } from '../rules.js';

scene('grave', {
	title: 'A small stone',
	enter: (g) => void (g.grave && (g.flags.graves = [...new Set([...(g.flags.graves ?? []), g.grave.id])])),
	text: (g) => {
		// (The admin page looks at this scene without a stone.)
		const s = g.grave ?? { name: 'Somebody', cls: 'thief', day: 12, by: 'rabbit', at: null };
		const same = party(g).some((h) => s.name.trim().toLowerCase() === h.name.trim().toLowerCase());
		return `There’s a small stone ${s.at ? 'at the edge of town' : 'by the side of the road'}, a little crooked, and somebody has scratched into it with what must have been a spoon:\n\n${s.name.toUpperCase()}${s.cls === 'party' ? '' : ` THE ${(CLASSES[s.cls]?.name ?? 'Hero').toUpperCase()}`}. DAY ${s.day}.\n${epitaph(s.by)}\n\n${same ? `“That’s ${several(g) ? 'one of our names' : 'your name'},” says ${mate(g).name}. You both look at the stone for quite a while, and then you both decide that it’s a very common name.` : `“Did you know them?” asks ${mate(g).name}.\n\nYou didn’t, and still, you’ve got this odd feeling that some of it was your fault.`}`;
	},
	options: [
		{ t: 'Put a flower on it', to: 'grave.flower' },
		{ t: 'Check the grass for loose change', to: 'grave.coins' },
		{ t: 'Go on', to: 'road.on' },
	],
});
const on = [{ t: 'Go on', to: 'road.on' }];
scene('grave.flower', { title: 'A small stone', text: 'You find a flower, and it’s not a great flower, but it’s the only one around. You straighten the stone a little, too.\n\nIt’s what you’d want somebody to do for you. And the way things are going, somebody might have to.', options: on });
scene('grave.coins', {
	title: 'A small stone',
	enter: (g) => {
		pass(g, 1);
		g.flags.change = die(g, 2) === 1;
		if (g.flags.change) gold(g, 5);
		else note(g, 'You find a button.', 'dim');
	},
	text: (g) => (g.flags.change ? 'Five gold, right there between the roots. “It’s what they would’ve wanted,” you say.\n\nNobody says anything to that, and the wind picks up a little.' : 'You crawl around on your hands and knees for an hour, next to a grave, in broad view of everybody who walks by, and all you find is a button.\n\nIt’s a nice button. It isn’t worth what it just cost you.'),
	options: on,
});
