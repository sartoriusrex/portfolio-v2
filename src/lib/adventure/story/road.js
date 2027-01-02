// People you meet on the way (each once per game), nights at the campfire, and
// three places that belong to no quest: the Labyrinth, the Temple of the
// Crescent Moon, and the sewers after the cat has left.
import { arrive, bard, burn, clue, ENCOUNTERS, give, gold, has, health, mate, note, pass, pick, price, rest, scene, several, size, take, VISITS } from '../game.js';
import { die, figures } from '../combat.js';
import { CLASSES } from '../rules.js';
import { SPOTS } from './towns.js';
void burn, arrive;

const meet = (id, where, def, more = {}) => {
	ENCOUNTERS.push({ scene: id, where, ...more });
	scene(id, { title: 'On the road', ...def });
};
const on = (t = 'Go on') => [{ t, to: 'road.on' }];
const end = (id, text, enter, t) => scene(id, { title: 'On the road', text, enter, options: on(t) });
const visit = (at, spot, v) => VISITS.push({ at, spot, ...v });
const name = (g) => mate(g).name;
const learn = (g, stat) => ((g.hero.stats[stat] += 1), note(g, `${stat[0].toUpperCase()}${stat.slice(1)} +1.`, 'good'));

// ---------------------------------------------------------------- strangers

meet('bridge', ['east', 'horns', 'hills', 'plains'], {
	text: 'There’s a rope bridge over a gorge, and in front of it stands an old man with one eye and very few teeth.\n\n“STOP,” he says. “Who would cross the Bridge of Death must answer me these questions three, ere the other side he see.”\n\nHe clears his throat. “What is your name? What is your quest?” You tell him, and so far it’s going really well.\n\n“WHAT,” says the old man, leaning in, “is the airspeed velocity of an unladen swallow?”',
	options: [
		{ t: '“Forty kilometers an hour”', to: 'bridge.thrown' },
		{ t: '“African or European?”', to: 'bridge.won' },
		{ t: '“I don’t know that”', to: 'bridge.honest' },
		{ t: '“Blue. No, yel—”', to: 'bridge.thrown' },
	],
});
end('bridge.won', '“What?” says the old man. “I don’t know th—”\n\nSomething grabs him by the collar, and up he goes, and over, and then down, and the down part takes quite some time.\n\nIn his hut you find everything he’s ever collected from everybody else.', (g) => gold(g, 75));
end('bridge.honest', 'He looks at you for a long time.\n\n“Nobody ever says that,” says the old man, and wipes his eye. “They always GUESS.” He walks you across the bridge himself, holding your hand the whole way, and on the other side he gives you a sandwich.', (g) => health(g, 25));
end('bridge.thrown', 'You go up, and then you go over.\n\nLuckily it turns out that the gorge isn’t all that deep, and that there’s a mattress down there. “I’m old,” he calls down to you. “I’m not a MONSTER.”', (g) => health(g, -18), 'Climb up on the other side');

meet('spaniard', ['east', 'forest', 'surf', 'plains'], {
	text: 'At the top of a cliff sits a man with a thin mustache and a very good sword. He helps you up the last meter, and then he waits, very politely, until you’ve caught your breath.\n\n“You seem a decent fellow,” he says. “I hate to kill you.”\n\n“You seem a decent fellow. I hate to die.”\n\nHe looks at your hand and counts the fingers, and there are only five, and he’s disappointed. He’s looking for somebody with six.',
	options: [
		{ t: 'Fight him, with your left hand', roll: ['dexterity', 14], to: 'spaniard.left', no: 'spaniard.lost' },
		{ t: 'Ask him about the fingers', to: 'spaniard.story' },
	],
});
end('spaniard.left', 'The fight goes over the rocks, up some stairs, and once around a tree, and the two of you talk the entire time.\n\n“Why are you smiling?”\n\n“Because I know something you don’t know. I am not left-handed.”\n\nHe laughs so hard that he has to sit down. Then he spends the rest of the afternoon showing you everything you did wrong, and it’s quite a list.', (g) => learn(g, 'dexterity'));
end('spaniard.lost', '“You are wonderful!” he says, and hits you over the head, gently, with the handle. When you wake up, he’s put a coat under your head. It’s your own coat, but still.', (g) => (health(g, -12), pass(g, 3)));
end('spaniard.story', 'So he tells you. His father was a great swordmaker, and one day a man with six fingers came. That was twenty years ago.\n\nYou don’t know what to say, so you don’t say anything, and that seems to be the right thing.\n\n“When I find him,” he says, “I have something prepared.” He says it for you, and it’s very good. It’s short, it says who he is, and it says what’s going to happen next.\n\n“Use it,” says the Spaniard, “if you ever need it. Just put in your own name.”', (g) => learn(g, 'charm'));

meet('wax', ['surf', 'east', 'forest'], {
	text: 'An old man is standing in front of an old carriage, holding two rags. Next to it there are four more old carriages, and behind those there’s a fence, and it’s a very, very long fence.\n\n“You want to fight a dragon,” he says, and it isn’t a question. He holds out the rags. “First, wash. Then wax. Right hand, wax on. Left hand, wax off.”',
	options: [{ t: 'Do it', note: 'a whole day', to: 'wax.on' }, { t: 'Say that you didn’t come here to clean', to: 'wax.no' }],
});
end('wax.on', 'Wax on. Wax off. Paint the fence. Up. Down. By the evening your arms have fallen off, or at least that’s what it feels like, and you’ve had enough. “You’re not teaching me ANYTHING!”\n\n“Show me wax on,” says the old man, and takes a swing at you.\n\nYour hand is already there.\n\nNeither of you says a word. Somewhere the sea is making sea noises, and behind you stand five extremely clean carriages.', (g) => (pass(g, 20), learn(g, 'speed'), learn(g, 'dexterity')));
end('wax.no', '“So,” says the old man. Without looking, he catches a fly out of the air with two sticks, and then he lets it go again. “Then: good luck.”');

meet('bench', null, {
	text: 'There’s a bench at the crossroads, and on it sits a man in a white suit, very straight, with a box on his knees.\n\n“Hello,” he says. “My name is—” A carriage rattles by, and you miss it. “Do you want a chocolate?”',
	options: [{ t: 'Sit down, and take one', to: 'bench.sit' }, { t: 'You have to run', to: 'bench.run' }],
});
end('bench.sit', (g) => `You never know what you’re gonna get. It’s ${g.choc}.\n\nHe tells you his whole life story. He’s been in a war, he’s caught an awful lot of shrimp, he’s met three kings, and one time he ran all the way across the country, just because he felt like running. You’re pretty sure he’s making it up. Then a woman walks by with a child, and he stands up, and as far as he’s concerned, you’ve stopped existing.`, (g) => {
	g.choc = pick(g, ['nougat', 'something with a leg', 'orange', 'the good one']);
	health(g, g.choc === 'something with a leg' ? -5 : 30);
});
end('bench.run', '“I ran, too,” says the man. “For three years, two months, fourteen days and sixteen hours.”\n\n“Why’d you stop?”\n\n“I was pretty tired,” he says.');

