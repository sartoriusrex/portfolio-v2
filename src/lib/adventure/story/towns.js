// Every town, and what is behind each numbered spot on its map. Quests add
// their own options to a spot with VISITS. A spot is:
//   inn: price        a bed (sleep, heal, save point), and gossip
//   shop: [things]    buys, and smith: true upgrades what you have
//   look: 'words'     what you find there; more: options of its own
import { clue, destinations, fare, give, go, gold, health, is, mate, night, note, pass, pick, price, RIDES, scene, SCENES, sleep, travel, VISITS } from '../game.js';
import { figures } from '../combat.js';
import { LOCAL } from '../local-maps.js';
import { ARMOR, CLASSES, ITEMS, WEAPONS } from '../rules.js';
import { placeById } from '../world.js';
import { parcel } from './jobs.js';
import { karlIsHere } from './karl.js';
import { found, oddNight, oddTown } from './echoes.js';
import { random } from '../combat.js';

const BASIC = ['potion', 'soda'];
const TIER2 = ['sai', 'flail', 'wand', 'katana', 'brigandine'];
const TIER3 = ['stiletto', 'censer', 'orb', 'highlander', 'mithril'];

/** @type {Record<string, Record<number, any>>} */
export const SPOTS = {
	hemingway: {
		1: { look: 'The Sun Also Pours has six stools and five regulars. They drink. They do not talk about the war. When you ask which war, they do not talk about that either.\n\n“You want to know about the dragon,” says the barman. “A man can be burned but not defeated. That is what they say. They say it in here. Out there they are mostly burned.”', gossip: true },
		2: { shop: BASIC, look: 'Santiago has not sold a thing in eighty-four days. He is not worried. He looks at you the way he would look at a very large fish that has come in on its own.' },
		3: { inn: 12, look: 'The Bell Inn. The bell tolls at ten, and it tolls for you: checkout.' },
		4: { shop: BASIC, smith: true, look: 'The mill saws logs, sharpens blades, and gives away cats with six toes. A cat walks over your hand. You count. Six.' },
		5: { look: 'You lean over the well. “It puts the bucket in the basket,” says a voice from below.\n\nYou put the bucket in the basket. It comes back up with a bottle in it, and a note: THANK YOU. MOST PEOPLE JUST SCREAM.', gift: 'soda' },
		6: { look: 'Three hunters sit around a fire that they have not lit. Their leader has a very large crossbow and a very small voice.\n\n“Three red dots,” he says. “In the trees. They were on Blain, and then there was no Blain.” He looks up. “If you see them, cover yourself in mud. Do not ask me how I know. I am still finding it in places.”', clue: ['predator', 'Hunters near Hemingway: three red dots in the trees. Whatever it is, it sees heat. Mud helps.'] },
	},
	'double-deuce': {
		1: { look: 'A band is playing behind chicken wire. A bottle flies across the room, hits the wire, and gets a round of applause.\n\nThe man at the door has a degree in philosophy and somebody else’s tooth in his knuckle. “Three rules,” he says. “One: never underestimate your opponent. Two: take it outside. Three: be nice.”\n\n“And if somebody is not nice?”\n\n“Be nice,” he says, “until it is time not to be nice.”', gossip: true },
		2: { inn: 15, look: 'A bed, a lamp, and a sheet of paper with house rules, all of which describe something that happened.' },
		3: { look: 'Your horse is already the most popular person here. If you do not have one, one of theirs could be yours.', more: [{ t: 'Buy a horse. Yours, for good', cost: (g) => price(g, 220), when: (g) => !g.flags.horse, do: (g) => ((g.flags.horse = true), note(g, 'You own a horse. No more rent, and you can outrun trouble.', 'good')) }] },
		4: { look: (g) => `The tent smells of incense and soup. The fortune teller takes your hand, turns it over, and gives it back.\n\n“You will go on a long journey,” she says.\n\n“I am already on it.”\n\n“Then I am good.” She looks into the ball. “${done2(g)}” And then, very quietly: “Oh. Oh no. That will be ten gold.”` },
		5: { look: 'A ring of stones, with sand in it, and in the sand a few teeth. A man in very short trousers is waiting for anybody at all.', more: [{ t: 'Fight him, for money. He calls himself the Road House', cost: 20, roll: ['strength', 14], to: 'deuce.win', no: 'deuce.lose', when: (g) => !g.flags.roadhouse }] },
	},
	bartertown: {
		1: { look: 'Two men enter. One man leaves, and the other one stays to argue about the bill.\n\nIt is a dome of iron with people hanging on the outside, chanting. A small man sits on the shoulders of a large man. Between them they run the place, and between them they have one good idea a year. This is it.', more: [{ t: 'Two enter, one leaves. Prize: 120 gold', when: (g) => !g.flags.dome, fight: 'bandits', edge: { less: [] }, do: (g) => (g.flags.dome = true), to: 'bartertown.dome', ran: 'town' }] },
		2: { shop: [...BASIC], look: 'Aunty’s trading house buys anything, sells it back to you for double, and calls that a relationship. She has chain mail, shoulder pads and wonderful legs, and she does not need another hero.\n\n“But I will sell to one,” she says.', gossip: true },
		3: { shop: [...BASIC, ...TIER2], smith: true, look: 'Heavy Metal. The hammering has a beat. The smith has hair to the waist and has not heard a word anybody has said since the last concert.\n\n“WHAT?” says the smith.' },
		4: { inn: 14, look: 'The Wayne’s World Inn is in somebody’s basement. There is a couch with a very long history. “Party on,” says the owner. You do not know what to answer. There is only one answer.' },
		5: { look: 'The railroad was a gift from the Citadel. It says so on a plaque, on a second plaque, and on the bill. The rails go east, into the mountain, and come out on the other side near Bayside.\n\nThe station master counts on his fingers. All nine of them. “Since the tunnel opened,” he says, “that is when it started. The burning. But do not tell anybody I can count.”', clue: ['tunnel', 'The station master in Bartertown: the burning began when the Citadel’s railroad tunnel under the Horns was opened.'] },
		6: { look: 'A small old man sells a small furry thing in a box. It hums. It has enormous ears and enormous eyes. You want it more than you have ever wanted anything.\n\n“With it comes much responsibility,” he says. “I cannot sell it, at any price.” His grandson holds up five fingers behind his back.', more: [{ t: 'Walk away. You have read about this', do: (g) => note(g, 'It waves. You will think about it for years.') }] },
		7: { shop: ['potion', 'soda'], look: 'Everything at Stay Puft’s is white and sticky. “It was the first thing that came into my head,” says the owner, about the recipe, the shop, and apparently his whole life.' },
	},
	endor: {
		1: { look: 'You climb nine hundred steps. At the top an elf looks down at you. You are at the same height now, and he still looks down.\n\n“We remember when the mountain was quiet,” he says. “She slept there for four hundred years. She snored. We found it soothing. Then somebody woke her up.” He sips his tea. “Dwarves dig. Citadels drill. Princes collect. We only watch. It is much nobler.”', clue: ['slept', 'An elf in Endor Hollow: the dragon slept for four hundred years. Somebody woke her. Dwarves dig, Citadels drill, princes collect.'] },
		2: { look: (g) => `A council of small furry people stands up when you come in. Then they see ${mate(g).name}, gasp, and bow. They have a chair ready, and it is made of gold.\n\nIt takes an hour to get your companion back. There is singing. There is a drum made of helmets. ${mate(g).name} wants to come back some time.`, gift: 'potion' },
		3: { inn: 10, look: 'The lumberjacks are okay. They sleep all night and they work all day. On Wednesdays they go shopping, and have buttered scones for tea. One of them hangs around in bars, and this is the bar.', gossip: true },
		4: { smith: true, shop: ['potion'], look: '“Mind the saw,” says a man, waving with what he has left. He sharpens anything.' },
		5: { shop: ['potion', 'soda'], look: 'A goblin sells you things you already own. When you look into your bag, he is right.', more: [{ t: 'Buy a “genuine clue” from a goblin', cost: 25, when: (g) => !g.flags.goblinclue, do: (g) => ((g.flags.goblinclue = true), clue(g, 'garlic', 'A goblin swears it: dragons are afraid of garlic. He sells garlic.')) }] },
	},
	zissou: {
		1: { look: 'The Belafonte is a research ship. The research is about one shark. It ate the captain’s best friend.\n\n“What would be the scientific purpose of killing it?” you ask.\n\nCaptain Steve looks at the sea for a long time. “Revenge,” he says.', more: [{ t: 'Join the crew for a day', when: (g) => !g.flags.beanie, to: 'zissou.crew', do: (g) => pass(g, 12) }] },
		2: { inn: 14, look: 'The Red Beanie Inn hands every guest a small red hat. On the roof a man with a guitar sings about a starman, waiting in the sky, in Portuguese. You do not understand a word. You have never been so sad.', gossip: true },
		3: { shop: BASIC, look: 'Rods, nets, holes. “The holes are free,” says the owner. “You pay for the edge.”' },
		4: { look: 'The keeper has a book in which he writes down everything that passes. Ships, whales, birds. And twice, in red, HER.\n\n“She came from the south both times,” he says. “From the Horns. And she was carrying something in her front feet, very carefully, the way you would carry an egg.” He thinks. “An empty nest is a terrible thing. Ask any mother.”', clue: ['egg', 'The lighthouse keeper of Port Zissou saw the dragon carry something very carefully, as if it were an egg. Now the nest is empty, he thinks.', 'egg'] },
		5: { look: 'Outpost 31 is a wooden hut full of men with beards who do not trust each other. There is a dog. Everybody watches the dog. The dog watches everybody.\n\n“We have a blood test,” says a man with a very large hat and a flamethrower. “It takes a minute.”\n\nYou decide that you do not have a minute.' },
	},
	goondock: {
		1: { look: 'The restaurant is closed for the season. There is smoke from the chimney, a counterfeit bill under the mat, and a woman’s voice behind the door calling somebody an idiot in the old language.' },
		2: { look: 'An attic full of things somebody’s father was keeping for the museum. Paintings, maps, a stuffed bear with an opinion. The town below is packing its boxes: the country club has bought it all, and will mow it on Monday.' },
		3: { inn: 12, look: 'The Never Say Inn. “Do you have a room?” “We never say,” says the owner, and gives you a key.', gossip: true },
		4: { look: 'A man in white shoes shows you a model of the town. The town is not in it. It is a very nice golf course.\n\n“Unless they come up with the money by Monday,” he laughs. It has been Monday for some time now. He is not good with calendars either.' },
		5: { shop: ['potion', 'soda'], smith: true, look: 'Slick shoes. A boxing glove on a spring. Teeth on a string. “It is all been tested,” says the kid behind the counter, who has no eyebrows.' },
		6: { look: 'A hole in the cliff, at the height of the sea. It breathes. What it breathes out is mostly bats.' },
	},
	boathouse: {
		1: { look: 'Eleven people in the same shirt look at your arm. They see the duck. They nod. One of them says “Quack”, and you understand that it is your turn.\n\n“Quack,” you say. It is the most accepted you have ever felt.' },
		2: { look: 'Six boats, all of them named after ducks, or after what a duck might call a boat.' },
		3: { look: 'A ring of rope next to the water. Three of them train here: a very big one, a very fast one, and one who sits on a post and has not said anything since spring.' },
		4: { inn: 8, look: 'One design. One color. You can sleep in the chair. Many people have, which is how most of them got theirs.' },
	},
	bayside: {
		1: { look: 'Everybody meets at the Max. A blond boy looks straight at you, says “Time out”, and the whole room stops. He explains, to somebody who is not there, what he is planning to do. Then he says “Time in”. Nobody has noticed anything.\n\nYou noticed.', gossip: true, inn: 18 },
		2: { look: 'It is quiet in the library. It is not the quiet of a place where nobody talks. It is the quiet of a place where somebody once did.' },
		3: { shop: [...BASIC], look: 'The biggest fish market on the peninsula has one fish. It looks embarrassed. The fishermen sit on their nets and stare at the pier, and none of them wants to be asked about it.', gossip: true },
		4: { look: 'The long pier. Halfway along it stops being straight. At the end it stops being a pier. Things float in the water: planks, a hat, forty or fifty written complaints.' },
		5: { look: 'The end of the line. Sometimes literally: behind the station there is a locomotive in a pond.\n\n“The Citadel says it is safe,” says the woman at the counter. “The Citadel is in the sky.”' },
		6: { shop: [...BASIC, ...TIER2], smith: true, look: 'A tall, worried man with excellent hair runs the armory, and also the school, and also, he feels, everything. “Hey, hey, hey,” he says. “What is going on here?” You are buying something. “Oh,” he says. “Good.”' },
		7: { look: 'A small boat with a tired man on it. He has scars, and a story for each of them. They have started to overlap.\n\n“You are going to need a bigger one,” he says, before you have asked for anything.' },
	},
	shermer: {
		1: { look: 'A kitchen table under a lamp. Four chairs, a cardboard screen, and a great many dice in a bowl that was meant for snacks. A boy of ten sits behind the screen, alone, doing all the voices.' },
		2: { look: 'A nice house. A light in the attic. Somebody in there is giggling. In the living room, a very large father is sharpening something that is already sharp.' },
		3: { look: 'It is Saturday in there. It is always Saturday. A brain, an athlete, a basket case, a princess and a criminal have been told to write an essay on who they think they are.\n\n“Do you want to help?” whispers the brain through the window. You write two sentences. You think about them for the rest of the day.', more: [{ t: 'Raise your fist as you walk away', do: (g) => note(g, 'You do. The picture stops for a moment. It is perfect.') }] },
		4: { inn: 14, look: '“You are Abe Froman?” says the waiter. “The Sausage King?”\n\nYou could say no. You are very tired. “Yes,” you say. The bed is excellent.', gossip: true },
		5: { shop: ['potion', 'soda'], look: 'A windmill. Behind it, under a sheet, stands a red cart with a leaping horse on it. A boy sits next to it with his head in his hands. “We ran it backwards,” he says. “It did not work.”' },
	},
	nakatomi: {
		1: { look: 'Forty floors of glass. Nobody has ever built anything that high. A guard with no shoes sits on the steps, picking something out of his foot.\n\n“Come out to the coast,” he says. “We will get together. Have a few laughs.” He shakes his head. “Welcome to the party, pal.”' },
		2: { shop: BASIC, look: 'A pet shop. “This parrot is resting,” says the owner, before you have looked at the parrot.' },
		3: { shop: [...BASIC, 'brigandine'], look: 'The general store has everything, and a man who yells the price of it at you. “POTIONS! LOVELY POTIONS! NOT EVEN SINGED!”' },
		4: { inn: 16, look: 'The Lazy Duck. The innkeeper has slept through two fires, a siege and most of his marriage. He wakes up for exactly one word, and the word is “rats”.', gossip: true },
		5: { look: 'The Champagne Supernova is dark, warm, and full of people who are not listening to the band. The band is four brothers, two of whom are not speaking. They know one song. They are playing it. They have just played it.\n\n“Anyway,” says the singer, “here is another one,” and it is the same one.', gossip: true },
		6: { shop: ['potion'], look: 'Fish, ice, yelling. A man with four long scratches on his nose is telling everybody about a white cat with a very bad mouth.' },
		7: { look: 'The mayor has a chain, a cough and a statement. The statement is that everything is under control. Behind him, something falls down.' },
		8: { shop: [...BASIC, ...TIER2], smith: true, look: 'Mace the Nation sells weapons on Sundays, too, between the arguments. The smith asks you where you stand on dragons. You are against. “Thank you,” he says. “We will be right back.”' },
		9: { look: 'Boats go north to Bayside, or they did, and south to Kapa. No boat goes further south than that. “The sea there is cursed,” says a sailor. “It is purple. Nothing good is purple.”' },
		10: { look: 'An iron grate. Warm air comes up, and a smell, and tiny voices that sound as if they are holding a meeting.' },
	},
	kapa: {
		1: { inn: 13, look: 'The Kokomo. You get there fast, and then you take it slow. There are four old men with a guitar who will tell you a list of islands if you do not stop them.', gossip: true },
		2: { shop: ['potion'], look: '“I am not a crook,” says the man who rents out the boards. He is wearing a rubber mask on his forehead, like sunglasses.' },
		3: { shop: [...BASIC, ...TIER2], smith: true, look: 'Shave ice on the left, knives on the right. It is the same machine.' },
		4: { look: (g) => (g.start === 'kapa' ? 'Only the mast is left above the water. A bird sits on it, and looks at you as if you should have done something. Perhaps you should have.' : 'A burned mast stands in the shallows. “Iron for the Citadel,” says a boy. “She let the fishing boats go by.”'), clue: ['pattern', 'The burned ship at Kapa carried iron for the Citadel. The dragon let the fishing boats go by. She does not burn at random.'] },
		5: { look: (g) => (g.flags.volleyball ? 'This is where you found him. He looks at the sand for a while. You give him a moment.' : 'There is a round print in the sand, as if something had sat here for four years, waiting for somebody to talk to.') },
		6: { look: 'The harbor master has a chart on the wall. The south of it has been cut out with scissors. “You do not need that part,” he says.' },
	},
	bodhi: {
		1: { look: 'You can see the villa from the whole beach. That is what it is for. There are gold taps, gold doors, and a gold dog that turns out to be an ordinary dog, and unhappy about it.' },
		2: { look: 'A stage in the sand, with roses, a great many roses, and a rail for somebody important to lean on.' },
		3: { look: 'A table forty meters long. You read the menu. It is pork, and pork, and a small sign that says PLEASE DO NOT MENTION THE PORK.' },
		4: { look: (g) => (g.flags.bodhi ? '“Brother!” says Bodhi. Behind him four rubber masks hang on the line to dry. He sees you looking. “Theater,” he says.' : 'A man with sun-white hair is waxing a board. Behind him four rubber masks hang on the line to dry. “Theater,” he says, although you had not asked.'), more: [{ t: 'Paddle out with him', roll: ['dexterity', 13], when: (g) => !g.flags.bodhi, do: (g) => ((g.flags.bodhi = true), note(g, 'Bodhi owes you one boat ride, no questions asked.', 'good')), no: 'bodhi.fail' }] },
		5: { inn: 14, look: 'The Fifty-Year Storm. You will want to be away when it comes. Everybody else here is waiting for it.', gossip: true },
	},
	'stars-hollow': {
		1: { look: 'The gazebo is decorated for a festival. It is always decorated for a festival. A man in a cardigan reads you the rules of it, all nineteen, without breathing in.' },
		2: { shop: BASIC, look: 'A man in a backwards cap puts a cup in front of you before you sit down. A mother and a daughter at the counter are having three conversations at once. You catch one word in five, and all five are about pie.', gossip: true },
		3: { inn: 14, look: 'The Dragonfly Inn. There is garlic on the door, garlic on the window, and garlic in the soup, though the soup is a coincidence.' },
		4: { look: 'The bell rings when she comes. It has rung every night for a month. The priest has not slept, and has started to bless the furniture.' },
		5: { look: 'A small house at the edge of the village, with the curtains closed. There is a light behind them, and somebody is humming.' },
		6: { shop: [...BASIC, ...TIER2], look: 'Doose’s Market sells groceries and remarks. You get one of each.' },
	},
	'santa-casper': {
		1: { look: (g) => (g.flags.casper === 'saved' ? 'The tower has a new door in its side, the shape of your boot. They have put a small sign next to it.' : 'The tower is black on one side. They are painting it. The painter has only red.') },
		2: { look: 'The boardwalk creaks. There is a carousel, a stand with maggots which turn out to be rice, and at the far end, a crowd.\n\nHe is still playing. He was playing when you left. Perhaps he does not know how to stop. Perhaps nobody wants him to.', more: [{ t: 'Listen for a while', when: (g) => !g.flags.sax, do: (g) => ((g.flags.sax = true), (g.hero.stats.charm += 1), note(g, 'Charm +1. Nobody can say why.', 'good')) }] },
		3: { shop: [...BASIC, ...TIER2], smith: true, look: 'Two very serious boys in headbands run the comic book store. “Read this,” says one. It is a comic about vampires. “Think of it as a survival manual,” says the other. “There is our number on the back. Pray that you never need to call us.”' },
		4: { inn: (g) => (g.flags.casper === 'saved' ? 0 : 13), look: 'Hotel Desert California. Mirrors on the ceiling, pink wine on ice. Such a lovely place. You ask when breakfast is, and everybody laughs.', gossip: true },
		5: { shop: BASIC, look: 'Every customer gets a seismograph. “Running is bad,” says the owner. “Walking is bad. Pogo sticks: very bad.”' },
	},
	citadel: {
		1: { look: 'Engineers run up and down the stairs with rolls of paper. Nobody walks. On the wall hangs a drawing of the mountain, and through the mountain, in red, a straight line.' },
		2: { look: 'Skynet Steamworks. “It learns,” says the guide, proudly, in front of a machine with one red eye. “What could go wrong?”\n\nThe machine looks at your boots, your coat, and your horse, in that order.' },
		3: { shop: ['mithril', 'brigandine'], smith: true, look: 'Mithril & Lace. A salesman holds a shirt against you. It weighs nothing. The price does.' },
		4: { shop: ['musket'], look: 'A little man with a scar and a very big desk sells primitive guns. Next to the door hangs a sign: THIS SHOP HAS WORKED [ 0 ] DAYS WITHOUT LOSING A FINGER.\n\n“Say hello,” he says, and lays it on the desk. “On a one, two, three or four, it says hello to you.”' },
		5: { shop: ['stiletto', 'censer', 'orb', 'highlander'], smith: true, look: 'There Can Be Only One. One of each, that is. The owner has a Scottish accent, a Spanish name and an Egyptian passport. “I am in moderation immortal,” he says.' },
		6: { inn: 40, shop: BASIC, look: 'Cloud Nine. The rooms have a view. The rooms on the edge have too much of it.', gossip: true },
		7: { look: 'The airship creaks at its ropes. Cid is on the deck with a mug of tea, a cigarette and a list of everything that is wrong with it. He is very fond of the list.' },
	},
	crom: {
		1: { look: 'A gate between two pillars. Fire burns on both of them, without any wood.' },
		2: { inn: 25, shop: ['potion', 'soda'], smith: true, look: 'The last camp. One tent, one fire, one dwarf with a sled. “I do the evenings,” he says. He looks at the sled, and measures you with his eyes.' },
		3: { look: 'Hundreds of swords stand in the rock. Everybody who went up left one here, for luck. You do the sum: how many swords, and how many people you have heard of coming down.\n\nWhat is best in life? Somebody has scratched the answer into the stone. Somebody else has corrected the spelling.' },
		4: { look: 'A round hole goes straight through the mountain. It smells of coal. Next to it, in the rock, are the marks of claws, each as long as you are. She has tried to close it. It is too well built.', clue: ['tunnel2', 'Claw marks around the railroad tunnel under Crom’s Peak: she has tried to close it herself.'] },
	},
	swamp: {
		1: { look: 'The hill opens one eye.\n\n“We do not care,” it says. It is a turtle, and it is very old, and it says “we” because it has not had company for so long that it has become some.\n\n“Do you know anything about the dragon?”\n\n“We know everything about the dragon,” says Morla. “We do not even care whether or not we care.” Then it sneezes, and you land eleven meters away.' },
		2: { look: 'They glow. They hum, too, if you hold your ear close. Somebody has put a small fence around them, and a sign with a drawing of a goat, and the goat is not smiling.' },
		3: { look: (g) => (g.flags.artax ? 'There is a new name on the stone.' : 'A stone with a name on it. Somebody still brings flowers. Your horse, if you have one, looks at it for a long time.') },
		4: { inn: 0, look: '“Tired, you are,” says the small green man in the hut. “Sleep, you must. Root soup, there is.” The soup is terrible. You sleep like a stone.\n\nIn the morning he is standing on your chest. “Try not,” he says. “Do.”', gossip: true },
	},
	nublada: {
		1: { look: 'The dock. A car without horses hangs over the edge of it. In it is a can of shaving cream, and the shaving cream is cold.' },
		2: { look: 'A gate, twenty meters high, with torches. What have they got in there? You ask yourself this with less and less curiosity.' },
		3: { inn: 0, look: 'Bones of the biggest animal that ever lived hang from the ceiling. Under them, dessert is still on the table. Somebody spared no expense, and then left in the middle of the jelly.', gift: 'potion' },
		4: { look: 'A concrete shed. A big switch, a lot of little ones, and an arm. Just the arm.' },
		5: { look: 'A fence, very high, very electric, very broken.' },
		6: { look: 'A footprint you could take a bath in. There is water in it. The water trembles, in rings, regularly. Then it stops, and that is worse.' },
	},
	'black-mines': {
		1: { look: (g) => `SPEAK, FRIEND, says the door, AND WIPE YOUR FEET. ${g.bosses.xenomorph ? 'The dwarves have moved back in. It took them a week to carry the wardrobe down.' : 'The dwarves are camping outside, in the snow, with all their furniture.'}`, gossip: true, inn: 12, shop: BASIC },
		2: { look: 'The main shaft. You drop a stone. You count to nine. Then something drops it back up.' },
		3: { look: 'Eighty beds, all made. Dwarves always make their beds. One of them has a hole burned through it, and through the floor, and through the floor below.' },
		4: { look: 'The air vents are wide enough for one person, on their stomach, who has made a number of bad decisions.' },
		7: { look: (g) => (g.bosses.xenomorph ? 'The paymaster is still locked in. “Is it gone?” It is gone. “That is what it would say,” says the paymaster.' : 'The paymaster has locked himself in. “Is it gone?” It is not. “Then I am not here.” He pushes a purse under the door, so that you go away.'), gold: 70 },
	},
	'golden-mines': {
		1: { look: 'The gate is gilded. “It is GOLD,” says the guard. You scratch it with a nail. You are asked to step away from the gate.', gossip: true },
		2: { look: 'Everything in the counting hall has been weighed, and has a label with the result. So do you, by the time you leave.' },
		3: { look: 'A cart on rails, a very steep hole, and a sign: YOU MUST BE THIS TALL. All of the dwarves are this tall. You are much too tall.', more: [{ t: 'Ride it anyway', roll: ['dexterity', 13], to: 'golden.cart', no: 'golden.crash', when: (g) => !g.flags.cart }] },
		4: { look: 'The smelter. A lake of gold, bubbling. It is the most beautiful thing you have ever been told to stay away from. “Nothing survives that,” says the foreman. “We dropped a safe in. We miss that safe.”' },
		6: { inn: 16, shop: [...BASIC, ...TIER2], smith: true, look: 'The Heigh-Ho Inn has seven beds, all of them short, and all of them with a name on it. Tonight you are Grumpy.' },
	},
};
void TIER3, health, is, ARMOR, CLASSES;
const done2 = (g) => pick(g, ['I see fire. I see a cat. The cat is ... swearing.', 'Somebody will offer you gold. Somebody else will want it back.', 'You will meet a rabbit. Do not laugh.', 'I see a duck. It is on your arm. You are not happy about it.', 'I see you, in front of a door, with one key too few.', 'You will be asked to dance in front of strangers. Say yes.']);

