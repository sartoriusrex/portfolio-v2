// Every town, and what is behind each numbered spot on its map. Quests add
// their own options to a spot with VISITS. A spot is:
//   inn: price        a bed (sleep, heal, save point), and gossip
//   shop: [things]    buys (its own shelf: no two stores in a town have the same), and smith: true upgrades what you have
//   look: 'words'     what you find there; more: options of its own
import { stoneHere } from '../graves.js';
import { byNight, clue, destinations, fare, give, go, gold, health, is, mate, missed, night, note, over, pass, pick, price, rest, RIDES, roadHours, scene, SCENES, sleep, tag, travel, VISITS } from '../game.js';
import { LOCAL } from '../local-maps.js';
import { ARMOR, CLASSES, ITEMS, WEAPONS } from '../rules.js';
import { placeById } from '../world.js';
import { parcel } from './jobs.js';
import { karlIsHere } from './karl.js';
import { found, oddNight, oddTown } from './echoes.js';
import { random } from '../combat.js';

/** The gold is found, and the town was lost anyway: whoever “looked away” on the beach. */
const goondockSold = (g) => g.quests.willy === 'done' && !g.seen['willy.fair'] && !g.flags.goondock;

const TIER2 = ['sai', 'flail', 'wand', 'katana', 'brigandine'];
const TIER3 = ['stiletto', 'censer', 'orb', 'highlander', 'mithril'];