meet('booth', null, {
	text: 'There’s thunder out of a perfectly clear sky, and then there’s a glass box standing in the middle of the road, and it definitely wasn’t there before. Two young guys fall out of it, followed by a bearded man in a bedsheet.\n\n“Excuse me, noble traveler,” says the first one. “What YEAR is it?”\n\nYou tell them.\n\n“No WAY,” says the second one.',
	options: [{ t: '“Yes way”', to: 'booth.way' }, { t: 'Ask them how all of this ends', to: 'booth.end' }],
});
end('booth.way', '“EXCELLENT!” they yell, and they play a guitar that isn’t there. You can feel it, though. You can feel it in your knees.\n\n“Be excellent to each other,” says the first one, with a hand on your shoulder. The man in the bedsheet nods. “The only true wisdom,” he says, “is in knowing that you know nothing.”\n\n“That’s US, dude,” says the second one.\n\nAnd then the box is gone, and you’re not even tired anymore.', (g) => { const f = figures(g.hero); Object.assign(g.hero, { hp: f.maxHp, mp: f.maxMp }); note(g, 'Health and magic are full.', 'good'); });
end('booth.end', 'They look at each other.\n\n“There was a statue,” says the first one. “Of you. It was most triumphant.”\n\n“Or was that the dragon?” says the second one.\n\nThey both think about it for a really long time. “It had teeth,” he says finally.');

meet('catbus', ['forest', 'surf', 'hills'], {
	text: 'It’s raining. In the middle of the forest, next to a little sign, stands something very big and very round with a leaf on its head, so you go and stand next to it. It doesn’t look at you, and you don’t look at it.\n\nThe rain falls on the leaf. It also falls on you.',
	options: [{ t: 'Give it your umbrella', to: 'catbus.yes' }, { t: 'Walk on. It’s only rain', to: 'catbus.no' }],
});
scene('catbus.yes', { title: 'On the road', text: 'It looks at the umbrella. It takes it. A drop lands on top, and its eyes go wide, and it stands there waiting for the next one. Then it jumps, just once, as high as it can, and all of the rain in the entire forest comes down at the same time.\n\nIt roars, and it’s the happiest roar you’ve ever heard.\n\nTwo lights come toward you through the trees, and they’re eyes. It’s a bus. It’s a cat. It’s a bus. The sign on its forehead flips over and shows the name of the exact place you’re going to.', options: [{ t: 'Get in. It’s soft', do: (g) => { if (g.trip) g.trip.left = 0; }, to: 'road.on' }] });
end('catbus.no', 'You walk on, and after a while you turn around. It’s still standing there with its leaf, and it’s waving at you, very slowly, with one claw.');

meet('mission', ['plains', 'desert', 'hills', 'east'], {
	text: 'Two men in black suits, black hats and black glasses are sitting on a black-and-white cart that doesn’t have any doors anymore.\n\n“It’s a hundred and six miles to the Citadel,” says the tall one. “We got a full bag of oats, half a pack of cigarettes, it’s dark, and we’re wearing sunglasses.”\n\n“Hit it,” says the other one.\n\nThey don’t hit it. They look at you. “We’re on a mission from God,” says the tall one. “We need five thousand for an orphanage.”',
	options: [{ t: 'Give them something', cost: 40, to: 'mission.gave' }, { t: 'Say that you’re on a mission, too', to: 'mission.too' }],
});
end('mission.gave', '“The band,” says the tall one, taking off his hat, “thanks you.”\n\nThen you hear it: hooves, and a lot of them. Forty riders of the city watch come charging over the hill, and behind them comes a marching club, and behind them comes a woman with a flamethrower.\n\n“That’s for us,” says the other one. Off they go, down the hill, through a barn, through a second barn, and straight through the market of the next town, and after that you’ve got the road all to yourself.', (g) => { if (g.trip) g.trip.left = Math.max(0, g.trip.left - 60); });
end('mission.too', '“From who?”\n\n“The king.”\n\nThey look at each other, and the tall one shakes his head, full of pity. “We’re working for HIS boss,” he says.');

meet('agents', ['forest', 'north', 'range', 'desert'], {
	text: 'A man and a woman are standing in a field with lamps, in the middle of the day.\n\n“Three circles in the wheat,” says the man. “Cattle, with no blood in them. Lights in the sky. I want to believe.”\n\n“It’s a dragon,” says the woman.\n\n“That’s what they WANT us to think.”\n\n“There’s a dragon,” she says. “I can see it from here.”',
	options: [{ t: 'Say that you’ve seen the lights, too', to: 'agents.him' }, { t: 'Say that it’s a dragon', to: 'agents.her' }],
});
end('agents.him', 'He takes you aside and gives you a map on which everything is connected to everything else with red string. It’s completely useless, but it comes in a really good bag, and somebody’s lunch is still in there.\n\n“Trust no one,” he says. Then he asks you to hold his lamp for a second.', (g) => (give(g, 'potion'), clue(g, 'believe', 'A man in a field has proof that it’s all connected. It’s a very large map. The dragon isn’t on it.')));
end('agents.her', '“THANK you,” says the woman, and you can tell that it’s been a long year. She takes a look at your cuts, sews up two of them, and gives you something for the pain. Meanwhile he’s already heading for the trees with his lamp. “I have to go,” she sighs. “He’ll get abducted again.”', (g) => health(g, 45));

meet('tracks', ['hills', 'horns', 'east', 'plains'], {
	text: 'Four boys are walking along the railroad, balancing on the rails with their arms out. One of them has a comb. Another one is telling a story about a pie-eating contest, and it’s absolutely disgusting, and you stay until the end.\n\n“We’re going to see something,” says the smallest one, but he won’t say what. They’ve been walking since yesterday.\n\nBehind them, very far away, something whistles.',
	options: [{ t: '“TRAIN!”', roll: ['speed', 11], to: 'tracks.run', no: 'tracks.jump' }, { t: 'Walk with them for a while', to: 'tracks.walk' }],
});
end('tracks.run', 'You run, all of you, across the bridge, and the bridge is shaking, and the last one is too slow, so you grab him and carry him under your arm like a loaf of bread.\n\nThen you all lie in the grass and laugh until it hurts.\n\n“You’re pretty cool,” says the boy, “for somebody old.”', (g) => learn(g, 'speed'));
end('tracks.jump', 'You jump. It isn’t far, it’s just wet. When you climb out of the water, there’s a leech on you, and it’s in a place that nobody is ever going to talk about.', (g) => health(g, -12));
end('tracks.walk', 'In the evening you make a fire. They ask you if it’s scary, what you do, and you say yes, and you can tell that they weren’t expecting that.\n\n“I never had any friends later on,” you hear yourself say, “like the ones I had when I was twelve.”\n\nThe fire crackles. “Does anybody?” says the boy with the comb.', (g) => (pass(g, 8), health(g, 40)));