scene('deuce.win', { enter: (g) => ((g.flags.roadhouse = true), gold(g, 90)), text: 'He is very strong. You are very annoyed. It turns out that this is a kind of strength, too.\n\nHe gives you your winnings himself, and shakes your hand with the one that still works. “Pain does not hurt,” he says. You both know that it does.', options: [{ t: 'Bow to the crowd', to: 'town' }] });
scene('deuce.lose', { enter: (g) => health(g, -15), text: 'You learn a lot about sand, all of it from below.', options: [{ t: 'Take it outside. You are outside. Take it inside', to: 'town' }] });
scene('bartertown.dome', { enter: (g) => gold(g, 120), text: 'Two men entered. Well: three, and they were bandits, and you brought a friend. Nobody here can count. The crowd goes wild.\n\n“Who runs Bartertown?” yells the small man.\n\nNobody is sure any more.', options: [{ t: 'Leave. That is the rule', to: 'town' }] });
scene('zissou.crew', { enter: (g) => ((g.flags.beanie = true), gold(g, 40), (g.hero.stats.constitution += 1), note(g, 'Constitution +1.', 'good')), text: 'You get a red hat, a light blue uniform, and a job. The job is to stand next to the captain and look at the sea. By noon you have pulled up forty nets. In none of them is the shark.\n\nIn the evening it swims under the ship. It is enormous, and spotted, and it glows. Nobody says anything. “I wonder if it remembers me,” says the captain.\n\nThis is an adventure.', options: [{ t: 'Keep the hat', to: 'town' }] });
scene('bodhi.fail', { enter: (g) => health(g, -8), text: '“You will get there,” says Bodhi, pulling you out by the foot. “It is a state of mind.” Your state of mind is wet.', options: [{ t: 'Cough', to: 'town' }] });
scene('golden.cart', { enter: (g) => ((g.flags.cart = true), gold(g, 110)), text: 'Left! Right! Lean! You duck under a beam, jump over a gap, and land on the same rails, which is a miracle, or an animation.\n\nAt the bottom is a vein of gold that no dwarf has ever reached, because they were all this tall. You fill your pockets.', options: [{ t: 'Again! No. No, never again', to: 'town' }] });
scene('golden.crash', { enter: (g) => ((g.flags.cart = true), health(g, -20)), text: 'Left! Right! Le—\n\nThe dwarves give you a label. It says how fast you were going.', options: [{ t: 'Peel yourself off', to: 'town' }] });

