// Echoes: every cheat code used and every secret found elsewhere on the site
// does something silly in the adventure. g.site holds their ids (from
// cheat-log.js and achievements.js); remember() fills it when a game is opened.
//
//   road   a stranger on the way, once per game (game.js, encounter)
//   night  a line after sleeping, once     town  a line on arriving, once
//   fight  somebody joins an ambush, once (combat.js, ODD)
//   other  built into another scene; only described here
//
// They must stay small: jokes, a few coins, a scratch. The admin story page
// lists them, and scripts/adventure-test.mjs checks that none is missing.
import { ENCOUNTERS, gold, give, health, note, pass, scene } from '../game.js';
import { ODD } from '../combat.js';

/** @type {Record<string, { kind: 'road'|'night'|'town'|'fight'|'other', what: string }>} */
export const ECHOES = {};
export const found = (g, id) => Boolean(g.site?.includes(id));

const on = [{ t: 'Go on', to: 'road.on' }];
/**
 * A stranger on the road.
 * @param {string} id @param {string} what for the admin page @param {string} text
 * @param {[string, string, ((g: any) => void)?][]} choices what to pick, what happens, what it does
 */
function road(id, what, text, choices) {
	ECHOES[id] = { kind: 'road', what };
	ENCOUNTERS.push({ scene: `odd.${id}`, odd: id });
	scene(`odd.${id}`, { title: 'On the road', text, options: choices.map(([t], i) => ({ t, to: `odd.${id}.${i + 1}` })) });
	choices.forEach(([, then, enter], i) => scene(`odd.${id}.${i + 1}`, { title: 'On the road', text: then, enter, options: on }));
}
const NIGHT = {};
const TOWN = {};
const night = (id, what, text, does) => ((ECHOES[id] = { kind: 'night', what }), (NIGHT[id] = [text, does]));
const town = (id, what, text, does) => ((ECHOES[id] = { kind: 'town', what }), (TOWN[id] = [text, does]));
const other = (id, what) => (ECHOES[id] = { kind: 'other', what });

/** One odd line, now and then. roll: a number from 0 to 1. */
function oddLine(g, list, roll) {
	const open = Object.keys(list).filter((id) => found(g, id) && !g.seen[`odd.${id}`]);
	if (!open.length || roll > 0.4) return;
	const id = open[Math.floor((roll / 0.4) * open.length * 0.999)];
	g.seen[`odd.${id}`] = 1;
	note(g, list[id][0], 'big');
	list[id][1]?.(g);
}
export const oddNight = (g, roll) => oddLine(g, NIGHT, roll);
export const oddTown = (g, roll) => oddLine(g, TOWN, roll);

/** Tells a game what this visitor has done on the site. Keeps what it knew (a game can move to another browser). */
export function remember(g, ids) {
	g.site = [...new Set([...(g.site ?? []), ...ids])].filter((id) => ECHOES[id]);
	if (found(g, 'blacksheepwall') && !g.flags.fog) {
		Object.assign(g.flags, { fog: true, labyrinth: true, crescent: true });
		note(g, 'The fog on your map lifts. There are two ruins on it that nobody has told you about.', 'good');
	}
}

// ================================================================ built in elsewhere

other('maga', 'Trump’s fight: only one very weak henchman, the No-name MAGA Neckbeard Incel, who confuses himself and does no damage. No ICE Agents. Karen stays.');
other('wedontneedroads', 'A DeLorean among the ways to travel. If it starts (speed, 10), the game is saved where it is, and the visitor lands on a random Roll page.');
other('xyzzy', 'A magic word among the ways to travel. Once per game it takes you somewhere, but not where you wanted to go. After that, nothing happens.');
other('idclip', 'At the Wall: walk straight through it, for free. Clipford shows how.');
other('blacksheepwall', 'No fog of war: the Labyrinth and the Temple of the Crescent Moon are on the map from the start.');

// ================================================================ in a fight (the lines are in combat.js)