meet('almanac', null, {
	text: 'There’s a carriage parked across the road, with doors that open upwards, and it’s smoking. An old man with white hair is lying underneath it, and next to it stands a boy in a red vest who looks like he slept in the wrong century.\n\n“One point twenty-one gigawatts!” yells the old man. “GREAT SCOTT!”\n\n“He means we need a push,” says the boy.',
	options: [{ t: 'Push', roll: ['strength', 13], to: 'almanac.push', no: 'almanac.back' }, { t: 'Ask what it runs on', to: 'almanac.ask' }],
});
end('almanac.push', 'You push, and it rolls, and it picks up speed. At a certain speed, and you couldn’t say which one, there’s a flash, and two lines of fire on the road, and a hat spinning slowly on the ground.\n\nA second later they come back from the other direction. The boy leans out and hands you a purse. “You lent us this,” he says, “in thirty years.”', (g) => gold(g, 120));
end('almanac.back', 'You push, and something in your back goes “crack”.\n\n“That’s heavy,” says the boy.\n\n“There’s that word again,” says the old man from underneath. “Is there something wrong with gravity here?”', (g) => health(g, -10));
end('almanac.ask', '“Garbage,” says the old man happily, and goes straight for your bag. He takes your oldest sandwich and an apple core, and then he pours the rest of your water over them.\n\n“Your future hasn’t been written yet,” he tells you. “No one’s has. So make it a good one.”\n\nYou take that with you, since it’s about the only thing he’s left you.', (g) => learn(g, 'intelligence'));

meet('devil', ['plains', 'forest', 'desert'], {
	text: 'It’s midnight, or at least it feels like it. Where two roads cross stands a man in a very good suit, with small horns, a contract, and a violin made of gold. It’s the devil. He’s looking for a soul to steal, he says, and he’s way behind this month.\n\n“I bet you that I can play better than you,” says the devil. “If you win, you get the golden violin. If you lose, I get your soul.” He shows you the contract. The small print is moving.',
	options: [
		{ t: 'Take the bet', roll: ['charm', 16], to: 'devil.won', no: 'devil.lost' },
		{ t: 'Read the small print', roll: ['intelligence', 14], to: 'devil.print', no: 'devil.tired' },
		{ t: 'Walk by, whistling', to: 'devil.no' },
	],
});
end('devil.won', 'The devil goes first, with fire coming out of his fingertips, and a whole band of demons joins in. It’s really good.\n\n“Well, you’re pretty good, old son,” you say. “But sit down in that chair right there, and let me show you how it’s done.”\n\nAnd you do. When you’re done, the devil bows his head, because he knows that he’s been beaten, and he lays the golden violin down on the ground at your feet. It’s much too heavy to actually play, so you sell it to the next goldsmith.', (g) => gold(g, 300));
end('devil.lost', 'You play, and even the crickets stop, and not in a good way.\n\n“It’s only your soul,” says the man, folding up the paper. “You won’t even notice at first.” Then he takes another look at you in the moonlight and frowns. “There’s hardly any wear on this,” he says. “Have you even used it?” So he takes some of your blood instead.', (g) => health(g, -Math.round(figures(g.hero).maxHp * 0.3)));
end('devil.print', (g) => 'Clause 9: the devil has to leave town if anybody corrects his Latin.\n\nYou correct his Latin.\n\nHe turns purple. Then he turns into a goat' + (g.flags.goat ? ', and you take three steps back, purely out of habit' : '') + '. Then he turns into smoke, and his very good suit drops onto the road with a purse still in it.', (g) => (gold(g, 140), learn(g, 'intelligence')));
end('devil.tired', 'You read, and you’re still reading when the sun comes up. “Take your TIME,” says the man, who doesn’t have any. At the first ray of light he’s gone, and now you’ll never find out what clause 40 was about.', (g) => pass(g, 8));
end('devil.no', 'You whistle, and he listens. “A little flat,” he calls after you, and it bothers you for days.');

meet('hobbits', ['hills', 'horns', 'plains', 'range'], {
	text: 'Two very small people are sitting by the side of the road with a frying pan. They’re not wearing any shoes, and they have an impressive amount of hair on their feet.\n\n“We’ve had one breakfast, yes,” says the round one. “But what about SECOND breakfast?”\n\nThe thin one looks tired and keeps touching something in his pocket. “We’re on a long journey,” he says. “We have to throw something into a mountain.”',
	options: [
		{ t: 'Sit down for second breakfast', to: 'hobbits.eat' },
		{ t: 'Ask why they don’t simply fly there. On an eagle, say', to: 'hobbits.eagle' },
	],
});
end('hobbits.eat', '“Po-tay-toes,” says the round one, and he boils them, he mashes them, and he sticks them in a stew. You haven’t eaten like this since you left home. Actually, you’ve never eaten like this.\n\n“I can’t carry it for him,” he tells you, while the thin one is asleep. “But I can cook.”', (g) => (health(g, 60), give(g, 'potion')));
end('hobbits.eagle', 'The thin one looks at the round one. The round one looks at the pan.\n\nThis goes on for a long time.\n\n“Eleven months,” says the thin one.', null, 'Leave, quietly');

meet('ghost', null, {
	rides: 1,
	text: 'The other passengers have gotten off, one after the other, and now it’s just you and a very large woman in the seat across from you, sitting in the dark with a lamp under her chin.\n\n“On this very night,” she says, “ten years ago, along this same stretch of road, there was the worst accident I ever saw.”\n\nShe tells you all about it. She even does the noise. “And when they pulled the driver from the wreck,” she says, “she looked like THIS.”',
	options: [{ t: 'Scream', to: 'ghost.scream' }, { t: 'Ask if she knows anything about the dragon', to: 'ghost.ask' }],
}, { rides: ['carriage'] });
end('ghost.scream', 'You scream, and she’s absolutely delighted.\n\nAt the next inn you ask the driver about her, and the whole room goes quiet. “Large?” he says. “With a lamp? That was ten years ago tonight.”\n\nThey don’t charge you for the ride.', (g) => gold(g, 30));
end('ghost.ask', (g) => `She lowers the lamp. Nobody ever asks her anything, you know.\n\n“I see her, at night,” says the woman. “From above. ${g.motive === 'egg' ? 'She’s built a nest, and she sits next to it, not on it.' : g.motive === 'hoard' ? 'She sleeps on bare rock. A dragon, on bare rock. Somebody’s taken her bed right out from under her.' : 'She lies down. Then the ground shakes, and she gets up again. Every twenty minutes, the poor thing.'}”\n\nShe gives you a peppermint. Your hand goes right through it, but it’s the thought that counts.`, (g) => clue(g, 'marge', { egg: 'A ghost in a carriage: the dragon sits next to an empty nest, not on it. Something is missing from it.', hoard: 'A ghost in a carriage: the dragon sleeps on bare rock. Somebody took the hoard from under her.', tunnel: 'A ghost in a carriage: every twenty minutes the ground shakes under the dragon, and she gets up again.' }[g.motive]));

meet('gossip1', null, {
	text: (g) => `You’re sharing the carriage with a bell salesman, a nun, and a man who’s hiding something under his coat. It’s a chicken.\n\n“You want to hear something?” says the bell salesman. “I’ve got a cousin with the ${g.motive === 'egg' ? 'Golden Dwarves. They’ve taken up knitting. All of them. For something with horns' : g.motive === 'hoard' ? 'tax office. Prince Mastro’s been paying in gold that’s older than the kingdom. With tooth marks' : 'railroad. The drivers have to blow the whistle in the tunnel, twice, on account of the regulations. They say something blows back'}.”\n\nThe nun looks out the window. The chicken looks at you.`,
	options: [{ t: 'Write that down', do: (g) => clue(g, 'coach', { egg: 'A salesman in a carriage: the Golden Dwarves are knitting something very small, for something with horns.', hoard: 'A salesman in a carriage: Prince Mastro pays with gold that is older than the kingdom. It has tooth marks.', tunnel: 'A salesman in a carriage: the trains whistle twice in the tunnel under the Horns, and something answers.' }[g.motive]), to: 'road.on' }],
}, { rides: ['carriage'] });