// ---------------------------------------------------------------- gossip: hints, jokes, and lies

const GOSSIP = [
	(g) => (g.quests.fire ? null : 'The old town of Port Nakatomi is burning. Again, or still. Nobody over there has time to look at a calendar.'),
	(g) => (g.quests.fire === 'done' && !g.quests.donut ? 'The innkeeper in Port Nakatomi has lost his cat. The rats have found out.' : null),
	(g) => (g.quests.miri ? null : 'They do not sleep any more in Stars Hollow, down on the plains. Something bites. It apologizes afterwards.'),
	(g) => (g.quests.wedding ? null : 'Prince Mastro is getting married at Bodhi Beach. He has the face of a pig, and the manners of a worse pig. He is looking for a singer.'),
	(g) => (g.quests.gang ? null : 'There is a boy in Shermer who plays games with dice, all alone. His friends went out and did not come home.'),
	(g) => (g.quests.willy ? null : 'They say that Two-Eyed Willy hid his treasure under Goondock Cove. They say it every year. Somebody should look.'),
	(g) => (g.quests.mango ? null : 'East of Kapa there is an island that is not on the maps. Somebody bred something there. Expensive fences.'),
	(g) => (g.quests.boys ? null : 'In Santa Casper people go missing. The two brothers with the comic book store know who it is. They are fourteen, so nobody has asked them.'),
	(g) => (g.quests.shark ? null : 'There is a captain in Port Zissou who is looking for one particular fish. His whole crew has gone home. He pays in hats.'),
	(g) => (g.quests.trees ? null : 'The lumberjacks in Endor Hollow have boarded up their windows. They say that the forest is hitting back.'),
	(g) => (g.quests.road ? null : 'A woman with an iron arm is asking for fighters in Bartertown, behind the dome. She does not say what for. It is the milk wagon. It is not milk.'),
	(g) => (g.bosses.xenomorph ? null : 'The Black Dwarves have left their own mine. Dwarves! They dug too greedily, and found eggs, and the eggs found them.'),
	(g) => (g.bosses.karen ? null : 'No ship has left Bayside for a month. Something in the harbor wants to speak to somebody. It has eight arms and a white mustache, and it is not milk.'),
	(g) => (g.bosses.trump ? null : 'Somebody has built a wall across the southern road. He says the dragon will pay for it.'),
	(g) => (g.flags.citadel ? null : 'If you want to go up to the Citadel, find Cid. He is in a tavern in Port Nakatomi, and he is suffering.'),
	(g) => (g.hero.level < 4 ? 'You want to fight the dragon? You? Come back when you have done a few other things. She has eaten better people than you, and they had capes.' : null),
	() => 'My cousin says that she is ticklish. My cousin is not with us any more.',
	() => 'Garlic! Everybody knows it. Garlic, or a silver bullet, or is that the other one?',
	() => 'Play her Creed. No living thing can stand it.',
	() => 'There is one scale missing, on the left side. Or was that in a book?',
	() => 'I heard that she can read. Everything that is written about you, she reads it.',
	() => 'She breathes every third time. My brother counted. He only got to three once.',
	() => 'Magic slides off her. Mostly. Like soup off a duck.',
	() => 'When she is hurt she gets faster. That is not fair, is it? I would get slower.',
	() => 'Never laugh at a rabbit. That is all I am going to say.',
	() => 'There is a librarian in Bayside. Nobody has ever beaten her. Nobody has ever been loud twice.',
	() => 'If you see a man in a hockey mask, do not split up. People always split up.',
	() => 'The steam engine? Roll a die. I mean it. That is how they decide.',
	() => 'Do not take a horse into the swamp. Not a horse you like.',
	() => 'I ate an entire wheel of cheese once. This has nothing to do with the dragon. I am just proud of it.',
	() => 'There was a man here with a saxophone. My wife left. She did not leave with him. She just realized some things.',
	() => 'You know what they call a potion in the Citadel? A Royale with health.',
	() => 'I used to be an adventurer like you. Then I took a job in a bank.',
];