for (const [id, o] of Object.entries(ODD)) ECHOES[id] = { kind: 'fight', what: o.what };

// ================================================================ on the road

road('thereisnocowlevel', 'A red gate in a field. There is no cow level.', 'In the middle of a field there’s a gate made of red light, and next to it, for some reason, a wooden leg and an old book of spells. From somewhere inside comes a deep, slow, and extremely angry “moo”.\n\nA farmer is leaning on his fence. “There is no cow level,” he says, before you’ve even opened your mouth.', [
	['Go in', 'It’s full of cows. They’re standing on their hind legs, and they have halberds, and they’ve clearly been waiting a long time for somebody to come through that gate.\n\nNine seconds later you’re back outside with a hoof print on your chest and somebody else’s purse in your hand.\n\n“So?” asks the farmer.\n\n“There is no cow level,” you say.\n\n“Good,” he says.', (g) => (health(g, -8), gold(g, 45))],
	['Believe him', '“Good,” says the farmer, and he does seem relieved. Over his shoulder you can see one of the cows slowly putting away a halberd.'],
]);
road('money', 'It rains coins. They hurt.', 'You hear a loud “cha-ching” from somewhere above you, which is an odd place for it. For a moment there’s a green diamond floating over your head, and then it starts raining francs.', [
	['Stand there with open arms', 'It’s the happiest moment of your entire life. It’s also a great deal of metal falling from a great height, and those two facts get to know each other on the top of your head.', (g) => (gold(g, 50), health(g, -10))],
	['Get under the horse blanket', 'You wait until it’s over, and then you pick up whatever hasn’t already rolled down the hill. Safety has its price, and today it’s about thirty francs.', (g) => gold(g, 20)],
]);
road('boo', 'Something jumps out at you. That is all.', 'It’s quiet out here. The kind of quiet where you start listening to your own boots. The road bends around a big old tree, and there’s definitely nobody behind it.', [
	['Go on, carefully', '“BOO!”\n\nYou scream, and your companion screams because you did, and then a very small, very round ghost screams because everybody else is screaming, and falls into the ditch.\n\n“Sorry,” says the ghost, with both hands over its face, because you’re looking at it. “It’s my first day.” You tell it that it was really very good, and you mean it.', (g) => health(g, -1)],
	['“I know you’re there”', 'There’s a long silence.\n\n“No, you don’t,” says a small voice from behind the tree.'],
]);
road('hesoyam', 'Health, armor, and 250,000 dollars, which nobody takes.', 'At a crossroads you run into a man in a green tracksuit, completely out of breath, with a bulletproof vest, a heart floating over his head, and a bag with 250,000 dollars in it.\n\n“Ah, here we go again,” he says. “You want some of this? Turns out nobody in this country takes dollars.”', [
	['Take the heart', 'It goes “ding”, and you feel wonderful, like you’ve slept for a week and also never met anybody you had to be polite to. He hops onto a bicycle that’s much too small for him and pedals off down the middle of the road.', (g) => health(g, 999)],
	['Take the money', 'You drag that bag around for a whole day, and the only person who wants it is a woman with a goat, who gives you twenty-five gold for it. It’s for the goat.\n\nThe goat eats a quarter of a million dollars right in front of you, slowly, without ever breaking eye contact.', (g) => (pass(g, 8), gold(g, 25))],
]);
road('deus', 'Zeus is sorry. House rules: no godhood in this game.', 'Lightning hits the road in front of you, and when the smoke clears, there’s a very large old man with a beard standing there in sandals.\n\n“MORTAL!” thunders Zeus. Then he digs a piece of paper out of his toga and squints at it. “I am not allowed to help you in here,” he reads out loud. “House rules.” He looks honestly embarrassed. “I asked, you know. Twice.”', [
	['“Not even a little?”', 'He looks left, he looks right, and he looks up, purely out of habit, before he remembers that there’s nobody up there but him.\n\n“You did NOT get this from me,” he whispers, and slips you a sandwich. It’s divine. That’s not a compliment, it’s just what kind of sandwich it is.', (g) => (health(g, 40), note(g, 'That was a very good sandwich.', 'dim'))],
	['“I’ll do it on my own”', '“HA!” says Zeus, and slaps you on the shoulder, because he’s proud of you. You can’t feel that arm again until the evening.', (g) => health(g, -3)],
]);
road('iwanttoplayagame', 'The clown on the small bike. He only wants to play.', 'You hear the squeaking long before you see him. Around the corner, on a bicycle made for a child, comes a clown in a black suit with red spirals on his cheeks. He stops. He turns his head to look at you, and then, because that wasn’t bad enough, he turns the whole bike.\n\n“I want to play a game,” says the clown.', [
	['“What are the rules?”', 'There’s a long pause.\n\n“Nobody’s ever asked me that,” says the clown, and his voice cracks a little. He gets off the bike and pulls out a box, and it turns out to be a really nice game, with little wooden sheep and everything. You play until it gets dark, and he wins by a single point, and then he cries, and then you all kind of cry.', (g) => (pass(g, 5), health(g, 25))],
	['Run', 'So you run, and behind you, slowly, for eleven whole kilometers: squeak. Squeak. Squeak.\n\nThat evening there’s a party horn lying next to your bed with a little note on it. JUST KIDDING, it says. YOU WIN.', (g) => gold(g, 15)],
]);
road('terminal', 'Follow the white rabbit. It is the nice one.', 'There’s a white rabbit sitting in the road, and you reach for your weapon, because you’ve heard the stories about white rabbits.\n\nBut this one has a watch, and it’s clearly late for something, and somebody has written WAKE UP on its back in small green letters.', [
	['Follow it', 'It runs through a hedge, past a black cat, past the same black cat again, and down into a hole, and at the bottom of the hole there’s a small green light, blinking at you.\n\n“visitor@peninsula:~$” says the wall.\n\nYou type “exit”, because you’re not an idiot, and when you climb back out, it’s six hours earlier than it was. You’d forgotten how good that feels.', (g) => ((g.hour = Math.max(0, g.hour - 6)), health(g, 20))],
	['Let it go. You’re late, too', 'A black cat walks by. Then a black cat walks by.\n\n“Huh,” says your companion.'],
]);
road('iwkym', 'Samantha rolls by, smiles, and flies away.', 'Something comes rolling down the hill toward you, and you’re hoping for a cabbage, but it’s the head of a doll. A very old one, with long silver pigtails and pink ribbons.\n\nIt stops right at your feet, opens its blue eyes, and smiles, and there are little teeth in there.', [
	['Say hello', '“Samantha,” says your mouth, and you’d like it noted that you had nothing to do with that.\n\nShe seems pleased. She rises into the air, turns around once so that everybody gets a good look, and flies off to the north, and nobody in your group ever brings it up again.', (g) => health(g, -2)],
	['Give her a little push with your foot', 'She laughs all the way down the hill. That evening you find a pink ribbon in your bag, so you throw it into the fire, like any sane person would. In the morning there’s a pink ribbon in your bag.'],
]);
road('epsteindidntkillhimself', 'A desk drawer with a file. Every line is black.', 'There’s a desk standing in the middle of the road. It has one drawer, the drawer is locked, and three men in sunglasses are standing around it, all looking very hard in three different directions.', [
	['Open the drawer', 'Inside is a file as thick as your arm, and every single line in it has been painted over in black. You go through all four hundred pages of it, and the only word you can still read is “and”.\n\n“RELEASE THE DAMN FILES!” yells your companion.\n\nThe drawer slides shut all by itself, and when you look around, the road is empty, and the desk is gone.'],
	['“What desk?”', '“Good answer,” says one of the men, and hands you ten gold for your troubles. Another one writes something down in his notebook and then, very carefully, paints over it.', (g) => gold(g, 10)],
]);
road('myprecious', 'A creature with a ring, and an eye that sees you.', 'A thin, pale thing is sitting in the river, having an argument with its own hand. There’s a ring on the hand, and the hand seems to be winning.\n\n“It wants to put it on,” it hisses. “We won’t let it. Will we? Yes. No. Okay, but only for a second.”', [
	['Put it on, only for a second', 'Everything goes gray and windy, and far off in the east a mountain opens an eye. It’s the size of a town, and it’s bloodshot, and it turns around slowly, looking at absolutely everything, until it gets to YOU, and there it stops.\n\nYou rip the ring off. You’ve aged. You give the ring back, and the creature bites you anyway, because it’s been that kind of day.', (g) => health(g, -15)],
	['“No, thanks. I’m trying to give them up”', 'It stares at you with those enormous eyes, because in five hundred years nobody has ever said no. “It is wise,” it whispers. “It is a wise, fat hobbit.” Then it throws you a fish, raw and still wriggling, and you eat it so as not to be rude, and you know what? It’s not bad.', (g) => health(g, 15)],
]);
road('paint-goat-gray', 'A painter with only one color left.', 'A painter has set up his easel in front of the best view in the whole country: red trees, a golden river, and a sky so purple that it’s showing off. His picture is gray, though. All of it.\n\n“I only have the one color left,” he says. “It’s called Goat Gray.”', [
	['“I like it”', '“You SEE it!” he says, and before you can take it back, he’s painting your portrait. It’s gray, obviously, and it’s also the best likeness of you that anybody has ever made. He insists that you keep it, and somebody at the next inn insists on paying for it.', (g) => gold(g, 30)],
	['Ask where he gets the color from', 'He points up the hill with his brush. There’s a goat standing up there, completely white, looking cold and more than a little betrayed, and it’s looking at YOU, as if this had been your idea.'],
]);
road('wizard-flag', 'A flag on a tower comes down, and so does a goat.', 'Next to the road there’s a tower with a flag on top, and a rope to pull the flag down with, and a sign that says DO NOT PULL. Honestly, who puts up a rope like that and then a sign like that?', [
	['Pull', 'The flag doesn’t come down. A goat does. It’s hanging on the rope by its horns, and it passes you quite slowly, looking you dead in the eye and screaming the entire way.\n\nAt the bottom it just hangs there and waits for you to pull it back up again, which seems to be how this works, so you do.', (g) => pass(g, 1)],
	['Do not pull', 'You walk on, because you’re a mature adult who can read a sign, and then you think about that rope for the next three days.'],
]);
road('cat-saver-kaboom', 'Six cats on a fence. Do not poke them all.', 'Six cats are sitting on a fence in the sun, fast asleep, and every one of them has the roundest, softest, most pokeable belly you’ve ever seen.', [
	['Poke all six', 'Meow. Meow. Meow. Meow. Meow.\n\nYour finger is still in the air when, somewhere far away, a dog starts running. It sounds like it knows something.\n\nKABOOM.\n\nThe fence is gone. The cats are sitting in the air where the fence used to be, and they haven’t even woken up.', (g) => health(g, -12)],
	['Poke one', 'Meow.\n\nAnd you leave it at that, because this is what wisdom looks like. All six of them start to purr, so you sit down with them for a bit, and the bit turns into an hour.', (g) => (pass(g, 1), health(g, 25))],
]);
road('cat-face', 'A white cat at a dinner table is outraged.', 'There’s a dinner table by the side of the road, with a white tablecloth and everything, and behind a plate of salad sits a white cat. A woman is yelling at the cat and pointing at it with her whole arm while her friend holds her back.\n\nThe cat looks at you, and you have never seen a face so completely and utterly outraged.', [
	['Take the side of the cat', 'You lay out the whole situation, point by point, from the perspective of the cat, and the woman gets quieter and quieter, until in the end she sits down and eats the salad herself.\n\nThe cat pushes a coin over the edge of the table for you, holding your gaze. Then another coin. Then, because it can, a glass.', (g) => gold(g, 20)],
	['Take the side of the woman', 'The cat doesn’t say anything. It doesn’t have to. That evening there’s salad in your boots.', (g) => health(g, -1)],
]);
road('terminal-rtfm', 'The manual. Somebody should read it.', 'There’s a thick book lying in the mud. THE MANUAL, it says on the cover, and under that somebody has added by hand: PLEASE. FOR ONCE IN YOUR LIVES.', [
	['Read it', 'Page one: “The dragon breathes fire every third turn, so defend on the third turn.”\n\nPage two: “Garlic does nothing. We know. We were disappointed, too.”\n\nPage three: “Hardly anybody ever makes it to page three, so thank you, really. My wife said nobody would.” There are two coins taped to the page.', (g) => (gold(g, 20), g.clues.some((c) => c.id === 'rtfm') || g.clues.push({ id: 'rtfm', text: 'The Manual: the dragon’s fire comes every third turn. Defend on the third turn.' }))],
	['Put it under the short leg of the next table that you see', 'That evening forty people have dinner at a table that doesn’t wobble for the first time in its life, and not one of them ever finds out why. So hey, that’s also something you can do with a manual.', (g) => health(g, 10)],
]);
road('terminal-door', 'The green glass door. Only some things can go through.', 'Out in a meadow, attached to nothing, there’s a door made of green glass, and it’s humming. “You may bring one thing through me,” says the door. “Choose well.”', [
	['Bring a puppy', '“A puppy, yes,” says the door, “but never a dog.” And it opens.\n\nBehind it is just the other side of the meadow, except that there’s a moose there, and some coffee, and a pillow, and a little pool, and all of it is very, very good.', (g) => health(g, 999)],
	['Bring your sword', '“A sword?” says the door. “No. A dagger, sure. A mallet, no question.” It stays shut. “You’re thinking about what it IS,” it adds, kindly enough. “Try thinking about how it’s SPELLED.”'],
	['Bring gold', '“No,” says the door, “but I would’ve taken a penny.” You stand there looking at it for quite a while, and then you smack yourself on the forehead, harder than you meant to.', (g) => health(g, -1)],
]);
road('clackers-name', 'A peasant called Dennis explains the constitution.', 'Somebody with long gray hair is digging around in the mud next to the road. “Old woman!” you call.\n\n“MAN,” says the old woman, turning around. “And I’m thirty-seven. I’m not old.”\n\n“Well, I can’t just call you ‘man’,” you say.\n\n“You could say ‘Dennis’,” says Dennis.', [
	['“I didn’t know you were called Dennis”', '“Well, you didn’t bother to find out, did you?” says Dennis, and that’s your next three hours gone.\n\nYou hear all about the workers’ collective, and where supreme executive power comes from, and why strange women lying in ponds are no basis for a system of government. By the end of it you’ve voted twice, and you’re treasurer for the week.', (g) => (pass(g, 3), gold(g, 15))],
	['“Be quiet!”', '“Ah, NOW we see the violence inherent in the system!” yells Dennis. “COME AND SEE the violence inherent in the system! HELP, HELP, I’M BEING REPRESSED!”\n\nPeople are starting to come out of their houses, so you leave, and you leave pretty quickly.', (g) => gold(g, -5)],
]);
road('almanac-egg', 'An egg with something tall and invisible sitting on it.', 'In a clearing lies an egg with green spots, and there’s something wrong with the air right above it, as if somebody had drawn a very tall person using nothing but water.\n\nThree red dots show up on your chest. They’re small, polite dots, and they seem to be asking you a question.', [
	['Back away, with open hands', 'The dots go out. The water makes a clicking noise, which might mean “thank you”, and might also mean “next time”.\n\nIt’s only once you’re well out of the forest that you notice the scratched silver coin sitting on your shoulder.', (g) => gold(g, 30)],
	['Cover yourself in mud, and wait until it goes to eat', 'That takes four hours, and by then the mud has made it into places where you’d never planned on having mud. But as you sneak past the egg, it opens a crack, and something tiny looks out at you and laughs, and it’s your own laugh, exactly.', (g) => (pass(g, 4), health(g, -4))],
]);
road('clackers-flag', 'An old olive grove, and a stranger with papers and two soldiers. Help with the harvest.', 'An old man and his granddaughter are standing among olive trees that are older than the kingdom. On the fence hangs a flag, black, white and green, with a red triangle. A stranger with a folder is explaining to them that this has never been their garden, and he has a map to prove it, and the ink on the map is still wet. On either side of him stands a soldier with a rifle. Neither of them is much older than the girl, and neither of them will look at her.\n\n“My grandfather’s grandfather planted this one,” says the old man, with his hand on the bark. He isn’t saying it to the stranger, or to the soldiers. He’s saying it to the tree.', [
	['Stay, and help with the harvest', 'You go and stand with them, between the trees and the rifles, and you start picking olives. One of the soldiers tells you to stop. You pick another olive. Then other people come over the hill, one after the other, carrying baskets, and nobody makes a speech, and after a while the stranger and his two soldiers are just three men standing around in somebody else’s garden.\n\nIn the evening there’s bread. The girl gives you a bottle of oil for the road, good for bread and for wounds. “So that you’ll come back,” she says.', (g) => (pass(g, 8), give(g, 'potion'))],
	['Ask to see the map', 'You hold it up against the sun, and there they are, right through the paper: the old lines, and all of the old names. You read them out loud, every one of them, and the girl says them after you, and she already knows them all by heart. One of the soldiers is listening. He looks like he’d rather not be.\n\n“That’s just an older version,” says the stranger. He packs up his things and leaves, and the soldiers leave with him, for today.', (g) => note(g, 'You write down the names of the trees.', 'dim')],
]);
road('404-noose', 'A jail cell with an empty noose. He did it himself, says the warden. Everybody knows that he did not.', 'By the side of the road there’s a jail with exactly one cell in it, and in the cell there’s a noose, and the noose is empty. Out front, two guards are fast asleep at the same desk. The magic crystal that watches the cell day and night has a little sign on it: OUT OF ORDER (SINCE LAST NIGHT).\n\n“Terrible thing,” says the warden, who already has the finished report under his arm. “Our only prisoner. Very rich, very famous friends. He did it himself, last night. And he was going to name names in the morning, too, so, you know. Awful timing.”', [
	['Point out one or two things about this', 'You point at the guards. You point at the crystal. You point at the hook in the ceiling, which is about four meters up, and you ask where the ladder is.\n\n“What ladder?” says the warden.\n\nOutside, a carriage with very expensive curtains pulls away, and then another one, and then eleven more. The warden presses twenty-two gold into your hand and asks you what you saw. “Nothing,” you say, and you take the money, and then you go and tell absolutely everybody.', (g) => gold(g, 22)],
	['Wake up the guards', '“He did it himself,” say both guards at exactly the same time, before their eyes are open and before you’ve asked them anything. They’re wearing matching new boots. They’re really nice boots.\n\nUnder the straw in the cell you find twelve gold and a list of names. Well, it used to be a list of names. Somebody has torn it off right below the word “Names”, and on the wall above the straw, scratched in very small letters, it says: SOMEBODY KNEW TOO MUCH.', (g) => (pass(g, 1), gold(g, 12))],
]);
road('alert-ring', 'Nub wants your ring. You have no ring.', 'Something about the size of a boot jumps out of the bushes, most of it ears, and the rest of it hands.\n\n“Mine!” it hisses. “MINE! MINE! MINE! My own!”', [
	['“What’s yours?”', 'It looks at you, because it honestly hadn’t thought that far ahead. It looks around, and it picks up a leaf. “Mine?” it says, a little unsure of itself, and you tell it that that’s a really great leaf.\n\nIt’s so happy that it gives you a coin. Then it takes the coin back. Then it gives it to you again, and this goes on for quite some time.', (g) => gold(g, 8)],
	['Hold on to your bag', 'You pull on one end and it pulls on the other, and it gets five gold out through a hole that you didn’t even know was there. It bites every single coin to make sure, and then it dances off down the road.', (g) => gold(g, -5)],
]);
road('dialup-bomb', 'A big gray carriage that must not go slower than fifty.', 'Something big and gray is coming up the road behind you, much too fast, with twelve horses in front, about forty people inside, and a thing under the floor that goes tick, tick, tick.\n\n“WE CAN’T SLOW DOWN!” yells the woman with the reins as she thunders past. “NOT UNDER FIFTY!”\n\n“FIFTY WHAT?” you yell.\n\n“NOBODY WILL SAY!”', [
	['Run alongside and jump on', 'You make it, more or less, and that’s when you see the bridge, or rather the part in the middle where there isn’t any bridge. “FASTER!” yells everybody at once, for forty different reasons, and then it’s very quiet for about two seconds, and you’ve got time to notice what a nice river it is.\n\nYou land on the other side. So does the carriage. The passengers pass a hat around for you, although honestly, all you did was scream.', (g) => (health(g, -8), gold(g, 40))],
	['Wave, and get out of the way', 'Forty people wave back. A little later, from far away, you hear a long silence, then a crash, then cheering.\n\nA hat comes rolling down the road with six gold in it. You never find out whose.', (g) => gold(g, 6)],
]);
road('clackers-vx', 'A green glass ball full of poison, and a very big needle.', 'A green glass ball comes rolling down the middle of the road, quick and cheerful, the way balls do. It rolls past your boots, hits a milestone, and breaks, and the air turns the color of old soup.\n\nBehind the milestone stands a man in a white coat, holding a needle as long as your forearm. “Into the heart,” he says. “Quickly, please.”', [
	['“Are you NUTS?” But do it', 'You’ve got so many questions, and no air left to ask them with, so you do it, and you yell something that your companion will repeat at parties for years.\n\nAnd then you feel fantastic. You can hear colors. You run in a circle, twice, and you’d like to do it again, but the man has already packed up his coat, his needle and the milestone.', (g) => health(g, 30)],
	['Hold your breath, and run', 'You run until the grass is green again, instead of the sky. Then you breathe in, and it’s the best breath of your life, right up until you notice that you’re standing downwind of a pig farm.', (g) => health(g, -10)],
]);
road('turtles', 'Four strangers in colored masks, and a pizza.', 'Four short, wide strangers are sitting around an open drain in the middle of the road, sharing a pizza. They’re wearing masks, the kind that only covers your eyes and hides absolutely nothing, and each of them has a different color, which is a big help, because otherwise you couldn’t tell them apart if your life depended on it.\n\n“Slice?” says the orange one, with his mouth full.', [
	['Take a slice', 'It’s got pepperoni on it, and jelly beans, and something that might be a sock, and it’s the best thing you’ve eaten since you left home.\n\n“Dude,” you say, and you’ve never said that word before in your life, and all four of them nod, very slowly, as if you’d finally gotten it.', (g) => health(g, 20)],
	['Ask them what they are', 'They look at each other. The blue one puts down his slice, wipes his three fingers on his shell, and thinks about it for a long time, because he’s the kind who takes a question seriously.\n\n“Teenagers,” he says.\n\nWell, that explains the pizza.'],
]);
road('lostwoods', 'The same tree, three times. Up, left, down, left.', 'You pass a big old tree with a face in its bark. A little later you pass another big old tree with a face in its bark, and you think, huh, they must be related. Then you pass it a third time, and it’s got your companion’s hat hanging on it, the one that got lost at the first tree.\n\nThe path goes off in all four directions, and all four of them look exactly the same.', [
	['Up, left, down, left', 'Don’t ask how you know. You just know, the way you know your own phone number, and you don’t even know what a phone is.\n\nThe fog opens up, and there’s a fourth tree, one without a face, and somebody has buried a few coins under it. There’s a note, too. IT’S DANGEROUS TO GO ALONE, it says, and on the back: BUT YOU’RE NOT, SO YOU’RE FINE.', (g) => gold(g, 25)],
	['Straight on. It has to end somewhere', 'It doesn’t. You pass the tree. You pass the tree. You wave at the tree. Around the ninth time you could swear that the face is trying not to laugh, and then, for no reason at all, you’re out, and all you’ve lost is an hour and your dignity.', (g) => pass(g, 1)],
]);