meet('storm', null, {
	text: (g) => `They told you the north was rough. They were being polite.\n\nThe boat stands up on its end and has a think about it. ${name(g)} is tied to the mast, by request. When the lightning flashes, you see a fin going by that’s as long as the boat, and it goes on going by for quite a while.\n\n“We’re gonna need—” says the captain, and you say: “We KNOW.”`,
	options: [{ t: 'Take the wheel', roll: ['strength', 13], to: 'storm.held', no: 'storm.wet' }, { t: 'Hold on to something, and sing', roll: ['charm', 12], to: 'storm.sang', no: 'storm.wet' }],
}, { rides: ['boat'] });
end('storm.held', 'You hold it. You hold it all night long, with your teeth clenched, screaming things at the sky. “You call this a STORM? Is THAT all you’ve got?” It isn’t, but by the morning it’s pretty close.\n\nThe captain gives you his own hat.', (g) => learn(g, 'strength'));
end('storm.sang', 'You sing about a drunken sailor and what to do with him. By the third verse the whole crew is singing along, and by the fifth, so is something underneath the boat, very low and a little behind the beat. It carries you the rest of the way.', (g) => learn(g, 'charm'));
end('storm.wet', 'You’re in the water. Then you’re in the boat. Then you’re in the water. In the morning somebody finds you in the net, between two cod.', (g) => health(g, -20));

meet('egg-pet', null, {
	text: 'Something in the grass goes “beep”.\n\nIt’s a little plastic egg on a chain, with a window in it, and in the window there’s a very small animal, and the very small animal is standing in something. It looks at you. It beeps.',
	options: [{ t: 'Press the left button', to: 'egg-pet.fed' }, { t: 'Leave it', to: 'egg-pet.left' }],
});
end('egg-pet.fed', (g) => `You feed it, you clean it, you turn off the light, and it goes to sleep, and just like that you have a responsibility that you never asked for.\n\nTwo hours later it beeps. Four hours later it beeps. ${name(g)} takes the night shift. In the morning it has wings, and it waves once, and then it’s gone.\n\nYou look at each other, both of you completely exhausted, and strangely proud.`, (g) => (pass(g, 6), learn(g, 'constitution')));
end('egg-pet.left', 'You walk on. The beeping gets quieter, and then it stops.\n\nThe very small animal has died, and you both know it, and nobody says a word until the evening.');

meet('doors', ['plains', 'desert', 'surf', 'east'], {
	text: (g) => 'Out here in the middle of the wasteland there’s a stage, with three doors on it, and lights, and a man with very white teeth.\n\n“Behind one of these doors,” he says, “is a PRIZE! Behind each of the other two is a GOAT!”\n\n' + (g.flags.goat ? 'You flinch at the word, but you' : 'You') + ' pick the first door. He opens the third one, and a goat looks out. Just a regular one' + (g.flags.goat ? ', thankfully' : '') + '.\n\n“Do you want to SWITCH?” says the man with the teeth.',
	options: [
		{ t: 'Stay with the first door', do: (g) => (g.door = die(g, 3) === 1), to: (g) => (g.door ? 'doors.prize' : 'doors.goat') },
		{ t: 'Switch', do: (g) => (g.door = die(g, 3) !== 1), to: (g) => (g.door ? 'doors.prize' : 'doors.goat') },
	],
});
end('doors.prize', 'Music! Lights! Something golden comes raining down out of a clear blue sky, and that’s just paper, but there’s a chest behind the door, and the chest is real.\n\nThat night you do the math. Then you do it again, and it still doesn’t feel right.', (g) => gold(g, 150));
end('doors.goat', 'It’s a goat. It looks right past you and down the road, as if somebody had told it to keep an eye out for somebody.\n\n“THANK you for playing!” says the man with the teeth, and gives you a set of steak knives and a bottle with something red in it.', (g) => give(g, 'potion'));

meet('spoon', ['desert', 'range', 'horns', 'north'], {
	text: 'In a ruin, at the end of a long corridor, there’s a bare room, and in it sits a bald child wearing a sheet and staring at a spoon. The spoon is bending.\n\n“Do not try to bend the spoon,” says the child. “That’s impossible. Instead, only try to realize the truth.”\n\n“What truth?”\n\n“There is no spoon.”\n\nNext to him there are two pills, a red one and a blue one.',
	options: [{ t: 'Take the red one', to: 'spoon.red' }, { t: 'Take the blue one', to: 'spoon.blue' }, { t: 'Ask what you’re supposed to eat soup with', to: 'spoon.soup' }],
});
end('spoon.red', 'For one second you see it. Everything is green letters, falling: the room, the child, your own hands. You can even read some of it. It says: “For one second you see it.”\n\nThen it’s over, but something has stuck. From now on you know what’s going to happen, just a little bit before it does.', (g) => learn(g, 'intelligence'));
end('spoon.blue', 'You wake up in your bed and believe whatever you want to believe. You choose to believe that you slept really well.', (g) => (health(g, 999), pass(g, 8)));
end('spoon.soup', 'The child opens his mouth, and then he closes it again. He looks at the spoon.\n\nThis has honestly never crossed his mind before. When you leave, he’s still sitting there, with a tiny little line between his eyes.');

// ---------------------------------------------------------------- nights at the campfire