// ---------------------------------------------------------------- the town screen

const lookId = (at, n) => `spot.${at}.${n}`;
scene('town', {
	title: (g) => placeById[g.at].name,
	enter: (g) => {
		g.spot = null;
		if (g.site?.length && g.oddAt !== `${g.at}${g.day}`) oddTown(g, random(g));
		g.oddAt = `${g.at}${g.day}`;
	},
	text: (g) => `${placeById[g.at].blurb}${night(g) ? '\n\nIt is dark, and most doors are closed. Somebody opens anyway, because of your face.' : ''}`,
	options: (g) => [
		parcel(g),
		...LOCAL[g.at].spots.map(([, , , , , name], i) => ({ t: name, spot: i + 1, when: () => Boolean(SPOTS[g.at]?.[i + 1]) || VISITS.some((v) => v.at === g.at && v.spot === i + 1 && (!v.when || v.when(g))), do: () => (g.spot = i + 1), to: karlIsHere(g, SPOTS[g.at]?.[i + 1]) ? 'karl.meet' : SCENES[lookId(g.at, i + 1)] ? lookId(g.at, i + 1) : 'spot' })),
		{ t: placeById[g.at].inside ? 'Go back up' : 'Travel', do: () => placeById[g.at].inside && (g.at = placeById[g.at].inside), to: placeById[g.at].inside ? 'town' : 'travel', when: () => !['citadel', 'nublada'].includes(g.at) },
		{ t: 'Rest here for a few hours', note: 'a third of your health and magic back', do: () => ((g.flags.restSpot = g.at), pass(g, 6), health(g, Math.round(figures(g.hero).maxHp / 3)), (g.hero.mp = Math.min(figures(g.hero).maxMp, g.hero.mp + Math.round(figures(g.hero).maxMp / 3)))), to: 'town' },
	],
});

