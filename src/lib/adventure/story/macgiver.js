// MacGiver (issue #117): a mercenary with a mullet, for hire in the Citadel, once
// per game. g.giver: missing (not hired yet), 'hired' or 'gone'.
//
// He fights along in every ordinary fight that companions join, and right before a
// hero or he would die he gets everybody out (escape() in combat.js): that counts as
// running away. While he's there, rolls outside of fights get +1, because he's lucky.
// He never stays for a boss: begun() in game.js lets him run before the fight is
// tuned, so the boss isn't stronger because of him. Ordinary fights don't count him either.
import { gold, HIRED, mate, note, price, scene, VISITS } from '../game.js';

const visit = (at, spot, v) => VISITS.push({ at, spot, ...v });
const back = (t) => [{ t, to: 'spot' }];

visit('citadel', 6, { when: (g) => !g.giver, look: 'At the bar sits somebody with a magnificent mullet, short in the front and all the way down to the shoulder blades in the back. He’s repairing the coffee machine. Nobody has asked him to. He’s using a fork, a shoelace, and his chewing gum.', t: 'Talk to the man with the mullet', to: 'giver.talk' });
scene('giver.talk', {
	title: 'MacGiver',
	art: 'giver',
	text: (g) => `“MacGiver,” he says, and gives you a hand with a spring in it. He takes the spring back. “I get people out of trouble. Ambushes, caves, burning things, weddings. Tell me what you’ve got in your pockets, and I’ll tell you how we’ll survive it.”

“Does it always work?” asks ${mate(g).name}.

“Always,” he says. “I’ve never lost anybody.” Then he looks at the coffee machine for a while. “I’m not so good with the really big ones,” he says, a little more quietly. “The ones with a name. I get this thing in my back.”

The bartender looks up, looks at you, and very slowly shakes her head.`,
	options: [
		{ t: 'Hire him', note: 'he comes along, and gets you out before anybody dies', cost: (g) => price(g, 1200), do: (g) => ((g.giver = 'hired'), note(g, 'MacGiver is with you now. Rolls outside of fights: +1, because he’s lucky.', 'big')), to: 'giver.hired' },
		{ t: 'Ask the bartender about him', to: 'giver.bar' },
		{ t: 'Say that you’ll think about it', to: 'spot' },
	],
});
scene('giver.bar', { title: 'Cloud Nine', text: '“He’s the best there is,” she says. “He got eleven people out of a volcano with a tablecloth. It was my tablecloth.”\n\nShe polishes a glass. “But the last three who hired him went up against something big, and all three told me the same thing. One moment he’s standing next to you, and the next moment there’s just a door swinging.” She puts the glass down. “He always sends a card.”', options: [{ t: 'Go back to him', to: 'giver.talk' }, { t: 'Leave it', to: 'spot' }] });
scene('giver.hired', { title: 'MacGiver', art: 'giver', text: 'He empties his pockets onto the bar to see what he’s got: a paper clip, half a candle, a roll of silver tape, two batteries that he calls “the twins”, and a photo of himself.\n\n“That’s way too much,” he says, and leaves the photo. Behind him the coffee machine starts to purr. It makes the best coffee anybody in the Citadel has ever had, and it does it until exactly four minutes after he’s out the door.', options: back('Off you go') });

/** What he says before he runs from a boss. His back is the one that he uses for the others. */
const EXCUSES = {
	xenomorph: '“Is it warm in here?” says MacGiver. “I think I’ve left a candle on.” In a mine, everybody can hear you run.',
	karen: '“She wants to speak to the manager,” says MacGiver. “I’ll go and get him.” There isn’t a manager.',
	terminator: 'MacGiver looks at the large man, and at his paper clip, and at the large man. “My grandmother’s being born today,” he says.',
	trump: '“I’d love to,” says MacGiver, “but I promised somebody that I’d help him with his wall.” He’s over the horizon before anybody can ask where.',
	predator: 'Three red dots appear on MacGiver’s chest. “That’s an allergy,” he says. “I should have that looked at.” You’ve never seen anybody run through a jungle without making a sound.',
	mosk: '“Rockets,” says MacGiver, “are more of an outdoor thing for me.” Above you, the hatch falls shut.',
	dragon: 'MacGiver looks up. And up. “You know,” he says, “I’ve never told you about my back.” He’s sitting on the dwarf’s sled before he’s finished the sentence, and he’s built a sail for it out of his jacket.',
};
/** He's gone for good. */
HIRED.flees = (g, fight) => {
	g.giver = 'gone';
	note(g, `${EXCUSES[fight.replace(/^trump.*/, 'trump')] ?? '“My back,” says MacGiver.'} He’s gone, and he isn’t coming back.`, 'big');
};

const gone = (g) => g.giver === 'gone';
visit('nakatomi', 5, { when: gone, look: 'In the darkest corner of the tavern sits a mullet with a man under it. MacGiver is taking a chair apart. Somebody’s still sitting on it.', t: 'Sit down with MacGiver', to: 'giver.brood' });
scene('giver.brood', {
	title: 'MacGiver',
	art: 'giver',
	text: (g) => `He doesn’t look up. He’s had a few, and he’s built a little ship out of the corks.

“You’re alive,” he says to the ship.

${g.won ? '“I heard about the dragon,” he says. “I heard you did it without me.” He nods for a while. “That’s good. That’s how it’s supposed to go.”' : 'You tell him that he could come back. There’s still a dragon up there, after all.\n\nHe thinks about it, and for a second you think he’s going to do it. Then he shakes his head, and the mullet shakes a moment later.'}

“I can get anybody out of anything,” he says. “That’s the trouble. When it gets really big, my legs hear OUT, and they don’t wait for anybody else.”`,
	options: [
		{ t: 'Say that he’s saved you, and that it counts', when: (g) => (g.flags.giverSaves ?? 0) > 0 && !g.flags.giverThanks, do: (g) => ((g.flags.giverThanks = true), gold(g, 150)), to: 'giver.thanks' },
		{ t: 'Ask him what he’s building', to: 'giver.chair' },
		{ t: 'Leave him alone with it', to: 'spot' },
	],
});
scene('giver.thanks', { title: 'MacGiver', text: (g) => `“${g.flags.giverSaves === 1 ? 'Once' : `${g.flags.giverSaves} times`},” he says. “I’ve counted, too.” He wipes his face with a coaster, and pushes some gold across the table. It’s part of what you’ve paid him.\n\n“For the last part of the job,” says MacGiver. “The one I didn’t do.”`, options: back('Shake his hand. Keep the spring') });
scene('giver.chair', { title: 'MacGiver', text: '“It wobbled,” he says.\n\nIt’s a wind chime now, and also a mousetrap, and it can tell the time. The man who was sitting on it is standing next to it, and he has to admit that it’s better. He’d still like to sit down.', options: back('Go on') });