const night = (id, need, texts) => {
	ENCOUNTERS.push({ scene: id, when: (g) => g.day >= need });
	scene(id, { title: 'At the campfire', enter: (g) => health(g, 20), text: (g) => (several(g) ? texts.party(name(g), size(g)) : bard(g) ? texts.bard : texts[CLASSES[g.hero.cls].mate]), options: (g) => [{ t: 'Add some wood, and listen', do: () => (g.flags.friend = (g.flags.friend ?? 0) + 1), to: `${id}.more` }, { t: 'Try to sleep', to: 'road.on' }] });
	scene(`${id}.more`, { title: 'At the campfire', text: (g) => (several(g) ? texts.party2(name(g), size(g)) : bard(g) ? texts.bard2 : texts[`${CLASSES[g.hero.cls].mate}2`]), options: on('Sleep') });
};
// party: with several players there are no companions, so it’s about you.
night('camp1', 3, {
	party: (a) => `${a} can’t sleep.\n\n“Do you ever think,” says ${a}, “that we should’ve asked about the money first?”\n\n“What money?”\n\n“Exactly,” says ${a}.`,
	party2: (a) => `So you go through the plan together, all of it, from the beginning to the end. Walk around, get stronger, find two keys, kill a dragon. It sounds a lot better when you say it fast.\n\n“And if it goes wrong?” asks ${a}.\n\n“Then at least there’s somebody else to blame,” you say, and you shake hands on that, and it’s honestly the best you’ve slept in a week.`,
	thief: '“You know,” says Ferris, with his hands behind his head, “I had a big test today. At guild school. On European socialism, or locks.”\n\n“Won’t you get in trouble?”\n\n“I’ve been sick nine times this term,” says Ferris. “It’s getting pretty tough coming up with new illnesses. If I go for ten, I’m probably going to have to cough up a lung.”',
	thief2: '“I had this friend,” he says after a while. “Always scared of everything. His dad loved a cart more than he loved him. So I took it out for a day, just to show him that nothing would happen.” He laughs, and then he isn’t laughing. “Well, something happened. It went out a window.”\n\nHe pokes at the fire. “I never told him that I was scared, too.”',
	cleric: 'Brother Carlton has folded his clothes. All of them. There’s a crease in his socks.\n\n“I grew up in a very big house,” he says. “We had a man who brought the toast. And then I heard the call.” He listens for a moment, in case it’s about to come again. “It had quite a beat, actually.”',
	cleric2: '“They laugh about it at the monastery,” says Carlton. “The dancing. My cousin most of all. He’s from out west, he got in one little fight, and he came to live with us.” He smiles at the fire. “He’s cool, you know. I was never cool. But whenever he was sad, he’d come to MY room and say: do the thing.”\n\nSo he does the thing, sitting down, with just his arms, and it helps.',
	wizard: 'Willow is reading three books at once, and one of them is floating.\n\n“Bored now,” says the floating one, in her voice. She closes it, fast.\n\n“That one does that,” says Willow.',
	wizard2: '“I used to be the one who holds the lamp,” she says. “My best friend did the fighting, and I looked things up. And then one day I found out that I didn’t have to look it up anymore.” There’s a small fire in her hand, and it’s the wrong color. “Everybody was so proud of me. Nobody asked if I was all right.”\n\n“Are you all right?” you ask.\n\nThe fire goes out. “Ask me again sometime,” says Willow.',
	paladin: 'Dame Sarah isn’t sitting. Nobody has ever seen her sit. She’s just finished burying something under a tree: food, water, blades. “For later,” she says.\n\n“For when?”\n\n“You’ll be glad,” says Dame Sarah.',
	paladin2: '“I was a waitress,” she says, without turning around, and you’re not sure that you heard that right. “I had a lizard. I had big hair. I was going to go dancing on a Friday.” She checks the edge of her sword, and the edge is fine, and it was fine an hour ago, too. “Then a man said: come with me if you want to live.”\n\nThe wind goes through the trees.\n\n“He was nice,” says Dame Sarah.',
	bard: 'They can’t agree on who gets to sit next to you, so in the end they draw straws. Ferris brought the straws. Ferris wins.',
	bard2: 'You sing something quiet, without the lute. It isn’t one of the big ones. It’s about a road, and it doesn’t have a chorus.\n\nWhen you stop, nobody claps. Willow is asleep. Carlton is pretending to be. And Dame Sarah is sitting down, and all of them have seen it, and nobody’s going to mention it.\n\n“You know,” says Ferris quietly, “it’s not actually the hair.”',
});
night('camp2', 12, {
	party: (a) => `Somebody’s been eating the good cookies. Nobody’s saying anything about it, but everybody’s looking at everybody, and ${a} has crumbs.`,
	party2: (a, n) => `“FINE,” says ${a}, after about an hour of that, and pulls out the bag, and there are exactly ${['two', 'three', 'four'][n - 2]} left. One each. “I was saving them. For the last night. I COUNTED.”\n\nSo you eat them right there. It isn’t the last night. It just feels like the kind of thing you shouldn’t wait with.`,
	thief: '“What if we just didn’t go?” says Ferris. “I mean it. There’s a museum in Bayside. There’s a parade on Friday. We could be IN the parade.”',
	thief2: 'You think about the parade. You’d be good at it.\n\n“I know,” says Ferris after a while. “I know. It’s just that nobody ever writes a song about the day they skipped school and everything was fine.” He throws a pine cone into the fire, and it goes up in sparks. “Somebody should.”',
	cleric: '“Do you think she prays?” asks Carlton. “The dragon.”\n\nThat’s never even occurred to you.\n\n“I do it for her,” he says. “Just in case she doesn’t have anybody.”',
	cleric2: '“When I was new, they sent me to a man who’d done terrible things,” says Carlton. “I had a whole speech prepared, and he said: could you just sit here. So I sat there. Until the morning.” He looks to the west, where the sky’s a little orange. “I think about that a lot these days. That you can fight somebody, and also sit there.”',
	wizard: '“I looked her up,” says Willow. “She’s in the old books, but she’s a different color in there. She was green, and she had a name, and she lived by the sea, and children used to ride on her.”',
	wizard2: '“And then the books just stop,” says Willow. “Nobody wrote down what happened. They wrote down how many carts of gold there were.” She closes the book, and this time it stays closed.\n\n“If it goes wrong up there,” she says, “write down that I tried to learn her name.”',
	paladin: 'She wakes you up in the middle of the night with a hand over your mouth. You listen, but there’s nothing.\n\n“That’s it,” she whispers. “There’s NOTHING. I haven’t heard nothing in eleven years.”',
	paladin2: 'So the two of you sit there next to each other and listen to nothing. There are crickets in it, and a river, and somewhere a very small bell.\n\n“There’s no fate,” says Dame Sarah, “but what we make.” She’s carved that into the table at every single inn, and the innkeepers have started to complain.\n\n“What are you going to do afterwards?” you ask.\n\nIt takes her a long time, because nobody has ever asked her about afterwards. “I might get another lizard,” she says.',
	bard: 'A crowd has followed you into the forest, about thirty of them, with candles, and a flag with your face on it. Dame Sarah has told them that they can stay if they dig a trench.',
	bard2: 'It’s a really good trench. In the morning you sign it.',
});

// ---------------------------------------------------------------- the Labyrinth