const spotOf = (g) => SPOTS[g.at]?.[g.spot] ?? {};
scene('spot', {
	title: (g) => LOCAL[g.at].spots[g.spot - 1][5],
	enter: (g) => {
		const s = spotOf(g);
		const id = `${g.at}.${g.spot}`;
		if (g.seen[id]) return;
		g.seen[id] = 1;
		if (s.gift) give(g, s.gift);
		if (s.gold) gold(g, s.gold);
		if (s.clue && (!s.clue[2] || s.clue[2] === g.motive)) clue(g, s.clue[0], s.clue[1]);
	},
	text: (g) => {
		const s = spotOf(g);
		const extra = VISITS.filter((v) => v.at === g.at && v.spot === g.spot && v.look && (!v.when || v.when(g))).map((v) => (typeof v.look === 'function' ? v.look(g) : v.look));
		return [typeof s.look === 'function' ? s.look(g) : s.look, ...extra].filter(Boolean).join('\n\n');
	},
	options: (g) => {
		const s = spotOf(g);
		const bed = typeof s.inn === 'function' ? s.inn(g) : s.inn;
		return [
			...VISITS.filter((v) => v.at === g.at && v.spot === g.spot && v.t),
			...(s.more ?? []).map((m) => ({ to: 'spot', ...m })),
			{ t: 'Look at what is for sale', when: () => Boolean(s.shop), to: 'shop' },
			{ t: 'Have your things improved', when: () => Boolean(s.smith), to: 'smith' },
			{ t: 'Read the notice board', when: () => Boolean(s.gossip), to: 'board' },
			{ t: 'Ask around', when: () => Boolean(s.gossip), to: 'gossip' },
			{ t: bed ? 'Sleep here' : 'Sleep here, for free', when: () => s.inn !== undefined, cost: bed ? price(g, bed) : 0, do: (h) => sleep(h), to: 'slept' },
			{ t: 'Leave', to: 'town' },
		];
	},
});
scene('gossip', {
	title: 'Ask around',
	enter: (g) => {
		const said = (g.flags.said ??= []);
		const list = GOSSIP.map((f, i) => [i, f(g)]).filter(([i, t]) => t && !said.includes(i));
		if (!list.length) return void (g.gossip = 'Nobody has anything new to tell you. One man starts again from the beginning.');
		// Useful things first, mostly.
		const useful = list.filter(([i]) => i < 12);
		const [i, t] = pick(g, useful.length && pick(g, [1, 1, 0]) ? useful : list);
		said.push(i);
		g.gossip = `${pick(g, ['A woman with an eye patch leans over.', 'An old man waves you closer.', 'The person next to you talks into their glass.', 'Somebody answers before you have finished the question.', 'A child tells you, for a coin, and then for a second coin.'])}\n\n“${t}”`;
	},
	text: (g) => g.gossip,
	options: [{ t: 'Ask somebody else', to: 'gossip' }, { t: 'That will do', to: 'spot' }],
});
const DREAMS = ['You dream of a mountain that is breathing.', 'You dream that you are late for a test in a school you never went to.', 'You dream of a white cat. She calls you something you have to look up in the morning.', 'You dream of flying. It is lovely, until you see whose claws you are in.', 'You do not dream. The bed is that good.', 'You dream that somebody is reading your story and pressing Enter.', 'You dream of an enormous boulder. It is behind you, and it is in no hurry.', 'You dream of a red goat. He is just standing there. He is writing something down.'];
scene('slept', { title: 'Morning', enter: (g) => g.site?.length && oddNight(g, random(g)), text: (g) => pick(g, DREAMS), options: [{ t: 'Get up', to: 'town' }] });