/** @type {Record<string, Record<number, any>>} */
export const SPOTS = {
	hemingway: {
		1: { look: 'The Sun Also Pours has six stools and five regulars. They drink, and they don’t talk about the war, and when you ask which war, they don’t talk about that either.\n\n“You want to know about the dragon,” says the bartender. “A man can be burned but not defeated. That’s what they say. They say it in here, mind you. Out there they’re mostly burned.”', gossip: true },
		2: { shop: ['potion', 'smallpotion', 'glue'], look: 'Santiago hasn’t sold a thing in eighty-four days, and he isn’t worried. He looks at you the way he’d look at a very large fish that swam in on its own.' },
		3: { inn: 12, look: 'The Bell Inn. The bell tolls at ten, and it tolls for you: checkout.' },
		4: { shop: ['soda', 'torch', 'sand'], smith: true, look: 'The mill saws logs, sharpens blades, and gives away cats with six toes. One of them strolls across your hand, so of course you count. Six.' },
		5: { look: (g) => 'You lean over the well. Somebody’s living down there. “It puts the bucket in the basket,” says a voice from below.\n\n' + (g.seen['hemingway.5.paid'] ? 'You’ve already done that. “Thanks again,” says the voice.' : 'So you put the bucket in the basket, because what else are you going to do, and it comes back up with a bottle in it and a note: THANK YOU. MOST PEOPLE JUST SCREAM.'), gift: 'soda' },
		6: { look: 'Three hunters are sitting around a fire that they haven’t lit. Their leader has a very large crossbow and a very small voice.\n\n“There’s something up in the trees that hunts people,” he says. “You never see it. You only see three red dots, and they’re wherever it’s aiming. They were on our friend Blain, and a second later there was no Blain.” He looks up at you. “If you ever see them on you, roll in the mud. It sees heat, and it can’t see you through mud. I’m still finding it in places.”', clue: ['predator', 'Hunters near Hemingway: three red dots in the trees. Whatever it is, it sees heat. Mud helps.'] },
	},
	'double-deuce': {
		1: { look: 'A band is playing behind chicken wire. A bottle flies across the room, hits the wire, and gets a round of applause.\n\nThe guy at the door has a degree in philosophy and somebody else’s tooth stuck in his knuckle. “Three rules,” he says. “One: never underestimate your opponent. Two: take it outside. Three: be nice.”\n\n“And what if somebody isn’t nice?”\n\n“Be nice,” he says, “until it’s time to not be nice.”', gossip: true },
		2: { inn: 15, look: 'A bed, a lamp, and a sheet of house rules, every one of which was clearly written the morning after something happened.' },
		3: { look: 'Your horse is already the most popular person in here. And if you don’t have a horse, well, one of theirs could be yours.', more: [{ t: 'Buy a horse. Yours, for good', cost: (g) => price(g, 220), when: (g) => !g.flags.horse, do: (g) => ((g.flags.horse = true), note(g, 'You own a horse. No more rent, and you can outrun trouble.', 'good')) }] },
		4: { look: (g) => `The tent smells like incense and soup. The fortune teller takes your hand, turns it over, and hands it back to you.\n\n“You’ll go on a long journey,” she says.\n\n“I’m already on it.”\n\n“Then I’m good.” She peers into the ball. “${done2(g)}” And then, very quietly: “Oh. Oh no. That’ll be ten gold.”` },
		5: { look: 'A ring of stones with sand in it, and a few teeth in the sand. A man in very short shorts is waiting for literally anybody.', more: [{ t: 'Fight him, for money. He calls himself the Road House', cost: 20, roll: ['strength', 14], to: 'deuce.win', no: 'deuce.lose', when: (g) => !g.flags.roadhouse }] },
	},
	bartertown: {
		1: { look: 'This is where Bartertown settles its arguments: a big iron dome for fights, with people hanging off the outside of it, chanting. Two men enter, and one man leaves. In the middle, a small man sits on the shoulders of a very large one. Between the two of them they run the town, and between the two of them they have about one good idea a year. The dome was this year’s.', more: [{ t: 'Fight in the dome, against three bandits. Prize: 120 gold', when: (g) => !g.flags.dome, fight: 'bandits', edge: { less: [] }, do: (g) => (g.flags.dome = true), to: 'bartertown.dome', ran: 'town' }] },
		2: { shop: ['potion', 'sixpack', 'flask', 'smoke', 'torch'], look: 'Aunty’s trading house will buy anything, sell it back to you for double, and call that a relationship. She has chain mail, shoulder pads and wonderful legs, and she doesn’t need another hero.\n\n“But I’ll sell to one,” she says.', gossip: true },
		3: { shop: ['soda', 'eyedrops', ...TIER2], smith: true, look: 'Heavy Metal. Even the hammering has a beat. The smith has hair down to the waist and hasn’t heard a word anybody’s said since the last concert.\n\n“WHAT?” says the smith.' },
		4: { inn: 14, look: 'The Wayne’s World Inn is in somebody’s basement, and the couch has a very long history. “Party on,” says the owner. You stand there wondering what to answer, but come on, there’s only one answer.' },
		5: { look: 'The railroad was a gift from the Citadel. It says so on a plaque, and on a second plaque, and also on the bill. The rails go east, right into the mountain, and come out on the other side near Bayside.\n\nThe station master counts on his fingers. All nine of them. “The tunnel opened,” he says, “and a week later the dragon started burning things. I can count. But don’t tell anybody that I told you.”', clue: ['tunnel', 'The station master in Bartertown: the burning began when the Citadel’s railroad tunnel under the Horns was opened.'] },
		6: { look: 'A little old man is selling a little furry thing in a box. It hums. It has enormous ears and enormous eyes, and you want it more than you’ve ever wanted anything in your life.\n\n“With it comes much responsibility,” he says. “I cannot sell it, at any price.” Behind his back, his grandson is holding up five fingers, because HE would sell it to you for five gold.', more: [{ t: 'Say no. Things like this always come with rules, and somebody always breaks them', when: (g) => !g.flags.furry, do: (g) => ((g.flags.furry = true), note(g, 'It waves. You’ll think about it for years.')) }] },
		7: { shop: ['smallpotion', 'bigpotion', 'soda'], look: 'Stay Puft’s sells marshmallows, and potions that taste like marshmallows. “It was the first thing that popped into my head,” says the owner, about the recipe, the shop, and apparently his whole life.' },
	},
	endor: {
		1: { look: 'You climb nine hundred steps, and at the top an elf looks down at you. You’re standing at the same height now, and somehow he’s still looking down.\n\n“We remember when the mountain was quiet,” he says. “She slept there for four hundred years. She snored. We found it soothing. Then somebody woke her up.” He sips his tea. “Dwarves dig. Citadels drill. Princes collect. We only watch. It is much nobler.”', clue: ['slept', 'An elf in Endor Hollow: the dragon slept for four hundred years. Somebody woke her. Dwarves dig, Citadels drill, princes collect.'] },
		2: { look: (g) => `A whole council of small furry people stands up when you come in. Then they catch sight of ${mate(g).name}, gasp, and bow. There’s already a chair waiting, and it’s made of gold.\n\nIt takes you an hour to get your companion back, because there’s singing, and there’s a drum made of helmets, and nobody’s in a hurry. ${mate(g).name} would like to come back sometime.`, gift: 'potion' },
		3: { inn: 10, look: 'The lumberjacks are okay. They sleep all night and they work all day. On Wednesdays they go shopping and have buttered scones for tea. One of them likes to hang around in bars, and this is the bar.', gossip: true },
		4: { smith: true, shop: ['potion', 'bigpotion', 'torch'], look: '“Mind the saw,” says a man, waving at you with what he has left. He’ll sharpen anything.' },
		5: { shop: ['smallpotion', 'soda', 'sand', 'smoke', 'flask'], look: 'The goblin market is mostly stolen goods. One of the goblins shows you a really nice potion, and it looks familiar, so you check your bag, and yes, it’s yours. He gives it back. He’s not even embarrassed.', more: [{ t: 'Buy a “genuine clue” from a goblin', cost: 25, when: (g) => !g.flags.goblinclue, do: (g) => ((g.flags.goblinclue = true), clue(g, 'garlic', 'A goblin swears it: dragons are afraid of garlic. He sells garlic.')) }] },
	},
	zissou: {
		1: { look: (g) => g.quests.shark === 'done' ? 'The Belafonte is a research ship, and for the first time in years nobody on board can tell you what the research is about. Captain Steve is looking at the sea.\n\n“Just looking,” he says.' : 'The Belafonte is a research ship, and the research is about one particular shark. It ate the captain’s best friend.\n\n“What would be the scientific purpose of killing it?” you ask.\n\nCaptain Steve looks out at the sea for a long time. “Revenge,” he says.', more: [{ t: 'Join the crew for a day', when: (g) => !g.flags.beanie, to: 'zissou.crew', do: (g) => pass(g, 12) }] },
		2: { inn: 14, look: 'The Red Beanie Inn hands every guest a little red hat. Up on the roof, a man with a guitar is singing about a starman waiting in the sky, in Portuguese. You don’t understand a word of it, and you’ve never been so sad.', gossip: true },
		3: { shop: ['potion', 'soda', 'glue', 'torch'], look: 'Rods, nets, holes. “The holes are free,” says the owner. “It’s the edge you’re paying for.”' },
		4: { look: (g) => 'The keeper has a book where he writes down everything that passes by. Ships, whales, birds. And twice, in red: HER.\n\n“She came from the south both times,” he says. “From the Horns. ' + (g.motive === 'egg' ? 'And she was carrying something in her front feet, really carefully, the way you’d carry an egg.” He thinks about it. “An empty nest is a terrible thing. Ask any mother.”' : 'And she looked tired.” He thinks about it. “You wouldn’t think you could see that from down here. You can.”'), clue: ['egg', 'The lighthouse keeper of Port Zissou saw the dragon carry something very carefully, as if it were an egg. Now the nest is empty, he thinks.', 'egg'] },
		5: { look: 'Outpost 31 is a wooden hut full of bearded men who don’t trust each other. One of them isn’t human anymore, they say, and nobody knows which one. There’s also a dog. Everybody’s watching the dog, and the dog’s watching everybody.\n\n“We’ve got a blood test,” says a man with a very large hat and a flamethrower. “Only takes a minute.”\n\nYou decide that you don’t have a minute.' },
	},
	goondock: {
		1: { look: 'The restaurant is closed for the season. That’s what the sign says, anyway. But there’s smoke coming out of the chimney, there’s a counterfeit bill under the mat, and behind the door a woman is calling somebody an idiot.' },
		2: { look: (g) => 'An attic full of things that somebody’s dad was keeping for the museum: paintings, maps, a stuffed bear with an opinion. ' + (goondockSold(g) ? 'Down below, the last boxes are going onto the last cart. Somebody has left a can opener on the doorstep.' : g.quests.willy === 'done' ? 'Down below, the whole town is unpacking its boxes again, and nobody can find the can opener.' : 'Down below, the whole town is packing its boxes, because the country club has bought it all. On Monday they’re going to tear it down and turn it into a golf course.') },
		3: { inn: 12, look: 'The Never Say Inn. “Do you have a room?” “We never say,” says the owner, and gives you a key.', gossip: true },
		4: { look: (g) => goondockSold(g) ? 'The man in white shoes is out measuring the main street. “Ninth hole,” he says, very happy, and shakes your hand. You wish he hadn’t.' : g.quests.willy === 'done' ? 'The man in white shoes is gone. He left the model behind. Somebody has put a tiny pirate ship on the ninth hole.' : 'A man in white shoes shows you a model of the town. The town isn’t in it. It’s a very nice golf course, though.\n\n“Unless they come up with the money by Monday,” he laughs. He won’t say which Monday.' },
		5: { shop: ['potion', 'soda', 'smoke', 'glue', 'torch'], smith: true, look: 'A shop full of homemade inventions: shoes that squirt oil, a boxing glove on a spring, a set of teeth on a string. “It’s all been tested,” says the kid behind the counter, who has no eyebrows.' },
		6: { look: 'There’s a cave in the cliff, right at sea level, and it goes in deep, all the way under the restaurant. Every now and then a few bats come out.' },
	},
	boathouse: {
		1: { look: 'Eleven people in matching shirts look at your arm. They see the duck, and they nod. One of them says “Quack”, and it slowly dawns on you that it’s your turn.\n\n“Quack,” you say. You’ve never felt so accepted in your life.' },
		2: { look: 'Six boats, all of them named after ducks, or after whatever a duck might call a boat.' },
		3: { look: 'A ring of rope down by the water. Three of them train here: a very big one, a very fast one, and one who sits on a post and hasn’t said a thing since spring.' },
		4: { inn: 8, look: 'It’s a tattoo parlor, and it has exactly one design: an angry duck. You’re welcome to sleep in the chair. A lot of people have, and that’s how most of them got theirs.' },
	},
	bayside: {
		1: { look: 'Everybody meets at the Max. A blond kid looks straight at you and says “Time out”, and the whole room freezes while he explains, to somebody who isn’t there, exactly what he’s planning to do. Then he says “Time in”, and nobody’s noticed a thing.\n\nYou noticed.', gossip: true, inn: 18 },
		2: { look: 'It’s quiet in the library. Not the quiet of a place where nobody talks, though. It’s the quiet of a place where somebody once did.' },
		3: { shop: ['potion', 'soda', 'antidote'], look: (g) => g.bosses.karen ? 'The biggest fish market on the peninsula is open again, all of it, and it’s so loud that you can’t hear the fish. Nobody has complained about anything all morning. You can tell that they’re still getting used to it.' : 'The biggest fish market on the peninsula has exactly one fish, and it looks embarrassed. The fishermen are sitting on their nets, staring at the pier, and not one of them wants to be asked about it.', gossip: true },
		4: { look: (g) => g.bosses.karen ? 'The long pier.' : 'The long pier. About halfway down it stops being straight, and at the end it stops being a pier. There are things floating in the water: planks, a hat, forty or fifty written complaints.' },
		5: { look: 'The end of the line, and sometimes literally: there’s a locomotive in the pond behind the station.\n\n“The Citadel says it’s safe,” says the woman at the counter. “The Citadel is in the sky.”' },
		6: { shop: ['potion', 'sixpack', 'eyedrops', ...TIER2], smith: true, look: 'A tall, worried man with excellent hair runs the armory, and also the school, and also, he feels, everything. “Hey, hey, hey,” he says. “What is going on here?” You’re buying something. “Oh,” he says. “Good.”' },
		7: { look: 'A small boat with a tired man on it. He’s covered in scars and has a story for each of them, although by now they’ve started to overlap.\n\n“You’re gonna need a bigger one,” he says, before you’ve asked him for anything.' },
	},
	shermer: {
		1: { look: (g) => 'A kitchen table under a lamp, with four chairs, a cardboard screen, and a great many dice in a bowl that was meant for snacks. ' + (g.quests.gang === 'done' && g.flags.billLate ? 'Three of the chairs are taken, and there’s a red jacket on the fourth. Nobody’s playing. They’re keeping it warm for him.' : g.quests.gang === 'done' ? 'All four chairs are taken, everybody’s yelling, and nobody notices you at all.' : 'Behind the screen sits a ten-year-old boy, all alone, doing all the voices.') },
		2: { look: (g) => 'A nice house with ' + (g.flags.dusty ? 'an attic, and for once it’s quiet up there. In' : 'a light on in the attic, and somebody giggling up there. In') + ' the living room, a very large father is sharpening something that’s already sharp.' },
		3: { look: 'It’s Saturday, and five teenagers are sitting in the school library, because they’ve got detention: a brain, an athlete, a basket case, a princess and a criminal. They’re supposed to write an essay about who they think they are.\n\n“You want to help?” whispers the brain through the window. So you write the first two sentences for them, and they’re surprisingly good.', more: [{ t: 'Raise your fist as you walk away', when: (g) => !g.flags.fist, do: (g) => ((g.flags.fist = true), note(g, 'You do. The picture freezes for a moment. It’s perfect.')) }] },
		4: { inn: 14, look: 'The waiter takes you for somebody rich. “You’re Abe Froman?” he says. “The Sausage King?”\n\nYou could say no, but you’re very tired. “Yes,” you say. The bed is excellent.', gossip: true },
		5: { shop: ['potion', 'smallpotion', 'sixpack', 'eyedrops'], look: 'A windmill, and behind it, under a sheet, a red cart with a leaping horse on it. A boy is sitting next to it with his head in his hands. “It’s my dad’s,” he says. “We took it out for the day, and he counts the miles. So we ran it backwards, to take them off again. It didn’t work.”' },
	},
	nakatomi: {
		1: { look: 'Forty floors of glass. Nobody’s ever built anything that high. On the steps sits a guard with no shoes, picking something out of his foot.\n\n“Nine million gold to build that,” he says, “and not one pair of shoes in my size.” He shakes his head. “Welcome to the party, pal.”' },
		2: { shop: ['smallpotion', 'antidote', 'feather'], look: 'A pet shop. “This parrot is resting,” says the owner, before you’ve even looked at the parrot.' },
		3: { shop: ['potion', 'bigpotion', 'soda', 'torch', 'glue', 'brigandine'], look: 'The general store has everything, plus a man who yells the price of it right in your face. “POTIONS! LOVELY POTIONS! NOT EVEN SINGED!”' },
		4: { inn: 16, look: 'The Lazy Duck. The innkeeper has slept through two fires, a siege and most of his marriage. There’s exactly one word that wakes him up, and the word is “rats”.', gossip: true },
		5: { look: 'The Champagne Supernova is dark, warm, and full of people who aren’t listening to the band. The band is four brothers, two of whom aren’t speaking to each other, and they know one song. They’re playing it right now. They also just played it.\n\n“Anyway,” says the singer, “here’s another one,” and it’s the same one.', gossip: true },
		6: { shop: ['potion', 'antidote', 'eyedrops'], look: 'Fish, ice, yelling. A man with four long scratches down his nose is telling anybody who’ll listen about a fluffy light brown and black cat with a very bad mouth.' },
		7: { look: 'The mayor has a chain, a cough and a statement. The statement is that everything’s under control. Something falls down behind him.' },
		8: { shop: ['soda', 'smoke', 'flask', ...TIER2], smith: true, look: 'Mace the Nation sells weapons on Sundays, too, in between the arguments. The smith asks you where you stand on dragons. You’re against. “Thank you,” he says. “We’ll be right back.”' },
		9: { look: 'There are boats north to Bayside, although these days they sneak in at the back, and boats south to Kapa. Nobody sails any further south than that. “The sea’s cursed down there,” says a sailor. “It’s purple. Nothing good is purple.”' },
		10: { look: 'An iron grate. What comes up through it is warm air, a smell, and a lot of tiny voices that sound like they’re holding a meeting.' },
	},
	kapa: {
		1: { inn: 13, look: 'The Kokomo. You get there fast, and then you take it slow. Four old men with a guitar will recite an entire list of islands at you if nobody stops them.', gossip: true },
		2: { shop: ['potion', 'sand', 'eyedrops'], look: '“I am not a crook,” says the man who rents out the boards. He’s got a rubber mask pushed up on his forehead, like sunglasses.' },
		3: { shop: ['smallpotion', 'bigpotion', 'soda', ...TIER2], smith: true, look: 'Shave ice on the left, knives on the right. It’s the same machine.' },
		4: { look: (g) => (g.start === 'kapa' ? 'Only the mast still sticks out of the water. There’s a bird on it, looking at you as if you should have done something. Maybe you should have.' : 'A burned mast is sticking up out of the shallows. “Iron for the Citadel,” says a boy. “She let the fishing boats go by.”'), clue: ['pattern', 'The burned ship at Kapa carried iron for the Citadel. The dragon let the fishing boats go by. She doesn’t burn at random.'] },
		5: { look: (g) => (g.flags.volleyball ? 'This is where you found the volleyball. He looks at the sand for a while, and you give him a moment.' : 'There’s a round print in the sand, about as big as a volleyball, as if one had been lying here for years, waiting for somebody to talk to.') },
		6: { look: 'The harbor master has a chart on the wall, and somebody has cut the south out of it with scissors. “You don’t need that part,” he says.' },
	},
	bodhi: {
		1: { look: 'You can see the villa from anywhere on the beach, and that’s the whole point of it. It has gold taps, gold doors, and a gold dog that turns out to be a regular dog, and not happy about it.' },
		2: { look: 'A stage in the sand, with roses, and then a lot more roses, and a railing for somebody important to lean on.' },
		3: { look: 'A table forty meters long. You have a look at the menu. It’s pork, and pork, and a little sign that says PLEASE DO NOT MENTION THE PORK.' },
		4: { look: (g) => (g.flags.bodhi ? '“Brother!” says Bodhi. Behind him, four rubber masks are hanging on the line to dry. He sees you looking. “Theater,” he says.' : 'A man with sun-bleached hair is waxing a board. Behind him, four rubber masks are hanging on the line to dry. “Theater,” he says, although you hadn’t asked.'), more: [{ t: 'Paddle out with him', roll: ['dexterity', 13], when: (g) => !g.flags.bodhi, do: (g) => ((g.flags.bodhi = true), note(g, 'Bodhi owes you one boat ride, no questions asked.', 'good')), no: 'bodhi.fail' }] },
		5: { inn: 14, look: 'The Fifty-Year Storm. You’ll want to be far away when it hits. Everybody else in here is waiting for it.', gossip: true },
	},
	'stars-hollow': {
		1: { look: 'The gazebo is all decorated for a festival. It’s always decorated for a festival. A man in a cardigan reads you the rules, all nineteen of them, without once stopping to breathe.' },
		2: { shop: ['smallpotion', 'soda', 'sixpack'], look: 'A man in a backwards cap puts a cup in front of you before you’ve even sat down. At the counter, a mother and daughter are having three conversations at once. You catch about one word in five, and it’s always “pie”.', gossip: true },
		3: { inn: 14, look: 'The Dragonfly Inn. There’s garlic on the door, garlic on the window, and garlic in the soup, although the soup is a coincidence.' },
		4: { look: (g) => g.flags.miri ? 'The bell hasn’t rung in days. The priest is asleep in the front row with his mouth open, and all around him the furniture is extremely blessed.' : 'The bell rings whenever she comes, and it’s rung every night for a month. The priest hasn’t slept, and he’s started blessing the furniture.' },
		5: { look: (g) => g.flags.miri === 'saved' ? 'A small house at the edge of the village, with all of its curtains open. Somebody’s humming in there, and there’s a very fresh painting of the sun in the window.' : g.flags.miri ? 'A small house at the edge of the village with its curtains closed. There’s no light on behind them.' : 'A small house at the edge of the village with its curtains closed. There’s a light on behind them, and somebody’s humming.' },
		6: { shop: ['potion', 'antidote', 'eyedrops', 'torch', ...TIER2], look: 'Doose’s Market sells groceries and remarks. You get one of each.' },
	},
	'santa-casper': {
		1: { look: (g) => (g.flags.casper === 'saved' ? 'The tower has a new door in its side, exactly the shape of your boot. They’ve even put up a little sign.' : 'The tower is black on one side. They’re painting it, but the painter only has red.') },
		2: { look: (g) => 'The boardwalk creaks. There’s a carousel, and a stand that sells rice (for a second you could’ve sworn it was maggots), and down at the far end there’s a crowd.\n\n' + (g.start === 'santa-casper' ? 'He’s still playing. He was playing when you left. ' : 'In the middle of it stands a man with a great many muscles and no shirt, and he’s playing the saxophone. ') + 'Maybe he doesn’t know how to stop, or maybe nobody wants him to.', more: [{ t: 'Listen for a while', when: (g) => !g.flags.sax, do: (g) => ((g.flags.sax = true), (g.hero.stats.charm += 1), note(g, 'Charm +1. Nobody can say why.', 'good')) }] },
		3: { shop: ['potion', 'smoke', 'torch', ...TIER2], smith: true, look: 'Two very serious boys in headbands run the comic book store. “Read this,” says one of them. It’s a comic about vampires. “Think of it as a survival manual,” says the other. “There’s our number on the back. Pray that you never need to call us.”' },
		4: { inn: (g) => (g.flags.casper === 'saved' ? 0 : 13), look: 'Hotel Desert California. Mirrors on the ceiling, pink wine on ice. Such a lovely place. You ask what time breakfast is, and everybody laughs.', gossip: true },
		5: { shop: ['smallpotion', 'soda', 'antidote', 'sand'], look: 'Every customer gets a seismograph. “Running is bad,” says the owner. “Walking is bad. Pogo sticks: very bad.”' },
	},
	citadel: {
		1: { look: 'Engineers are running up and down the stairs with rolls of paper. Nobody here walks. On the wall there’s a drawing of the mountain, and through the mountain, in red, goes a straight line.' },
		2: { look: (g) => 'Skynet Steamworks. “It learns,” says the guide proudly, in front of a machine with one red eye. “What could go wrong?”\n\nThe machine looks at your boots, your coat, and ' + (g.flags.horse ? 'the horse hair on your sleeve' : 'your walking stick') + ', in that order.' },
		3: { shop: ['mithril', 'brigandine'], smith: true, look: 'Mithril & Lace. A salesman holds a shirt up against you. It doesn’t weigh a thing. The price does.' },
		4: { shop: ['musket', 'smoke', 'eyedrops'], look: 'A little man with a scar and a very big desk sells primitive guns. There’s a sign by the door: THIS SHOP HAS WORKED [ 0 ] DAYS WITHOUT LOSING A FINGER.\n\n“Say hello,” he says, and lays it on the desk. “On a one, two, three or four, it says hello to you.”' },
		5: { shop: ['stiletto', 'censer', 'orb', 'highlander'], smith: true, look: 'There Can Be Only One. One of each, that is. The owner has a Scottish accent, a Spanish name and an Egyptian passport. “I’m immortal,” he says, “in moderation.”' },
		6: { inn: 40, shop: ['potion', 'bigpotion', 'soda', 'feather'], look: 'Cloud Nine. All of the rooms have a view. The ones on the edge have a little too much of it.', gossip: true },
		7: { look: 'The airship creaks on its ropes. Cid is up on deck with a mug of tea, a cigarette and a list of everything that’s wrong with it. He’s very fond of that list.' },
	},
	crom: {
		1: { look: 'A gate between two pillars, and there’s fire burning on both of them, without any wood.' },
		2: { inn: 25, shop: ['potion', 'bigpotion', 'soda', 'feather', 'flask'], smith: true, look: 'The last camp. One tent, one fire, one dwarf with a sled. “Every evening I go up and collect whoever has lost to her,” he says. Then he looks at the sled, and then he measures you with his eyes.' },
		3: { look: 'There are hundreds of swords stuck in the rock, because everybody who went up left one here for luck. So you do the math: how many swords, versus how many people you’ve ever heard of coming back down.\n\nGOOD LUCK, somebody has scratched into the stone. Somebody else has crossed out the GOOD.' },
		4: { look: (g) => `A round hole goes straight through the mountain, and it smells like coal. It’s the Citadel’s railroad tunnel. In the rock next to it there are claw marks, each one as long as you are.${g.flags.tunnel === 'closed' ? ' No train has come through since you had it closed. It’s so quiet that you can hear the snow.' : ' Something very large has been scratching at it, and you can think of exactly one candidate. The tunnel didn’t budge. It was built too well.'}`, clue: ['tunnel2', 'Claw marks around the railroad tunnel under Crom’s Peak. The dragon has been here, and she wasn’t knocking.'] },
	},
	swamp: {
		1: { look: 'The hill opens one eye.\n\n“We don’t care,” it says. It’s a turtle, a very old one, and it says “we” because it’s gone without company for so long that it’s turned into some.\n\n“Do you know anything about the dragon?”\n\n“We know everything about the dragon,” says Morla. “We don’t even care whether or not we care.” Then it sneezes, and you land eleven meters away.' },
		2: { look: 'They glow. They hum, too, if you hold your ear up close. Somebody has put a little fence around them, and a sign with a drawing of a goat, and the goat isn’t smiling.' },
		3: { look: (g) => (g.flags.artax ? 'There’s a new name on the stone.' : 'A stone with a name on it. Somebody still brings flowers. Your horse, if you have one, looks at it for a long time.') },
		4: { inn: 0, look: '“Tired, you are,” says the little green man in the hut. “Sleep, you must. Root soup, there is.” The soup is terrible, and you sleep like a rock.\n\nIn the morning he’s standing on your chest. “Try not,” he says. “Do.”', gossip: true },
	},
	nublada: {
		1: { look: 'The dock. A carriage without any horses is hanging over the edge of it. There’s a can of shaving cream on the seat, and it has a false bottom, and under that there’s room for ten little glass tubes. So somebody was trying to steal something. He didn’t make it to the boat.' },
		2: { look: 'A gate, twenty meters high, with torches. What have they got in there? The closer you get, the less you really want to know.' },
		3: { inn: 0, look: 'The bones of the biggest animal that ever lived are hanging from the ceiling. Dessert’s still on the table underneath. Somebody spared no expense, and then got up and left in the middle of the Jell-O.', gift: 'potion' },
		4: { look: 'A concrete shed. There’s a big switch, a lot of little switches, and an arm. Just the arm.' },
		5: { look: 'A fence. Very high, very electric, very broken.' },
		6: { look: 'A footprint you could take a bath in. There’s water in it, and the water’s trembling, in rings, at regular intervals. Then it stops, and somehow that’s worse.' },
	},
	'black-mines': {
		1: { look: (g) => `SPEAK, FRIEND, says the door, AND WIPE YOUR FEET. ${g.bosses.xenomorph ? 'The dwarves have moved back in. Just getting the wardrobe down there took them a week.' : 'The dwarves are camping out in the snow, with all of their furniture.'}`, gossip: true, inn: 12, shop: ['potion', 'soda', 'torch'] },
		2: { look: (g) => 'The main shaft. You drop a stone and count to nine. ' + (g.bosses.xenomorph ? 'Then a dwarf yells at you.' : 'Then something throws it back up, and then, from very far down, there are drums.') },
		3: { look: 'Eighty beds, all of them made, because dwarves always make their beds. One of them has a hole burned through it, and through the floor, and through the floor below that.' },
		4: { look: 'The air vents are just wide enough for one person, on their stomach, who has made a number of bad decisions.' },
		7: { look: (g) => (g.bosses.xenomorph ? 'The paymaster is still locked in. “Is it gone?” It’s gone. “That’s exactly what it would say,” says the paymaster.' + (g.seen['black-mines.7.paid'] ? '' : ' He pushes a purse under the door, just in case it takes money.') : 'The paymaster has locked himself in. “Is it gone?” It isn’t. “Then I’m not here.” ' + (g.seen['black-mines.7.paid'] ? 'He pushes a note under the door. It says NO.' : 'He pushes a purse under the door so that you’ll go away.')), gold: 70 },
	},
	'golden-mines': {
		1: { look: 'The gate is gilded. “It’s GOLD,” says the guard. You scratch at it with a fingernail, and you’re asked to step away from the gate.', gossip: true },
		2: { look: 'The dwarves weigh everything in here and stick a label on it with the result. By the time you leave, you’ve got one on your back, too.' },
		3: { look: 'A cart on rails, a very steep hole, and a sign: YOU MUST BE THIS TALL. All of the dwarves are this tall. You’re much too tall.', more: [{ t: 'Ride it anyway', roll: ['dexterity', 13], to: 'golden.cart', no: 'golden.crash', when: (g) => !g.flags.cart }] },
		4: { look: 'The smelter: a whole lake of gold, bubbling away. It’s the most beautiful thing you’ve ever been told to stay away from. “Nothing survives that,” says the foreman. “We dropped a safe in there once. We miss that safe.”' },
		6: { inn: 16, shop: ['potion', 'antidote', 'sixpack', 'torch', ...TIER2], smith: true, look: 'The Heigh-Ho Inn has seven beds, and all of them are short, and all of them have a name on them. Tonight you’re Grumpy.' },
	},
};
void TIER3, health, is, ARMOR, CLASSES;
const done2 = (g) => pick(g, ['I see fire. I see a cat. The cat is... swearing.', 'Somebody’s going to offer you gold. Somebody else is going to want it back.', 'You’ll meet a rabbit. Don’t laugh.', 'I see a duck. It’s on your arm. You’re not happy about it.', 'I see you, in front of a door, with one key too few.', 'You’ll be asked to dance in front of strangers. Say yes.']);