meet('owl', ['forest', 'east'], {
	text: 'A white owl is sitting on a branch, looking at you. You blink, and now it’s a man with enormous hair, a riding crop, and pants that leave no question open.\n\nHe lets a glass ball roll over the back of his hand, and in the ball you can see walls, and stairs, and a clock with thirteen hours on it.\n\n“I’m the Goblin King,” he says, “and I have a labyrinth, and nobody ever comes to visit. Take this, and it’ll show you the way.”',
	options: [{ t: '“You have no power over me”', to: 'owl.power' }, { t: 'Take the ball', do: (g) => (g.flags.labyrinth = true), to: 'owl.ball' }],
}, { when: (g) => !g.flags.labyrinth });
end('owl.power', 'He looks at you, deeply hurt, and the ball falls and pops like a soap bubble.\n\n“You were supposed to say that at the END,” he says. And then there’s only an owl, and it’s forgotten which way it was going to fly.', (g) => learn(g, 'charm'));
end('owl.ball', 'You take the ball, and in your hand it turns into a peach.\n\n“Thirteen hours,” says the Goblin King, from everywhere at once. “It’s a long way to travel, and time is short.”\n\nThere’s a place on your map now, in the East Forest, that wasn’t there before, and every time you look, it’s drawn itself in a different spot.', (g) => note(g, 'New on the map: the Labyrinth.', 'good'));
SPOTS.labyrinth = {
	1: { look: '“’Allo,” says a very small voice. It belongs to a worm with blue hair and a scarf. “Come inside, and meet the missus.”' },
	2: { look: (g) => (g.flags.danced ? 'The throne is empty, except for somebody small who’s fallen asleep on it with a helmet over their face.' : 'The Goblin King is draped across his throne like a coat. Around him there are a hundred goblins, some chickens, and a baby in striped pajamas, who seems to be in charge.') },
	3: { look: 'Stairs. They go up, they go down, and they go sideways. Somebody walks past you on the ceiling and tips his hat, and the hat stays on.' },
	4: { look: (g) => 'A hole, full of hands. The hands get together and make a face. “Which way?” says the face. “Up, or down?”' + (g.flags.hands ? ' You think about it. You’ve already done down.' : '') },
	5: { look: (g) => (g.flags.stench === 'dry' ? 'You’ve been here. Nobody can tell, and you’d like to keep it that way.' : g.flags.stench ? 'You’ve been here. Everybody can tell that you’ve been here.' : 'It bubbles, and it makes a noise, and there’s only one noise it could possibly be. “If you so much as set a foot in it,” says a dwarf with a bag of jewels, “you’ll smell like it for the rest of your life. It never washes off.”') },
};
visit('labyrinth', 1, { t: 'Ask the worm about the way', when: (g) => !g.flags.worm, do: (g) => (g.flags.worm = true), to: 'lab.worm' });
scene('lab.worm', { title: 'The Labyrinth', text: '“Don’t go THAT way,” says the worm. “Never go that way.”\n\nYou thank it and go the other way.\n\n“If she’d kept on going that way,” says the worm to the missus, “she’d have gone straight to the castle.” It’s always “she”. He tells everybody that.', options: [{ t: 'Drink the tea', do: (g) => (health(g, 30), pass(g, 1)), to: 'town' }] });
visit('labyrinth', 2, { when: (g) => !g.flags.danced, t: 'Dance, magic, dance', roll: ['charm', 13], to: 'lab.dance', no: 'lab.trip' });
scene('lab.dance', { title: 'The goblin throne', enter: (g) => ((g.flags.danced = true), give(g, 'icecream'), learn(g, 'charm')), text: 'You remind him of the babe. (What babe?) You throw a goblin, you catch a chicken, and for three minutes and forty seconds nobody in this room has ever been sad.\n\nWhen it’s over, he stands up and claps, slowly. “I have reordered time,” says the Goblin King. “I have turned the world upside down. And I have never seen anybody do THAT with a chicken.”\n\nThe baby gives you its ice cream.', options: [{ t: 'Bow', to: 'town' }] });
scene('lab.trip', { title: 'The goblin throne', enter: (g) => (health(g, -10), pass(g, 2)), text: 'You trip over a chicken. A hundred goblins burst out laughing, and stop, and look over at the King to see if they were allowed to.\n\nHe’s laughing, too, so they go right on.', options: [{ t: 'Give the chicken back', to: 'town' }] });
visit('labyrinth', 3, { when: (g) => !g.flags.stairs, t: 'Jump. Down is probably a matter of opinion', roll: ['intelligence', 14], to: 'lab.stairs', no: 'lab.fell' });
scene('lab.stairs', { title: 'The room of stairs', enter: (g) => ((g.flags.stairs = true), give(g, 'elixir')), text: 'You don’t jump down. You jump to where down isn’t, and you land softly on the ceiling, on both feet.\n\nThere’s a chest up here, and of course nobody’s ever found it. It’s been standing in plain sight for a thousand years, upside down.', options: [{ t: 'Walk home along the wall', to: 'town' }] });
scene('lab.fell', { title: 'The room of stairs', enter: (g) => health(g, -20), text: 'It isn’t a matter of opinion.', options: [{ t: 'Lie there for a while', do: (g) => pass(g, 3), to: 'town' }] });
visit('labyrinth', 5, { when: (g) => !g.flags.stench, t: 'Walk over the stones', roll: ['dexterity', 13], to: 'lab.stones', no: 'lab.stench' });
scene('lab.stones', { title: 'The Bog of Eternal Stench', enter: (g) => ((g.flags.stench = 'dry'), gold(g, 130)), text: 'You go from stone to stone on your tiptoes, holding your nose with both hands, and behind you every single stone goes under with a remark.\n\nOn the other side, a small knight with an eye patch, riding a large dog, salutes you. “None may pass without my permission!” he says. So you ask him for his permission. He’s so moved that he gives you his life savings.', options: [{ t: 'Breathe', to: 'town' }] });
scene('lab.stench', { title: 'The Bog of Eternal Stench', enter: (g) => ((g.flags.stench = 'wet'), note(g, 'You smell. For good. Charm -1. Animals keep their distance.', 'bad'), (g.hero.stats.charm -= 1)), text: 'One foot. It was only one foot.\n\nNobody says anything. ' + 'Your companion moves over to the other side of the path, and stays there until the end of the story.', options: [{ t: 'Say that it isn’t that bad', to: 'town' }] });
visit('labyrinth', 4, { when: (g) => !g.flags.hands, t: '“Down”', do: (g) => ((g.flags.hands = true), pass(g, 3)), to: 'lab.down' });
scene('lab.down', { title: 'The oubliette', enter: (g) => gold(g, 55), text: '“DOWN?” says one of the hands. “Nobody ever says down!”\n\nYou fall, and then it’s dark. This is the kind of place where you put people so that you can forget about them, and all over the floor there’s everything they had in their pockets while they were being forgotten.\n\nBehind a broom closet there’s a door. It leads into another broom closet. The second one leads out.', options: [{ t: 'Get out', to: 'town' }] });

// ---------------------------------------------------------------- the Temple of the Crescent Moon