// ================================================================ nights and towns

night('goat', 'The Goat is in your room.', 'You wake up in the middle of the night, and the Goat is standing at the end of your bed. He doesn’t do anything. He’s just there. In the morning he’s gone, and so is your left sock.');
night('strider-moon', 'The moon burns, for a moment.', 'During the night the sky turns red, and something with wings flies across the moon. Out in the hills, a man with a sword looks up and nods at nobody in particular, as if he’d been expecting it.');
night('about-eyes', 'Red eyes in the forest blink at you.', 'All night long a pair of red eyes stares at you from the edge of the forest. Shortly before dawn, one of them winks. You decide not to wink back.');
night('home-arcade', 'There is an arcade machine in the inn.', 'Down in the cellar of the inn there’s a box with lights, a lever and a single button, so around midnight you put in a coin, just to see. When you look up again, it’s morning, and you’re in third place, behind “AAA” and “AAA”.', (g) => gold(g, -1));
night('home-d20', 'A golden die with twenty sides rolls under your bed.', 'In the middle of the night something small and golden rolls across the floor, all by itself, and stops against your boot. It’s a die with twenty sides, and it’s glowing a little.\n\n“You’ve slept in this inn before,” it says. “And in the one before that. The soup was better there.” In the morning it’s gone, but it was right about the soup.');
night('dragon-balls', 'Seven orange stones on the breakfast table.', 'At breakfast there are seven small orange stones in the bread basket, with stars on them. The innkeeper’s been collecting them for thirty years, and he’s finally got the whole set.\n\n“What are you going to wish for?” you ask.\n\n“Wish?” he says. “They’re for holding down the napkins.”');
night('trumpet-rec', 'A red light, and dramatic music.', 'At breakfast a little red light goes on in the corner of the room. The door swings open, everybody turns around, and DUN DUN DUNNNNN, it’s the milk.');
night('arcade-carpet', 'Somebody made of chewing gum lives under the rug.', 'The rug in your room has a loose corner, and when you step on it, it says “ow”. Underneath sits somebody small and pink. “Is it still 1388?” it asks. You tell it what year it is. It thinks about that for a while, and then it pulls the rug back over its head.');
night('channel-13', 'A painting of your room, with you in it.', 'There’s a painting over your bed, and it shows a small room, with a bed, and somebody asleep in it, and a painting over the bed. You look at it for longer than you’d like to. Before you go to sleep you turn it to face the wall, and in the morning it’s facing you again.');
town('box-dust', 'A chimney sneezes at you.', 'You blow the dust off the sign at the town gate, to see where you are. Something behind the sign breathes in, for a very long time, and sneezes. Now you know where you are, and you’re gray from head to toe. “Bless me,” says the sign.');
town('almanac-fly', 'A fly follows you.', 'The same fly has been following you since the last town, so you finally swat it, and it goes out with the sound of a small, wet trumpet. Everybody around you takes one step back.');
town('404-digits', 'Town not found.', 'The sign at the edge of town says 404: TOWN NOT FOUND, even though the town is right there behind it, with people in it and everything. A man comes running up, completely out of breath, and turns the sign around. “Sorry,” he says. “We moved it, and nobody told the sign.”');
town('dialup-counter', 'You are visitor number 000123.', 'A bell goes off as you walk through the gate. “CONGRATULATIONS!” yells the man next to it. “You’re visitor number 000123!” You’ve won six gold and a dancing baby. You take the gold.', (g) => gold(g, 6));
town('dialup-666', 'You are visitor number 666666.', 'The visitor counter at the gate goes “click” and stops at 666666. All the lamps turn red, and somewhere deep, deep down below, something bleats. “Yeah, it does that,” says the guard.', (g) => health(g, -1));