scene('deuce.win', { enter: (g) => ((g.flags.roadhouse = true), gold(g, 90)), text: 'He’s very strong, but you’re very annoyed, and it turns out that that’s a kind of strength, too.\n\nHe hands you your winnings himself and shakes your hand with the one that still works. “Pain don’t hurt,” he says. You both know that it does.', options: [{ t: 'Bow to the crowd', to: 'town' }] });
scene('deuce.lose', { enter: (g) => health(g, -15), text: 'You learn a lot about sand, and you learn all of it from below.', options: [{ t: 'Take it outside. You’re outside. Take it inside', to: 'town' }] });
scene('bartertown.dome', { enter: (g) => gold(g, 120), text: 'Two men entered. Okay, it was three, and they were bandits, and you’d brought a friend, but nobody here can count, and the crowd goes wild.\n\n“Who runs Bartertown?” yells the small man.\n\nNobody’s really sure anymore.', options: [{ t: 'Leave. That’s the rule', to: 'town' }] });
scene('zissou.crew', { enter: (g) => ((g.flags.beanie = true), gold(g, 40), (g.hero.stats.constitution += 1), note(g, 'Constitution +1.', 'good')), text: 'You get a red hat, a light blue uniform, and a job, and the job is to stand next to the captain and look at the sea. By noon you’ve pulled up forty nets, and the shark isn’t in any of them.\n\nThat evening it swims right underneath the ship. It’s enormous, and spotted, and it glows, and nobody says a word. “It’s bigger than last time,” says the captain, very quietly, and he goes to bed without his dinner.', options: [{ t: 'Keep the hat', to: 'town' }] });
scene('bodhi.fail', { enter: (g) => health(g, -8), text: '“You’ll get there,” says Bodhi, pulling you out by one foot. “It’s a state of mind.” Your state of mind is wet.', options: [{ t: 'Cough', to: 'town' }] });
scene('golden.cart', { enter: (g) => ((g.flags.cart = true), gold(g, 110)), text: 'Left! Right! Lean! You duck under a beam, you jump over a gap, and you land on the exact same rails, which is either a miracle or an animation.\n\nAt the bottom there’s a vein of gold that no dwarf has ever reached, because they were all this tall. You stuff your pockets.', options: [{ t: 'Climb out, and never do that again', to: 'town' }] });
scene('golden.crash', { enter: (g) => ((g.flags.cart = true), health(g, -20)), text: 'Left! Right! Le—\n\nThe dwarves give you a label, too. It says how fast you were going.', options: [{ t: 'Peel yourself off', to: 'town' }] });