meet('hat', ['desert', 'plains', 'horns'], {
	text: 'A man with a hat, a whip and a three-day beard comes running toward you. Behind him runs an older man with an umbrella and a suitcase, and behind them runs everybody else.\n\n“THIS belongs in a MUSEUM!” yells the first one, and throws you a little book. It’s full of drawings, and coffee.\n\n“Junior!” yells the older one. “You’re giving away the DIARY?”\n\n“Don’t call me Junior!”\n\nAnd they’re gone. The hat comes back on a gust of wind, and then a hand comes back for the hat.',
	options: [{ t: 'Open the book', do: (g) => ((g.flags.crescent = true), note(g, 'New on the map: the Temple of the Crescent Moon.', 'good')), to: 'hat.book' }],
}, { when: (g) => !g.flags.crescent });
end('hat.book', '“The breath of God,” it says, in small, tidy handwriting. “Only the penitent man will pass. The word of God: only in the footsteps. The path of God: only in the leap.”\n\nUnder that there’s a drawing of a canyon with a door in it, and one of a cup. Next to the cup it says: MILK. EGGS. CALL HENRY.');
SPOTS.crescent = {
	1: { look: (g) => (g.flags.trial > 0 ? 'The blades are stuck, and you know where to duck.' : 'A stone face, forty meters high, with a door in it. The hallway behind the door is full of spider webs and hats, and there isn’t a hole in any of the hats. The holes are lower down.') },
	2: { look: (g) => (g.flags.trial > 1 ? 'You know how it’s spelled now.' : 'A floor made of stones, with a letter on each of them. “The word of God,” said the diary, so you have to spell his name with your feet: Jehovah. Step on a wrong letter, and it breaks. Here and there one is already missing, and you can see just how far down it goes.\n\nThe only question is what it starts with. This temple is very old, and they wrote Latin here.') },
	3: { look: 'You hold your torch over the edge. The floor is moving.\n\n“Snakes,” you say. Why did it have to be snakes?\n\n“Asps,” says your companion. “Very dangerous. You go first.”' },
	4: { look: 'The lid is open. BACK AT FIVE, says a sign, in handwriting that’s three thousand years old and very tired.' },
	5: { look: (g) => (g.flags.trial > 2 ? 'There’s a bridge. You’ve thrown sand on it. You’re still not going to look down.' : 'The path ends. In front of you there’s nothing for thirty meters, and then the path goes on as if that were normal.') },
	6: { look: (g) => (g.flags.trial > 3 ? 'The knight is reading. He lifts one hand without looking up.' : g.flags.trial > 2 ? 'A small room full of candles, and full of cups: golden ones, silver ones, some with stones as big as eggs. In the middle sits a knight, seven hundred years old, who tries to raise his sword at you and falls over.\n\n“You must choose,” he says from the floor. “But choose wisely.”' : 'You can see candlelight on the other side of the gap.') },
};
visit('crescent', 1, { when: (g) => !g.flags.trial, t: 'Walk in with your head held high, like a hero', do: (g) => health(g, -35), to: 'temple.proud' });
visit('crescent', 1, { when: (g) => !g.flags.trial, t: 'Go in on your knees, like the penitent man', do: (g) => (g.flags.trial = 1), to: 'temple.kneel' });
scene('temple.proud', { title: 'The breath of God', text: 'You feel a little breeze on the back of your neck. It takes your hat, and some hair, and a little bit of whatever it is that you keep under your hair.\n\nOnly the penitent man will pass. You’re feeling pretty penitent now.', options: [{ t: 'Go back out, and try it again, lower', to: 'town' }] });
scene('temple.kneel', { title: 'The breath of God', text: 'You kneel, and something goes “swish” exactly where you’d been keeping your head. So you roll, and a second one goes “swish”, and you didn’t even know that there was a second one.\n\n“How did you know about the second one?” asks your companion.\n\n“I slipped,” you say.', options: [{ t: 'Go on', to: 'town' }] });
visit('crescent', 2, { when: (g) => g.flags.trial === 1, t: 'Step on the J', do: (g) => health(g, -25), to: 'temple.j' });
visit('crescent', 2, { when: (g) => g.flags.trial === 1, t: 'Step on the I', do: (g) => (g.flags.trial = 2), to: 'temple.i' });
scene('temple.j', { title: 'The word of God', text: 'The stone goes down, and so do you, all the way up to your shoulders. Your feet are dangling in a great deal of nothing.\n\n“But in the LATIN alphabet,” says your companion, pulling, “it starts with an I.”\n\n“Thank you,” you say.', options: [{ t: 'Climb out', to: 'town' }] });
scene('temple.i', { title: 'The word of God', text: 'I. E. H. O. V. A. You say every letter out loud, one per step, and it’s the most careful spelling you’ve ever done in your life.\n\nOn the other side you notice that you’ve been holding your breath since E.', options: [{ t: 'Go on', to: 'town' }] });
visit('crescent', 4, { when: (g) => !g.flags.sarcophagus, t: 'Look into the coffin', do: (g) => (g.flags.sarcophagus = true), to: 'temple.coffin' });
scene('temple.coffin', { title: 'The coffin room', text: 'It’s lined with silk. There’s a pillow, a glass of water, a jar that says HEART, and another one that says LUNCH. There’s also a purse, and it’s already in your hand, which is going to be hard to explain.\n\nThen a shadow falls on you. It’s three minutes to five.', options: [{ t: 'Say that you can explain', fight: 'mummies', do: (g) => gold(g, 90), to: 'town', ran: 'town' }] });
visit('crescent', 5, { when: (g) => g.flags.trial === 2, t: 'Take a step into nothing', roll: ['constitution', 12], do: (g) => (g.flags.trial = 3), to: 'temple.leap', no: 'temple.noleap' });
scene('temple.leap', { title: 'The path of God', text: 'You put your hand on your heart. You lift one foot, very high, much higher than you need to, and you lean forward.\n\nYour foot comes down on stone.\n\nThere’s a bridge, painted to look exactly like the abyss underneath it. It must have taken somebody years, and the whole time he was probably just hoping that nobody would ever come along with a bucket of sand.', options: [{ t: 'Throw some sand on it', to: 'town' }] });
scene('temple.noleap', { title: 'The path of God', text: 'You lift one foot. You look at the foot. You look at what’s under the foot.\n\nYou put it back down again, on this side. “In a minute,” you say.', options: [{ t: 'Sit down for a while', do: (g) => pass(g, 2), to: 'town' }] });
const cup = (t, to) => visit('crescent', 6, { when: (g) => g.flags.trial === 3, t, do: (g) => (g.flags.trial = 4), to });
cup('Drink from the golden one, with the rubies. It’s fit for a king', 'temple.poorly');
cup('Drink from the plain wooden one', 'temple.wisely');
cup('Drink from the one that says WORLD’S BEST DAD', 'temple.dad');
scene('temple.poorly', { title: 'The room of cups', enter: (g) => (health(g, -Math.round(g.hero.hp * 0.7)), (g.hero.stats.constitution -= 1), note(g, 'Constitution -1.', 'bad')), text: 'It’s delicious. Then your hair is white, and then your hair is on the floor.\n\nAt the last moment your companion knocks the cup out of your hand, and some of it comes back. The hair does. The years mostly do.\n\n“He chose,” says the knight, “poorly.”', options: [{ t: 'Say that it was a trick question', to: 'town' }] });
scene('temple.wisely', { title: 'The room of cups', enter: (g) => { g.hero.stats.constitution += 3; rest(g); note(g, 'Constitution +3. Health and magic are full.', 'big'); }, text: 'That’s the cup of a carpenter.\n\nIt tastes like water. It tastes the way water did when you were a kid and you’d been running around all day.\n\n“You have chosen wisely,” says the knight. He looks at the door behind you, and at the light in it, and then he sits back down with his book. “Take the leap a bit further to the left,” he says, “on the way out. It’s slippery.”', options: [{ t: 'Leave the cup here. It belongs to him', to: 'town' }] });
scene('temple.dad', { title: 'The room of cups', enter: (g) => (learn(g, 'charm'), health(g, 40)), text: 'The knight looks at it, and his lip starts to tremble.\n\n“My daughter made that,” he says. That was seven hundred years ago.\n\nHe asks you to sit down for a moment, and he tells you all about her. It’s neither wise nor poor. It’s just a good hour, in a small room with candles.', options: [{ t: 'Wash the cup, and put it back', to: 'town' }] });

// ---------------------------------------------------------------- the sewers, afterwards

SPOTS.sewers = {
	1: { look: 'You’re under the grate, and it smells like the cat’s revenge.' },
	2: { look: 'Four beds, forty pizza boxes, and headbands in four sizes: blue, red, purple, orange. On the wall there’s a calendar with a very old rat on it, and a list. WHO ATE THE LAST SLICE, it says. There are four answers, and they’re all different.', gift: 'soda' },
	3: { look: 'Eleven tiny little rats in a slipper. Awww.\n\nThen you notice the size of the slipper. No. No, no, no.' },
	4: { look: 'Crates. PROPERTY OF NOBODY, it says on them, in somebody’s handwriting.', gold: 65 },
	5: { look: (g) => (g.quests.donut === 'done' ? 'The throne of bones has a cushion now, and a scratching post. Next to it a rat in a tie is waiting with a clipboard, standing up very straight.' : 'You can hear a cat, and she’s using words.') },
};
visit('nakatomi', 10, { when: (g) => g.quests.donut === 'done', t: 'Climb down, and look around', do: (g) => (g.at = 'sewers'), to: 'town' });