// ---------------------------------------------------------------- shops

const thing = (id) => ITEMS[id] ?? WEAPONS[id] ?? ARMOR[id];
const fits = (g, id) => !WEAPONS[id]?.for || g.hero.cls === 'ventriloquist' || WEAPONS[id].for.includes(g.hero.cls);
scene('shop', {
	title: 'For sale',
	text: (g) => `${pick(g, ['“Look with your eyes, not with your hands.”', '“Everything you see is for sale. That includes my brother.”', '“No refunds. No reasons. No refunds.”', '“You break it, you are a hero, so I expect that you will break it.”'])}\n\nYou have ${g.hero.gold} gold.`,
	options: (g) => [
		...(spotOf(g).shop ?? []).filter((id) => thing(id) && fits(g, id) && g.hero.weapon.id !== id && g.hero.armor.id !== id).map((id) => ({
			t: thing(id).name,
			note: thing(id).dice ? `${thing(id).dice[0]}d${thing(id).dice[1]} damage. ${thing(id).note ?? ''}` : thing(id).ac ? `armor class ${thing(id).ac}, ${Math.round(thing(id).takes * 100)}% of the damage gets through` : thing(id).note,
			cost: price(g, thing(id).price), do: (h) => give(h, id), to: 'shop',
		})),
		{ t: 'Done', to: 'spot' },
	],
});
export const upgradeCost = (up) => [90, 220, 480][up];
scene('smith', {
	title: 'The smith',
	text: 'The smith walks around you once, sucking air through the teeth. It is the sound of money.\n\nEverything can be improved three times. After that it would just be showing off.',
	options: (g) => [
		...['weapon', 'armor'].map((k) => {
			const mine = g.hero[k];
			const name = (k === 'weapon' ? WEAPONS : ARMOR)[mine.id].name;
			return { t: `${name}: from +${mine.up} to +${mine.up + 1}`, when: () => mine.up < 3, note: k === 'weapon' ? 'hits more often, and harder' : 'harder to hit, and less gets through', cost: price(g, upgradeCost(mine.up) ?? 0), do: () => ((mine.up += 1), pass(g, 4), note(g, `${name} is +${mine.up} now.`, 'good')), to: 'smith' };
		}),
		{ t: 'Done', to: 'spot' },
	],
});