// ---------------------------------------------------------------- gossip: hints, jokes, and lies

/** A rumor the dragon's peak asks about later (g.flags.said has its id). */
const rumor = (id, text) => Object.assign(() => text, { id });
// The ones that look at the game (g) are the useful ones.
const GOSSIP = [
	(g) => (g.quests.fire ? null : 'The old town of Port Nakatomi is burning. They need everybody they can get, and the mayor pays well. But once you’ve been there, don’t wait around with it. That fire won’t.'),
	(g) => (over(g, 'fire') && !g.quests.donut ? 'The innkeeper in Port Nakatomi has lost his cat, and now the rats have found out.' : null),
	(g) => (g.quests.miri ? null : 'Nobody sleeps anymore in Stars Hollow, down on the plains. Something’s biting people. It apologizes afterwards.'),
	(g) => (g.quests.wedding ? null : 'Prince Mastro is getting married at Bodhi Beach. He’s got the face of a pig and the manners of a worse pig, and he’s looking for a singer. He pays a fortune, if you don’t keep him waiting.'),
	(g) => (g.quests.gang ? null : 'There’s a boy in Shermer who plays games with dice, all by himself. His friends went out and never came home.'),
	(g) => (g.quests.willy ? null : 'They say Two-Eyed Willy hid his treasure under Goondock Cove. They say it every year. You’d think somebody would go look.'),
	(g) => (g.quests.mango ? null : 'East of Kapa there’s an island that isn’t on any of the maps. Somebody was breeding something out there. Very expensive fences.'),
	(g) => (g.quests.boys ? null : 'People go missing in Santa Casper. The two brothers with the comic book store know who’s doing it, but they’re fourteen, so nobody’s asked them.'),
	(g) => (g.flags.nightshift ? null : 'The night shift of the Black Dwarves had the best armor in the country. Then one day they came up without it. It’s still down there, in the tunnel without lamps. Take a torch, or two.'),
	(g) => (g.bosses.mosk ? null : 'Somebody’s giving speeches under the Golden Mines at night, and nobody’s there to hear them. My cousin went to look. You need a torch, and even that goes out right before the end, and then you’ve only got your ears. He says the man down there is swimming in gold.'),
	(g) => (g.quests.shark ? null : 'There’s a captain in Port Zissou who’s looking for one particular fish. Six of his people have already gone home. He pays in hats.'),
	(g) => (g.quests.trees ? null : 'The lumberjacks in Endor Hollow have boarded up their windows. They say the forest is hitting back.'),
	(g) => (g.quests.road ? null : 'There’s a woman with an iron arm in Bartertown, behind the dome, and she’s looking for fighters. She won’t say what for. It’s got something to do with her milk wagon, and there isn’t any milk in it.'),
	(g) => (g.bosses.xenomorph ? null : 'The Black Dwarves have walked out of their own mine. Dwarves! They dug too greedily, and they found eggs, and then the eggs found them.'),
	(g) => (g.bosses.karen ? null : 'No fishing boat has gone out of Bayside in a month, and the ferry sneaks in at the back, with its lamps off. There’s something in the harbor that wants to speak to somebody. It has eight arms and a white mustache, and it keeps asking for the manager.'),
	(g) => (g.bosses.trump ? null : 'Somebody’s built a wall across the southern road. He says the dragon’s going to pay for it.'),
	(g) => (g.flags.citadel ? null : 'If you want to get up to the Citadel, find Cid. He’s in a tavern in Port Nakatomi, and he’s suffering.'),
	(g) => (g.hero.level < 4 ? 'You want to fight the dragon? You? Come back when you’ve done a few other things. She’s eaten better people than you, and they had capes.' : null),
	rumor('tickle', 'My cousin says that the dragon is ticklish. My cousin is no longer with us.'),
	rumor('garlic', 'Garlic! Everybody knows that dragons hate garlic. Or was that vampires?'),
	rumor('creed', 'You want to get rid of the dragon? Play her a song by Creed. No living thing can stand it.'),
	rumor('scale', 'The dragon has one scale missing, on the left side. That’s where you have to hit her. Or did I read that in a book?'),
	() => 'I heard the dragon can read. Anything anybody writes about you, she reads it.',
	() => 'The dragon breathes fire every third turn. My brother counted. He only ever got to three once.',
	() => 'Magic slides right off the dragon. Mostly. Like soup off a duck.',
	() => 'When the dragon is hurt, she gets faster. How is that fair? I’d get slower.',
	() => 'Never laugh at a rabbit. That’s all I’m going to say.',
	() => 'There’s a librarian in Bayside. Nobody’s ever beaten her, and nobody’s ever been loud twice.',
	() => 'If you see a guy in a hockey mask, don’t split up. People always split up.',
	() => 'You want to take the train? They roll a die to decide how fast it goes. No, I’m serious.',
	() => 'Don’t take a horse into the swamp. Not a horse you like, anyway.',
	() => 'I ate an entire wheel of cheese once. It has nothing to do with the dragon. I’m just really proud of it.',
	() => 'There was a man here with a saxophone, and then my wife left. Not with him. She just realized some things.',
	() => 'You know what they call a potion up in the Citadel? A Royale with health.',
	() => 'I used to be an adventurer like you. Then I took a job at a bank.',
	// New ones go at the end: a saved game remembers the ones it has heard by their place in this list.
	() => 'I went to school with a boy called Kevin. He ate a whole box of crayons, and he got sick, and the next day he ate another one. He runs a kitchen now. Good for Kevin.',
	() => 'We went around the table once: who’d you spend one more night with, if you could pick anybody? One man said his wife. She’d passed away. It got very quiet. And then a voice in the back says, ‘I also choose this guy’s dead wife.’',
	() => 'I had some brownies before dinner with my wife’s parents. Special ones. I thought they weren’t working, so I had the rest. Her father asked me a question. I think that was an hour ago. They’re both still looking at me.',
	() => 'My sister’s a nurse. They opened a man up once, and she says it smelled like the swamps of Dagobah. They all put peppermint oil in their masks. Now she can’t eat peppermint, either.',
	() => 'I was twenty-two when I found out that not every family has a poop knife. Ours hung in the laundry room. I asked a friend if I could borrow his. We don’t talk anymore.',
];