// Potions for the road, from somebody who is not a crook.
// ---------------------------------------------------------------- the video store shelf

meet('trucker', ['east', 'forest', 'hills', 'plains'], {
	text: 'A gigantic freight wagon is parked across the road, and next to it stands a man in a sleeveless shirt with a very confident chin. Somebody has stolen his wagon, he explains. You point at the wagon. “My OTHER wagon,” he says.\n\nIt was taken by a sorcerer who’s two thousand years old and lives under a noodle shop, and there’s green lightning involved, and a wedding. Behind him stands a quiet guy who’s obviously the one doing all the actual work.\n\n“It’s all in the reflexes,” says the man with the chin, and throws his knife up in the air.',
	options: [{ t: 'Go with them, down under the noodle shop', to: 'trucker.under' }, { t: 'Watch where the knife comes down', to: 'trucker.knife' }],
});
end('trucker.under', 'Three men in enormous hats come down on a lightning bolt. The one with the chin fires a warning shot at the ceiling, the ceiling lands on his head, and he sleeps through the whole fight, while the quiet guy beats up everybody in the room and rescues the bride.\n\nThen he wakes up. “Well,” he says, dusting himself off, “we really showed them.” Nobody has the heart to tell him. There’s lipstick all over his mouth, and nobody has the heart to tell him that, either.', (g) => (pass(g, 5), health(g, -8), gold(g, 55)));
end('trucker.knife', 'It comes down in his boot. He looks at it. You look at it. “Meant to do that,” he says, a little higher than before.\n\nThe quiet guy gives you a potion, for the boot, but the man with the chin says that he feels pretty good, actually, and that you should keep it.', (g) => give(g, 'potion'));

meet('arena-general', ['desert', 'plains', 'east'], {
	text: 'You take a wrong door behind a market, and now you’re standing on sand, and fifty thousand people are yelling at you. That’s the problem with doors.\n\nNext to you there’s a man in a dented breastplate, rubbing a handful of dirt between his palms and smelling it. He used to be a general, he says, and then a farmer, for about a day. Up in the good seats, under a sunshade, sits a pale young emperor with a thumb.\n\n“Whatever comes out of that gate,” says the general, “we stay together.”',
	options: [{ t: 'Stay together', to: 'arena-general.shields' }, { t: 'Take a bow. There’s a crowd, after all', to: 'arena-general.bow' }],
});
end('arena-general.shields', 'What comes out of the gate is chariots, and then tigers, because apparently chariots weren’t enough. You stand shoulder to shoulder, and it holds, and when the dust settles, there’s not a sound to be heard in the entire place.\n\nThe general looks around at all of them. “Well?” he yells. “Did you have FUN?”\n\nThey did. They throw flowers, and coins, and a shoe. The emperor’s thumb trembles, and goes up. Later you see the general walking home through a field of wheat, with one hand down in it, and you don’t call after him.', (g) => (pass(g, 3), health(g, -12), gold(g, 60)));
end('arena-general.bow', 'You bow. They love it. You bow again, and there’s a tiger behind you, and they love that even more.\n\nThe general pulls you out by the collar. “Strength and honor,” he says, and then he looks at you for a moment. “Well. Speed and honor.”', (g) => (health(g, -15), gold(g, 25)));

meet('partners', ['east', 'surf', 'plains', 'north'], {
	text: 'Two city guards are standing around a privy at the side of the road. The older one is sitting on it, actually, and he’s been sitting on it since yesterday, because there’s a barrel of black powder underneath that goes off as soon as he gets up.\n\n“Eight days until I retire,” he says. “EIGHT DAYS. I’m way too old for this.”\n\nThe younger one has wild hair and wild eyes, and he’s holding his partner’s hand. “We go on three,” he says.\n\n“ON three? Or one, two, three, and THEN go?”',
	options: [{ t: '“On three”', to: 'partners.on' }, { t: '“And then go”', to: 'partners.then' }],
});
end('partners.on', 'One of them goes on three. The other one goes after three. You go on two, because you’re not stupid.\n\nThe privy ends up on the roof of a bank. The older one lies there in the grass with his pants around his ankles, checking whether everything’s still attached, and the younger one laughs until he has to pop his shoulder back in, which he does on a tree.\n\n“Come over for dinner,” says the older one. “My wife’s cooking.” The younger one shakes his head at you behind his back, very fast.', (g) => (health(g, -6), gold(g, 40)));
end('partners.then', 'They argue about it for another hour. In that hour it starts to rain, and the powder gets wet, and that’s that.\n\n“You see?” says the older one, and gets up, and his legs are so asleep that he falls flat on his face. The younger one is already gone. He’s seen somebody on a ledge, and he’s decided to go up there and jump with him.', (g) => (pass(g, 1), health(g, 15)));

meet('ticket', null, {
	text: 'A boy is standing in the road with half of a golden ticket, and next to him is the most enormous man you’ve ever seen, in a red shirt and a leather jacket, with a cigar.\n\n“You’re in a STORY,” the boy tells you. “Don’t you ever notice? You always meet somebody interesting. There’s always exactly enough gold. And look at everybody around here, not one person in this whole country has a normal name!”\n\n“He does this,” says the enormous man.',
	options: [{ t: '“That’s ridiculous. I decide what I do”', to: 'ticket.no' }, { t: 'Look up, just in case somebody’s reading', to: 'ticket.up' }],
});
end('ticket.no', '“Okay,” says the boy. “So what are your options?”\n\nThere are two of them. You can see them quite clearly. You’ve never thought about that before, and you’d like to stop now.\n\n“Told you,” says the boy. The enormous man kicks open the door of a closet that’s standing in a field, shoots into it without looking, and somebody falls out. “There’s always one in there,” he says, sounding tired. “It costs me a fortune in closets.” He lets you keep whatever the guy had on him.', (g) => gold(g, 35));
end('ticket.up', 'You look up. There’s somebody there.\n\nThey look nice, actually. A bit tired. They should probably drink some water.\n\n“They never wave back,” says the boy. But you wave anyway, and for a moment you’ve got the strangest feeling that everything might turn out all right, because somebody’s come this far with you and hasn’t closed the page.', (g) => health(g, 30));

meet('merchant', null, {
	text: 'A figure in a long coat steps out from behind a tree and opens the coat. It’s lined with bottles.\n\n“What are ya buyin’?” he says.\n\nYou have no idea how he got here. This is the only road.',
	options: (g) => [
		{ t: 'Three healing potions', cost: price(g, 90), do: () => give(g, 'potion', 3), to: 'merchant.thanks' },
		{ t: 'Three Jolts', cost: price(g, 75), do: () => give(g, 'soda', 3), to: 'merchant.thanks' },
		{ t: 'Sell him a potion', note: '20 gold', when: () => has(g, 'potion'), do: () => (take(g, 'potion'), gold(g, 20)), to: 'merchant.thanks' },
		{ t: 'Nothing', to: 'merchant.bye' },
	],
});
end('merchant.thanks', '“Heh heh heh. Thank you,” he says, and closes the coat.\n\nYou turn around once, just once, to see if anybody else is seeing this, and when you turn back, there’s only the tree.');
end('merchant.bye', '“Come back any time,” he says, on an empty road, three days from anywhere.');