// ---------------------------------------------------------------- travel

scene('travel', {
	title: 'Where to?',
	map: true,
	text: 'You unfold the map. It has been folded wrong by everybody who ever owned it.',
	options: (g) => [
		...destinations(g).map((d) => ({ t: placeById[d.id].name, place: d.id, note: `${d.km} km`, do: () => (g.going = d), to: 'ride' })),
		{ t: 'Stay', to: 'town' },
	],
});
scene('ride', {
	title: (g) => `To ${placeById[g.going.id].name}`,
	text: (g) => `${placeById[g.going.id].blurb}\n\nIt is ${g.going.km} kilometers by road.${g.flags.horse && g.going.id === 'swamp' ? ' Your horse looks at the map, and then at you.' : ''}`,
	options: (g) => [
		...g.going.rides.map((r) => {
			const hours = g.going.km / RIDES[r].speed;
			const days = hours > 10 ? `about ${Math.max(1, Math.round((hours + 9 * Math.floor(hours / 10)) / 24 * 2) / 2)} days` : `about ${Math.max(1, Math.round(hours))} hours`;
			return { t: r === 'horse' && g.flags.horse ? 'On your own horse' : RIDES[r].t, note: `${days}. ${r === 'horse' && g.flags.horse ? 'Free.' : RIDES[r].about}`, cost: fare(g, g.going.km, r), do: () => travel(g, g.going.id, r) };
		}),
		{ t: 'By DeLorean', note: 'where you are going, you do not need roads', when: () => found(g, 'wedontneedroads'), roll: ['speed', 10], do: () => (g.leave = 'roll'), to: 'town', no: 'ride.delorean' },
		{ t: 'Say the magic word', when: () => found(g, 'xyzzy'), to: 'ride.xyzzy' },
		{ t: 'Somewhere else', to: 'travel' },
	],
});
scene('ride.delorean', { title: 'The car', enter: (g) => pass(g, 1), text: (g) => pick(g, ['It is silver, and the doors open like wings, and it does not start. You put your head on the wheel. It starts. It rolls four meters, and stops.', 'Eighty-five. Eighty-six. Eighty-seven. There is a cow on the road. You brake. The cow looks at you as if it had come from the future.', 'It needs one point twenty-one gigawatts. You have a potato, and a great deal of hope.']), options: [{ t: 'Some other way, then', to: 'ride' }] });
scene('ride.xyzzy', {
	title: 'A hollow voice',
	enter: (g) => {
		const list = destinations(g).filter((d) => d.id !== g.going.id && !['crom', 'swamp', 'boathouse'].includes(d.id));
		g.word = !g.flags.xyzzy && list.length ? pick(g, list).id : null;
		g.flags.xyzzy = true;
	},
	text: (g) => (g.word ? 'You say it.\n\nNothing happens.\n\nThen the world turns upside down, once, like a page.' : 'You say it.\n\nNothing happens. “Fool,” says a hollow voice.'),
	options: (g) => [g.word ? { t: `Look around. This is ${placeById[g.word].name}`, do: () => (g.at = g.word), to: 'town' } : { t: 'Some other way, then', to: 'ride' }],
});
void go;