// ---------------------------------------------------------------- the town screen

const lookId = (at, n) => `spot.${at}.${n}`;
/** What a place is like once its story is over; before that, the map's own line. */
const AFTER = {
	goondock: (g) => g.quests.willy === 'done' && (goondockSold(g) ? 'Almost a golf course. They’ve already put up the little flags.' : 'Not a golf course. Nobody’s going to mow anything.'),
	'stars-hollow': (g) => (g.flags.miri === 'saved' ? 'Everybody talks very fast, and everybody sleeps like a baby.' : g.flags.miri === 'killed' && 'Everybody sleeps again. It’s very quiet.'),
	nakatomi: (g) => (missed(g, 'fire') ? 'The city. A very tall tower, with a black field around it where the old town used to be.' : g.quests.fire !== 'done' && 'The city. The old town is burning around a very tall tower.'),
};
const blurb = (g, id) => AFTER[id]?.(g) || placeById[id].blurb;
const settled = (g) => ['town', 'city', 'village', 'inn'].includes(placeById[g.at].kind);
scene('town', {
	title: (g) => placeById[g.at].name,
	enter: (g) => {
		g.spot = null;
		if (g.site?.length && settled(g) && g.oddAt !== `${g.at}${g.day}`) oddTown(g, random(g));
		g.oddAt = `${g.at}${g.day}`;
	},
	text: (g) => `${blurb(g, g.at)}${night(g) && settled(g) ? '\n\nIt’s dark out, and most of the doors are closed. Somebody opens up for you anyway, because of your face.' : ''}`,
	options: (g) => [
		parcel(g),
		...LOCAL[g.at].spots.map(([, , , , , name], i) => ({ t: name, spot: i + 1, when: () => Boolean(SPOTS[g.at]?.[i + 1]) || VISITS.some((v) => v.at === g.at && v.spot === i + 1 && (!v.when || v.when(g))), do: () => (g.spot = i + 1), to: karlIsHere(g, SPOTS[g.at]?.[i + 1]) ? 'karl.meet' : SCENES[lookId(g.at, i + 1)] ? lookId(g.at, i + 1) : g.flags.paddle === 'waiting' && SPOTS[g.at]?.[i + 1]?.inn !== undefined ? 'paddle.find' : 'spot' })),
		{ t: placeById[g.at].inside ? 'Go back up' : 'Travel', do: () => placeById[g.at].inside && (g.at = placeById[g.at].inside), to: placeById[g.at].inside ? 'town' : 'travel', when: () => !['citadel', 'nublada'].includes(g.at) },
		{ t: () => `Stop at the grave of ${stoneHere(g)?.name ?? 'somebody'}`, when: () => Boolean(stoneHere(g)), do: () => (g.grave = stoneHere(g)), to: 'grave' },
		{ t: 'Rest here for a few hours', note: 'a third of your health and magic back', do: () => ((g.flags.restSpot = g.at), pass(g, 6), rest(g, 1 / 3), note(g, 'A third of your health and magic is back.', 'good')), to: 'town' },
	],
});

const spotOf = (g) => SPOTS[g.at]?.[g.spot] ?? {};
scene('spot', {
	title: (g) => LOCAL[g.at].spots[g.spot - 1][5],
	enter: (g) => {
		const s = spotOf(g);
		const id = `${g.at}.${g.spot}`;
		if (g.seen[id]) return void (g.seen[`${id}.paid`] = 1);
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
			{ t: 'Go back to the table tennis table', when: () => g.flags.paddle === `${g.at}.${g.spot}`, to: 'paddle.find' },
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
		const list = GOSSIP.map((f, i) => [f.id ?? i, f(g), f.length > 0]).filter(([i, t]) => t && !said.includes(i));
		if (!list.length) return void (g.gossip = 'Nobody has anything new to tell you. One man just starts over from the beginning.');
		// Useful things first, mostly.
		const useful = list.filter(([, , known]) => known);
		const [i, t] = pick(g, useful.length && pick(g, [1, 1, 0]) ? useful : list);
		said.push(i);
		g.gossip = `${pick(g, ['A woman with an eye patch leans in.', 'An old man waves you closer.', 'The person next to you mumbles into their glass.', 'Somebody answers before you’ve finished the question.', 'A kid tells you, for a coin, and then for a second coin.'])}\n\n“${t}”`;
	},
	text: (g) => g.gossip,
	options: [{ t: 'Ask somebody else', to: 'gossip' }, { t: 'That’ll do', to: 'spot' }],
});
const DREAMS = ['You dream about a mountain, and the mountain is breathing.', 'You dream that you’re late for a test at a school you never went to.', 'You dream about a cat with a tiara. She calls you something that you have to look up in the morning.', 'You dream that you’re flying, and it’s lovely, right up until you see whose claws you’re in.', 'You don’t dream at all. The bed is that good.', 'You dream that somebody is reading your story and pressing Enter.', 'You dream about an enormous boulder. It’s right behind you, and it’s in no hurry.', 'You dream about a red goat. He’s just standing there, writing something down.'];
scene('slept', { title: 'Morning', enter: (g) => g.site?.length && settled(g) && oddNight(g, random(g)), text: (g) => pick(g, DREAMS), options: [{ t: 'Get up', to: 'town' }] });

// ---------------------------------------------------------------- shops

const thing = (id) => ITEMS[id] ?? WEAPONS[id] ?? ARMOR[id];
const fits = (g, id) => !WEAPONS[id]?.for || g.hero.cls === 'ventriloquist' || WEAPONS[id].for.includes(g.hero.cls);
scene('shop', {
	title: 'For sale',
	text: (g) => `${pick(g, ['“Look with your eyes, not with your hands.”', '“Everything you see is for sale. That includes my brother.”', '“No refunds. No reasons. No refunds.”', '“You break it, you’re a hero, so I’m kind of expecting you to break it.”'])}\n\nYou have ${g.hero.gold} gold.`,
	options: (g) => [
		...(spotOf(g).shop ?? []).filter((id) => thing(id) && fits(g, id) && g.hero.weapon.id !== id && g.hero.armor.id !== id).map((id) => ({
			t: thing(id).name,
			note: thing(id).dice ? `${thing(id).dice[0]}d${thing(id).dice[1]} damage. ${thing(id).note ?? ''}` : thing(id).ac ? `armor class ${thing(id).ac}, ${Math.round(thing(id).takes * 100)}% of the damage gets through` : thing(id).note,
			cost: tag(g, id, thing(id).price), do: (h) => give(h, id), to: 'shop',
		})),
		{ t: 'Done', to: 'spot' },
	],
});
export const upgradeCost = (up) => [90, 220, 480][up];
scene('smith', {
	title: 'The smith',
	text: 'The smith walks around you once, sucking air through their teeth. That’s the sound of money.\n\nAnything can be improved three times. After that you’d just be showing off.',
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
	text: 'You unfold the map, which has been folded wrong by everybody who ever owned it.',
	options: (g) => [
		...destinations(g).map((d) => ({ t: placeById[d.id].name, place: d.id, note: `${d.km} km`, do: () => (g.going = d), to: 'ride' })),
		{ t: 'Stay', to: 'town' },
	],
});
scene('ride', {
	title: (g) => `To ${placeById[g.going.id].name}`,
	text: (g) => `${blurb(g, g.going.id)}\n\nIt’s ${g.going.km} kilometers by road.${g.flags.horse && g.going.id === 'swamp' ? ' Your horse looks at the map, and then it looks at you.' : ''}${night(g) ? '\n\nIt’s night, and that’s when the bandits work. You could sleep somewhere first, and leave in the morning.' : g.hour >= 16 ? '\n\nIt’ll be dark soon, and that’s when the bandits work.' : ''}`,
	options: (g) => [
		...g.going.rides.map((r) => {
			const hours = roadHours(g, g.going.km, r);
			const days = hours > 10 ? `about ${Math.max(1, Math.round((hours + 9 * Math.floor(hours / 10)) / 24 * 2) / 2)} days` : `about ${Math.max(1, Math.round(hours))} hours`;
			return { t: r === 'horse' && g.flags.horse ? 'On your own horse' : RIDES[r].t, note: `${days}. ${r === 'horse' && g.flags.horse ? 'Free.' : RIDES[r].about}${byNight(g, g.going.km, r) ? ' Partly at night.' : ''}`, cost: fare(g, g.going.km, r), do: () => travel(g, g.going.id, r) };
		}),
		{ t: 'By DeLorean', note: 'where you’re going, you don’t need roads', when: () => found(g, 'wedontneedroads'), roll: ['speed', 10], do: () => (g.leave = 'roll'), to: 'town', no: 'ride.delorean' },
		{ t: 'Say the magic word', when: () => found(g, 'xyzzy'), to: 'ride.xyzzy' },
		{ t: 'Somewhere else', to: 'travel' },
	],
});
scene('ride.delorean', { title: 'The car', enter: (g) => pass(g, 1), text: (g) => pick(g, ['It’s silver, and the doors open like wings, and it won’t start. You put your head down on the wheel, and it starts! It rolls four whole meters, and then it stops.', 'Eighty-five. Eighty-six. Eighty-seven. There’s a cow in the road, so you hit the brakes, and the cow looks at you as if you’d just arrived from the future.', 'It needs one point twenty-one gigawatts. You have a potato, and a great deal of hope.']), options: [{ t: 'Some other way, then', to: 'ride' }] });
scene('ride.xyzzy', {
	title: 'A hollow voice',
	enter: (g) => {
		const list = destinations(g).filter((d) => d.id !== g.going.id && !['crom', 'swamp', 'boathouse'].includes(d.id));
		g.word = !g.flags.xyzzy && list.length ? pick(g, list).id : null;
		g.flags.xyzzy = true;
	},
	text: (g) => (g.word ? 'You say it.\n\nNothing happens.\n\nThen the whole world flips upside down, just once, like a page.' : 'You say it.\n\nNothing happens. “Fool,” says a hollow voice.'),
	options: (g) => [g.word ? { t: `Look around. This is ${placeById[g.word].name}`, do: () => (g.at = g.word), to: 'town' } : { t: 'Some other way, then', to: 'ride' }],
});
void go;
