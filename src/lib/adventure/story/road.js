// People you meet on the way (each once per game), nights at the campfire, and
// three places that belong to no quest: the Labyrinth, the Temple of the
// Crescent Moon, and the sewers after the cat has left.
import { arrive, bard, burn, clue, ENCOUNTERS, give, gold, has, health, mate, note, pass, pick, price, scene, take, VISITS } from '../game.js';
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
	text: 'A rope bridge over a gorge. In front of it stands an old man with one eye and very few teeth.\n\n“STOP,” he says. “Who would cross the Bridge of Death must answer me these questions three, ere the other side he see.”\n\nHe clears his throat. “What is your name? What is your quest?” You tell him. It goes well.\n\n“WHAT,” says the old man, and leans forward, “is the airspeed velocity of an unladen swallow?”',
	options: [
		{ t: '“Forty kilometers an hour”', to: 'bridge.thrown' },
		{ t: '“African or European?”', to: 'bridge.won' },
		{ t: '“I do not know that”', to: 'bridge.honest' },
		{ t: '“Blue. No, yel—”', to: 'bridge.thrown' },
	],
});
end('bridge.won', '“What?” says the old man. “I do not know th—”\n\nSomething takes hold of him by the collar, and he goes up, and over, and down, for quite some time.\n\nIn his hut you find what he has collected from everybody else.', (g) => gold(g, 75));
end('bridge.honest', 'He looks at you for a long time.\n\n“Nobody says that,” says the old man. He wipes his eye. “They always GUESS.” He walks you across himself, holding your hand. He gives you a sandwich.', (g) => health(g, 25));
end('bridge.thrown', 'You go up. You go over.\n\nIt turns out that the gorge is not very deep, and that there is a mattress. “I am old,” he calls down, “I am not a MONSTER.”', (g) => health(g, -18), 'Climb up on the other side');

meet('spaniard', ['east', 'forest', 'surf', 'plains'], {
	text: 'On top of a cliff sits a man with a thin mustache and a very good sword. He helps you up the last meter. Then he waits, until you have your breath back.\n\n“You seem a decent fellow,” he says. “I hate to kill you.”\n\n“You seem a decent fellow. I hate to die.”\n\nHe looks at your hand, and counts the fingers. He looks disappointed. He always looks disappointed, after five.',
	options: [
		{ t: 'Fight him, with your left hand', roll: ['dexterity', 14], to: 'spaniard.left', no: 'spaniard.lost' },
		{ t: 'Ask him about the fingers', to: 'spaniard.story' },
	],
});
end('spaniard.left', 'It goes over rocks, up stairs, and once around a tree. You both talk the whole time.\n\n“Why are you smiling?”\n\n“Because I know something that you do not know. I am not left-handed.”\n\nHe laughs so hard that he has to sit down. He spends the afternoon showing you what you did wrong. It is quite a list.', (g) => learn(g, 'dexterity'));
end('spaniard.lost', '“You are wonderful!” he says, and hits you on the head, gently, with the handle. When you wake up, he has put a coat under your head. It is your coat, but still.', (g) => (health(g, -12), pass(g, 3)));
end('spaniard.story', 'He tells you. His father was a great swordmaker. A man with six fingers came. It has been twenty years.\n\nYou do not know what to say, so you do not say anything, and that seems to be right.\n\n“When I find him,” he says, “I have something prepared.” He says it for you. It is very good. It is short, it says who he is, and it says what will happen next.\n\n“Use it,” says the Spaniard, “if you ever need it. Put in your own name.”', (g) => learn(g, 'charm'));

meet('wax', ['surf', 'east', 'forest'], {
	text: 'An old man is standing in front of an old carriage, holding two rags. Next to it stand four more old carriages. Behind those is a fence. It is a very long fence.\n\n“You want to fight a dragon,” he says. It is not a question. He holds out the rags. “First, wash. Then wax. Right hand, wax on. Left hand, wax off.”',
	options: [{ t: 'Do it', note: 'a whole day', to: 'wax.on' }, { t: 'Say that you did not come here to clean', to: 'wax.no' }],
});
end('wax.on', 'Wax on. Wax off. Paint the fence. Up. Down. Your arms fall off, or feel as if. In the evening you have had enough. “You are not teaching me ANYTHING!”\n\n“Show me wax on,” says the old man, and hits at you.\n\nYour hand is already there.\n\nNeither of you says anything. The sea makes a noise. Behind you stand five extremely clean carriages.', (g) => (pass(g, 20), learn(g, 'speed'), learn(g, 'dexterity')));
end('wax.no', '“So,” says the old man. He catches a fly, with two sticks, without looking. He lets it go again. “Then: good luck.”');

meet('bench', null, {
	text: 'At a crossroads stands a bench. On it sits a man in a white suit, very straight, with a box on his knees.\n\n“Hello,” he says. “My name is—” A carriage goes by, and you do not hear it. “Do you want a chocolate?”',
	options: [{ t: 'Sit down, and take one', to: 'bench.sit' }, { t: 'You have to run', to: 'bench.run' }],
});
end('bench.sit', (g) => `You never know what you are going to get. It is ${g.choc}.\n\nHe tells you everything. He has been in a war, he has caught a great many shrimp, he has met three kings, and he once ran across the whole country, because he felt like it. You think that he is making it up. Then a woman walks by with a child, and he stands up, and you have stopped existing.`, (g) => {
	g.choc = pick(g, ['nougat', 'something with a leg', 'orange', 'the good one']);
	health(g, g.choc === 'something with a leg' ? -5 : 30);
});
end('bench.run', '“I ran, too,” says the man. “For three years, two months, fourteen days and sixteen hours.”\n\n“Why did you stop?”\n\n“I was pretty tired,” he says.');

meet('booth', null, {
	text: 'There is thunder, out of a clear sky, and a box of glass is standing on the road. It was not there. Two young men fall out of it, and then a bearded man in a bedsheet.\n\n“Excuse me, noble traveler,” says the first one. “What YEAR is it?”\n\nYou tell them.\n\n“No WAY,” says the second one.',
	options: [{ t: '“Yes way”', to: 'booth.way' }, { t: 'Ask them how all of this ends', to: 'booth.end' }],
});
end('booth.way', '“EXCELLENT!” they say, and play a guitar that is not there. You feel it, though. You feel it in your knees.\n\n“Be excellent to each other,” says the first one, and puts his hand on your shoulder. The man in the bedsheet nods. “The only true wisdom,” he says, “is in knowing that you know nothing.”\n\n“That is US, dude,” says the second one.\n\nThen the box is gone. You are not tired any more.', (g) => { const f = figures(g.hero); Object.assign(g.hero, { hp: f.maxHp, mp: f.maxMp }); note(g, 'Health and magic are full.', 'good'); });
end('booth.end', 'They look at each other.\n\n“There was a statue,” says the first one. “Of you. It was most triumphant.”\n\n“Or was that the dragon?” says the second one.\n\nThey think about it for a long time. “It had teeth,” he says finally.');

meet('catbus', ['forest', 'surf', 'hills'], {
	text: 'It is raining. Next to a small sign in the forest stands something very big and very round, with a leaf on its head. You stand next to it. It does not look at you. You do not look at it.\n\nThe rain falls on the leaf. It falls on you.',
	options: [{ t: 'Give it your umbrella', to: 'catbus.yes' }, { t: 'Walk on. It is only rain', to: 'catbus.no' }],
});
scene('catbus.yes', { title: 'On the road', text: 'It looks at the umbrella. It holds it. A drop falls on it. Its eyes go wide. It waits for the next one. Then it jumps, once, as high as it can, and all of the rain in the forest comes down at the same time.\n\nIt roars. It is the happiest roar that you have ever heard.\n\nTwo lights come through the trees. They are eyes. It is a bus. It is a cat. It is a bus. The sign on its forehead changes, and shows the name of the place that you are going to.', options: [{ t: 'Get in. It is soft', do: (g) => { if (g.trip) g.trip.left = 0; }, to: 'road.on' }] });
end('catbus.no', 'You walk on. After a while you turn around. It is still standing there, with its leaf. It is waving, very slowly, with one claw.');

meet('mission', ['plains', 'desert', 'hills', 'east'], {
	text: 'Two men in black suits, black hats and black glasses sit on a black-and-white cart. It has no doors any more.\n\n“It is a hundred and six miles to the Citadel,” says the tall one. “We got a full bag of oats, half a pack of cigarettes, it is dark, and we are wearing sunglasses.”\n\n“Hit it,” says the other one.\n\nThey do not hit it. They look at you. “We are on a mission from God,” says the tall one. “We need five thousand for an orphanage.”',
	options: [{ t: 'Give them something', cost: 40, to: 'mission.gave' }, { t: 'Say that you are on a mission, too', to: 'mission.too' }],
});
end('mission.gave', '“The band,” says the tall one, and takes off his hat, “thanks you.”\n\nThen you hear it: hooves, a lot of them. Forty riders of the city watch come over the hill, and behind them a marching club, and behind them a woman with a flamethrower.\n\n“That is for us,” says the other one. They go down the hill, through a barn, through a second barn, and through the market of the next town. From then on you have the road to yourself.', (g) => { if (g.trip) g.trip.left = Math.max(0, g.trip.left - 60); });
end('mission.too', '“From who?”\n\n“The king.”\n\nThey look at each other. The tall one shakes his head, full of pity. “That is one below,” he says.');

meet('agents', ['forest', 'north', 'range', 'desert'], {
	text: 'In a field stand a man and a woman with lamps. It is the middle of the day.\n\n“Three circles in the wheat,” says the man. “Cattle, with no blood in them. Lights in the sky. I want to believe.”\n\n“It is a dragon,” says the woman.\n\n“That is what they WANT us to think.”\n\n“There is a dragon,” she says. “I can see it from here.”',
	options: [{ t: 'Say that you have seen the lights, too', to: 'agents.him' }, { t: 'Say that it is a dragon', to: 'agents.her' }],
});
end('agents.him', 'He takes you aside. He gives you a map, on which everything is connected to everything with red string. You cannot use it, but it comes in a very good bag, and in the bag is somebody’s lunch.\n\n“Trust no one,” he says. Then he asks you to hold his lamp.', (g) => (give(g, 'potion'), clue(g, 'believe', 'A man in a field has proof that it is all connected. It is a very large map. The dragon is not on it.')));
end('agents.her', '“THANK you,” says the woman. You can see that it has been a long year. She looks at your cuts, sews two of them, and gives you something for the pain. He is already walking toward the trees with his lamp. “I have to go,” she says. “He will get abducted again.”', (g) => health(g, 45));

meet('tracks', ['hills', 'horns', 'east', 'plains'], {
	text: 'Four boys are walking along the railroad, on the rails, with their arms out. One of them has a comb. One of them is telling a story about a pie-eating contest, and it is disgusting, and you stay to the end.\n\n“We are going to see something,” says the smallest one. He does not say what. They have been walking since yesterday.\n\nBehind them, very far away, something whistles.',
	options: [{ t: '“TRAIN!”', roll: ['speed', 11], to: 'tracks.run', no: 'tracks.jump' }, { t: 'Walk with them for a while', to: 'tracks.walk' }],
});
end('tracks.run', 'You run, all five of you, over the bridge, and the bridge shakes, and the last one is slow, and you carry him under your arm like a loaf of bread.\n\nThen you lie in the grass, and laugh until it hurts.\n\n“You are pretty cool,” says the boy, “for somebody old.”', (g) => learn(g, 'speed'));
end('tracks.jump', 'You jump. It is not far. It is only wet. When you come out of the water, there is a leech, and it is in a place that nobody will ever talk about.', (g) => health(g, -12));
end('tracks.walk', 'In the evening you make a fire. They ask you whether it is scary, what you do. You say yes. They had not expected that.\n\n“I never had any friends later on,” you hear yourself say, “like the ones I had when I was twelve.”\n\nThe fire cracks. “Does anybody?” says the boy with the comb.', (g) => (pass(g, 8), health(g, 40)));

meet('almanac', null, {
	text: 'A carriage with doors that open upwards is standing across the road. It is smoking. Under it lies an old man with white hair, and next to it stands a boy in a red vest, who looks as if he had slept in the wrong century.\n\n“One point twenty-one gigawatts!” calls the old man. “GREAT SCOTT!”\n\n“He means that we need a push,” says the boy.',
	options: [{ t: 'Push', roll: ['strength', 13], to: 'almanac.push', no: 'almanac.back' }, { t: 'Ask what it runs on', to: 'almanac.ask' }],
});
end('almanac.push', 'You push. It rolls. It gets faster. At a certain speed, and you could not say which one, there is a flash, and two lines of fire on the road, and a hat, turning slowly on the ground.\n\nA second later they come back from the other direction. The boy leans out, with a purse. “You lent us this,” he says, “in thirty years.”', (g) => gold(g, 120));
end('almanac.back', 'You push. Something in your back says “crack”.\n\n“That is heavy,” says the boy.\n\n“There is that word again,” says the old man from below. “Is there something wrong with gravity here?”', (g) => health(g, -10));
end('almanac.ask', '“Garbage,” says the old man happily, and looks into your bag. He takes the oldest sandwich, and an apple core, and pours the rest of your water over them.\n\n“Your future has not been written yet,” he tells you. “Nobody’s has. So make it a good one.”\n\nYou take that with you. It is about all that he has left you.', (g) => learn(g, 'intelligence'));

meet('devil', ['plains', 'forest', 'desert'], {
	text: 'Midnight, or it feels like it. Where two roads cross stands a man in a very good suit. He has a contract, and a violin made of gold.\n\n“I bet you,” he says, “that I can play better than you. If you win, this is yours. If not.” He shows you the contract. The small print is moving.',
	options: [
		{ t: 'Take the bet', roll: ['charm', 16], to: 'devil.won', no: 'devil.lost' },
		{ t: 'Read the small print', roll: ['intelligence', 14], to: 'devil.print', no: 'devil.tired' },
		{ t: 'Walk by, whistling', to: 'devil.no' },
	],
});
end('devil.won', 'He goes first. It is like hot oil. A band of demons joins in, and somebody has brought a smoke machine.\n\n“Well, you are pretty good, old son,” you say. “But sit down in that chair right there, and let me show you how it is done.”\n\nHe puts the golden violin down at your feet. It is much too heavy to play. The next goldsmith cries when he sees it.', (g) => gold(g, 300));
end('devil.lost', 'You play. Even the crickets stop, and not in a good way.\n\n“It is only your soul,” says the man, and folds the paper up. “You will not notice it at first.” Then he looks at you again, in the light of the moon, and frowns. “Somebody has already been here,” he says. “Is this a Kapa rental?” He takes some of your blood instead.', (g) => health(g, -Math.round(figures(g.hero).maxHp * 0.3)));
end('devil.print', 'Clause 9: the devil must leave town if somebody corrects his Latin.\n\nYou correct his Latin.\n\nHe turns purple. He turns into a goat, and out of habit you take three steps back. Then he turns into smoke, and his very good suit falls onto the road, with a purse in it.', (g) => (gold(g, 140), learn(g, 'intelligence')));
end('devil.tired', 'You read. You are still reading when the sun comes up. “Take your TIME,” says the man, who has none. At the first ray of light he is gone. You never find out what clause 40 was about.', (g) => pass(g, 8));
end('devil.no', 'You whistle. He listens. “A little flat,” he calls after you. It bothers you for days.');

meet('hobbits', ['hills', 'horns', 'plains', 'range'], {
	text: 'Two very small people are sitting by the road with a pan. They have no shoes on, and a great deal of hair on their feet.\n\n“We have had one breakfast, yes,” says the round one. “But what about SECOND breakfast?”\n\nThe thin one looks tired, and keeps touching something in his pocket. “We are on a long journey,” he says. “We have to throw something into a mountain.”',
	options: [
		{ t: 'Sit down for second breakfast', to: 'hobbits.eat' },
		{ t: 'Ask why they do not simply fly there. On an eagle, say', to: 'hobbits.eagle' },
	],
});
end('hobbits.eat', '“Po-tay-toes,” says the round one. He boils them, he mashes them, and he sticks them in a stew. You have not eaten like this since you left home. You have, in fact, never eaten like this.\n\n“I cannot carry it for him,” he tells you, while the thin one is asleep. “But I can cook.”', (g) => (health(g, 60), give(g, 'potion')));
end('hobbits.eagle', 'The thin one looks at the round one. The round one looks at the pan.\n\nIt goes on for a long time.\n\n“Eleven months,” the thin one says.', null, 'Leave, quietly');

meet('ghost', null, {
	rides: 1,
	text: 'The other passengers have got off, one after the other. Now there is only you, and a very large woman on the seat opposite, in the dark, with a lamp under her chin.\n\n“On this very night,” she says, “ten years ago, along this same stretch of road, there was the worst accident I ever saw.”\n\nShe tells you about it. She does the noise. “And when they pulled the driver from the wreck,” she says, “she looked like THIS.”',
	options: [{ t: 'Scream', to: 'ghost.scream' }, { t: 'Ask whether she knows anything about the dragon', to: 'ghost.ask' }],
}, { rides: ['carriage'] });
end('ghost.scream', 'You scream. She is delighted.\n\nAt the next inn you ask the driver about her. The room goes quiet. “Large?” he says. “With a lamp? It was ten years ago tonight.”\n\nThey do not charge you for the ride.', (g) => gold(g, 30));
end('ghost.ask', (g) => `She lowers the lamp. Nobody ever asks her anything.\n\n“I see her, at night,” says the woman. “From above. ${g.motive === 'egg' ? 'She has built a nest, and she sits next to it, not on it.' : g.motive === 'hoard' ? 'She sleeps on bare rock. A dragon, on bare rock. Somebody has taken away the bed from under her.' : 'She lies down. Then the ground shakes, and she gets up again. Every twenty minutes, the poor thing.'}”\n\nShe gives you a peppermint. Your hand goes right through it.`, (g) => clue(g, 'marge', { egg: 'A ghost in a carriage: the dragon sits next to an empty nest, not on it. Something is missing from it.', hoard: 'A ghost in a carriage: the dragon sleeps on bare rock. Somebody took the hoard from under her.', tunnel: 'A ghost in a carriage: every twenty minutes the ground shakes under the dragon, and she gets up again.' }[g.motive]));

meet('gossip1', null, {
	text: (g) => `In the carriage sit a salesman for bells, a nun, and a man who is hiding something under his coat. It is a chicken.\n\n“I have a cousin with the ${g.motive === 'egg' ? 'Golden Dwarves. They have taken up knitting. All of them. For something with horns' : g.motive === 'hoard' ? 'tax office,” says the salesman. “Prince Mastro has paid in gold that is older than the kingdom. With tooth marks' : 'railroad. The drivers are supposed to blow the whistle in the tunnel, twice, on account of the regulations. They say that something blows back'}.”\n\nThe nun looks out of the window. The chicken looks at you.`,
	options: [{ t: 'Write that down', do: (g) => clue(g, 'coach', { egg: 'A salesman in a carriage: the Golden Dwarves are knitting something very small, for something with horns.', hoard: 'A salesman in a carriage: Prince Mastro pays with gold that is older than the kingdom. It has tooth marks.', tunnel: 'A salesman in a carriage: the trains whistle twice in the tunnel under the Horns, and something answers.' }[g.motive]), to: 'road.on' }],
}, { rides: ['carriage'] });

meet('storm', null, {
	text: (g) => `The north is rough, they said. They were being polite.\n\nThe boat stands on its end, and thinks about it. ${name(g)} is tied to the mast, and has asked to be. In the lightning you see a fin go by, as long as the boat. It goes by for quite a while.\n\n“We are going to need—” says the captain, and you say: “We KNOW.”`,
	options: [{ t: 'Take the wheel', roll: ['strength', 13], to: 'storm.held', no: 'storm.wet' }, { t: 'Hold on to something, and sing', roll: ['charm', 12], to: 'storm.sang', no: 'storm.wet' }],
}, { rides: ['boat'] });
end('storm.held', 'You hold it. You hold it all night, with your teeth together, and scream things at the sky. “Is THAT all you have got?” It is not. But by the morning it nearly is.\n\nThe captain gives you his own hat.', (g) => learn(g, 'strength'));
end('storm.sang', 'You sing about a drunken sailor, and what to do with him. By the third verse the whole crew is singing. By the fifth, so is something under the boat, very low, a little behind the beat. It carries you the rest of the way.', (g) => learn(g, 'charm'));
end('storm.wet', 'You are in the water. Then you are in the boat. Then you are in the water. In the morning somebody finds you in the net, between two cods.', (g) => health(g, -20));

meet('egg-pet', null, {
	text: 'Something in the grass goes “beep”.\n\nIt is a small plastic egg on a chain, with a window. In the window is a very small animal, and it is standing in something. It looks at you. It beeps.',
	options: [{ t: 'Press the left button', to: 'egg-pet.fed' }, { t: 'Leave it', to: 'egg-pet.left' }],
});
end('egg-pet.fed', (g) => `You feed it. You clean it. You turn off the light, and it sleeps. You feel a responsibility that you did not ask for.\n\nTwo hours later it beeps. Four hours later it beeps. ${name(g)} takes it over for the night. In the morning it has wings, waves once, and is gone.\n\nYou look at each other. You are both completely exhausted, and strangely proud.`, (g) => (pass(g, 6), learn(g, 'constitution')));
end('egg-pet.left', 'You walk on. The beeping gets quieter. Then it stops.\n\nIt stops for good. You both know it. Nobody says anything until the evening.');

meet('doors', ['plains', 'desert', 'surf', 'east'], {
	text: 'A stage stands in the middle of the wasteland, with three doors on it, lights, and a man with very white teeth.\n\n“Behind one of these doors,” he says, “is a PRIZE! Behind the other two is a goat.”\n\nYou flinch at the word. You pick the first door. He opens the third one. A goat looks out. It is an ordinary one.\n\n“Do you want to SWITCH?” says the man with the teeth.',
	options: [
		{ t: 'Stay with the first door', do: (g) => (g.door = die(g, 3) === 1), to: (g) => (g.door ? 'doors.prize' : 'doors.goat') },
		{ t: 'Switch', do: (g) => (g.door = die(g, 3) !== 1), to: (g) => (g.door ? 'doors.prize' : 'doors.goat') },
	],
});
end('doors.prize', 'Music. Lights. Something golden falls from the ceiling, and it is paper, but behind the door there is a chest, and that is real.\n\nAt night you do the math. You do it again. It still does not feel right.', (g) => gold(g, 150));
end('doors.goat', 'It is a goat. It looks past you, along the road, as if it had been told to keep an eye open for somebody.\n\n“THANK you for playing!” says the man with the teeth. He gives you a set of steak knives, and a bottle with something red in it.', (g) => give(g, 'potion'));

meet('spoon', ['desert', 'range', 'horns', 'north'], {
	text: 'In a bare room at the end of a long corridor in a ruin sits a bald child in a sheet, and looks at a spoon. The spoon is bending.\n\n“Do not try to bend the spoon,” says the child. “That is impossible. Only try to realize the truth.”\n\n“What truth?”\n\n“There is no spoon.”\n\nNext to him lie two pills, a red one, and a blue one.',
	options: [{ t: 'Take the red one', to: 'spoon.red' }, { t: 'Take the blue one', to: 'spoon.blue' }, { t: 'Ask what you are supposed to eat soup with', to: 'spoon.soup' }],
});
end('spoon.red', 'For one second you see it. Everything is green letters, falling. The room, the child, your own hands. You can read some of it. It says: “For one second you see it.”\n\nThen it is over. But something has stayed. You know now, a little bit before it happens, what is going to happen.', (g) => learn(g, 'intelligence'));
end('spoon.blue', 'You wake up in your bed, and believe whatever you want to believe. You believe that you have slept very well.', (g) => (health(g, 999), pass(g, 8)));
end('spoon.soup', 'The child opens his mouth, and closes it again. He looks at the spoon.\n\nIt is the first time that he has thought about it. When you leave, he is still sitting there, and there is a small line between his eyes.');

// ---------------------------------------------------------------- nights at the campfire

const night = (id, need, texts) => {
	ENCOUNTERS.push({ scene: id, when: (g) => g.day >= need });
	scene(id, { title: 'At the campfire', enter: (g) => health(g, 20), text: (g) => (bard(g) ? texts.bard : texts[CLASSES[g.hero.cls].mate]), options: (g) => [{ t: 'Add some wood, and listen', do: () => (g.flags.friend = (g.flags.friend ?? 0) + 1), to: `${id}.more` }, { t: 'Try to sleep', to: 'road.on' }] });
	scene(`${id}.more`, { title: 'At the campfire', text: (g) => (bard(g) ? texts.bard2 : texts[`${CLASSES[g.hero.cls].mate}2`]), options: on('Sleep') });
};
night('camp1', 3, {
	thief: '“You know,” says Ferris, with his hands behind his head, “I had a big test today. At guild school. On European socialism, or locks.”\n\n“Will you not get into trouble?”\n\n“I have been sick nine times this term,” says Ferris. “It is getting pretty tough coming up with new illnesses. If I go for ten, I will probably have to cough up a lung.”',
	thief2: '“There was a friend,” he says after a while. “Always afraid of everything. His father loved a cart more than him. I took it out for a day, to show him that nothing happens.” He laughs. Then he does not laugh. “Well, something happened. It went out of a window.”\n\nHe pokes the fire. “I have never told him that I was scared, too.”',
	cleric: 'Brother Carlton has folded his clothes. All of them. There is a crease in his socks.\n\n“I grew up in a very big house,” he says. “We had a man who brought the toast. Then I heard the call.” He listens for a moment, as if it could come again. “It had quite a beat, actually.”',
	cleric2: '“They laugh about it at the monastery,” says Carlton. “The dancing. My cousin the most. He is from the west, he came to live with us, he was in one little fight.” He smiles at the fire. “He is cool, you know. I was never cool. But when he was sad, he came to MY room, and said: do the thing.”\n\nHe does the thing, sitting down, only with his arms. It helps.',
	wizard: 'Willow is reading three books at once. One of them is floating.\n\n“Bored now,” says the floating one, in her voice. She closes it quickly.\n\n“That one does that,” says Willow.',
	wizard2: '“I used to be the one who holds the lamp,” she says. “My best friend did the fighting. I looked things up. And then one day I found out that I did not have to look it up any more.” There is a small fire in her hand. It has the wrong color. “Everybody was so proud of me. Nobody asked whether I was all right.”\n\n“Are you all right?” you ask.\n\nThe fire goes out. “Ask me again sometimes,” says Willow.',
	paladin: 'Dame Sarah is not sitting. She has never been seen to sit. She has buried something under a tree: food, water, blades. “For later,” she says.\n\n“For when?”\n\n“You will be glad,” says Dame Sarah.',
	paladin2: '“I was a waitress,” she says, without turning around. You think that you have not heard it right. “I had a lizard. I had big hair. I was going to go dancing on a Friday.” She checks the edge of her sword, and the edge is fine, it was fine an hour ago. “Then a man said: come with me if you want to live.”\n\nThe wind goes through the trees.\n\n“He was nice,” says Dame Sarah.',
	bard: 'They cannot agree who gets to sit next to you. In the end they draw straws. Ferris has brought the straws. Ferris wins.',
	bard2: 'You sing something quiet, without the lute. It is not one of the big ones. It is about a road, and it has no chorus.\n\nWhen you stop, nobody claps. Willow is asleep. Carlton is pretending to be. Dame Sarah is sitting down. All of them have seen it, and nobody mentions it.\n\n“You know,” says Ferris quietly, “it is not actually the hair.”',
});
night('camp2', 12, {
	thief: '“What if we just did not go?” says Ferris. “I mean it. There is a museum in Bayside. There is a parade on Friday. We could be IN the parade.”',
	thief2: 'You think about the parade. You would be good at it.\n\n“I know,” says Ferris after a while. “I know. It is only that nobody ever writes a song about the day that they did not go to school, and everything was fine.” He throws a pine cone into the fire, and it goes up in sparks. “Somebody should.”',
	cleric: '“Do you think that she prays?” asks Carlton. “The dragon.”\n\nYou have never thought about it.\n\n“I do it for her,” he says. “Just in case that she has nobody.”',
	cleric2: '“When I was new, they sent me to a man who had done terrible things,” says Carlton. “I had a whole speech. He said: could you just sit here. So I sat there. Until the morning.” He looks to the west. It is a little orange there. “I think about that a lot, these days. That you can fight somebody, and also sit there.”',
	wizard: '“I looked her up,” says Willow. “She is in the old books. There she is a different color. She was green, and she had a name, and children rode on her.”',
	wizard2: '“And then the books just stop,” says Willow. “Nobody wrote down what happened. They wrote down how many carts of gold there were.” She closes the book, and this time it stays closed.\n\n“If it goes wrong up there,” she says, “write down that I tried to learn her name.”',
	paladin: 'She wakes you in the middle of the night, with a hand on your mouth. You listen. There is nothing.\n\n“That is it,” she whispers. “There is NOTHING. I have not heard nothing for eleven years.”',
	paladin2: 'You sit there next to each other, and listen to nothing. There are crickets in it, and a river, and somewhere a very small bell.\n\n“There is no fate,” says Dame Sarah, “but what we make.” She has carved it into the table at every inn. The innkeepers have started to complain.\n\n“What will you do afterwards?” you ask.\n\nIt takes her a long time. Nobody has ever asked her about afterwards. “I might get another lizard,” she says.',
	bard: 'A crowd has followed you into the forest. There are about thirty of them. They have brought candles, and a flag with your face on it. Dame Sarah has told them that they may stay if they dig a trench.',
	bard2: 'It is a very good trench. In the morning you sign it.',
});

// ---------------------------------------------------------------- the Labyrinth

meet('owl', ['forest', 'east'], {
	text: 'A white owl is sitting on a branch and looks at you. When you blink, a man is standing there. He has enormous hair, a riding crop, and trousers that leave no question open.\n\nHe lets a ball of glass roll over the back of his hand. In the ball you see walls, stairs, and a clock with thirteen hours on it.\n\n“You have something that I want,” says the Goblin King. “Or I have something that you want. I can never remember how it goes. It is the hair.”',
	options: [{ t: '“You have no power over me”', to: 'owl.power' }, { t: 'Take the ball', do: (g) => (g.flags.labyrinth = true), to: 'owl.ball' }],
}, { when: (g) => !g.flags.labyrinth });
end('owl.power', 'He looks at you, deeply hurt. The ball falls down, and bursts like a soap bubble.\n\n“You were supposed to say that at the END,” he says. Then there is only an owl, and it has forgotten which way it wanted to fly.', (g) => learn(g, 'charm'));
end('owl.ball', 'It is a peach.\n\n“Thirteen hours,” says the Goblin King, from everywhere. “It is a long way to travel, and time is short.”\n\nOn your map there is a place now, in the East Forest, that was not there before. It has drawn itself in a different spot each time you look.', (g) => note(g, 'New on the map: the Labyrinth.', 'good'));
SPOTS.labyrinth = {
	1: { look: '“’Allo,” says a very small voice. It belongs to a worm with blue hair and a scarf. “Come inside, and meet the missus.”' },
	2: { look: (g) => (g.flags.danced ? 'The throne is empty. Somebody small is asleep on it, with a helmet over the face.' : 'The Goblin King lies across his throne like a coat. Around him are a hundred goblins, some chickens, and a baby in striped pajamas, who seems to be in charge.') },
	3: { look: 'Stairs. They go up, down, and across. On the ceiling somebody walks past you, and lifts his hat, and the hat stays on.' },
	4: { look: 'A hole, with hands. The hands make a face. “Which way?” says the face. “Up, or down?” You think about it. You have already been down.' },
	5: { look: (g) => (g.flags.stench ? 'You have been here. Everybody knows that you have been here.' : 'It bubbles. It makes a noise, and there is only one noise that it could be. “If you so much as set a foot in it,” says a dwarf with a bag of jewels, “you will smell of it for the rest of your life. It never washes off.”') },
};
visit('labyrinth', 1, { t: 'Ask the worm about the way', when: (g) => !g.flags.worm, do: (g) => (g.flags.worm = true), to: 'lab.worm' });
scene('lab.worm', { title: 'The Labyrinth', text: '“Do not go THAT way,” says the worm. “Never go that way.”\n\nYou thank it, and go the other way.\n\n“If she had gone that way,” says the worm to the missus, “she would have gone straight to the castle.” It is always “she”. He tells it to everybody.', options: [{ t: 'Drink the tea', do: (g) => (health(g, 30), pass(g, 1)), to: 'town' }] });
visit('labyrinth', 2, { when: (g) => !g.flags.danced, t: 'Dance, magic, dance', roll: ['charm', 13], to: 'lab.dance', no: 'lab.trip' });
scene('lab.dance', { title: 'The goblin throne', enter: (g) => ((g.flags.danced = true), give(g, 'icecream'), learn(g, 'charm')), text: 'You remind him of the babe. (What babe?) You throw a goblin. You catch a chicken. For three minutes and forty seconds nobody in this room has ever been sad.\n\nAt the end he stands up, and claps, slowly. “I have reordered time,” says the Goblin King. “I have turned the world upside down. And I have never seen anybody do THAT with a chicken.”\n\nThe baby gives you its ice cream.', options: [{ t: 'Bow', to: 'town' }] });
scene('lab.trip', { title: 'The goblin throne', enter: (g) => (health(g, -10), pass(g, 2)), text: 'You fall over a chicken. A hundred goblins laugh, and stop, and look at the King, to see whether they were allowed to.\n\nHe is laughing, too. They go on.', options: [{ t: 'Give the chicken back', to: 'town' }] });
visit('labyrinth', 3, { when: (g) => !g.flags.stairs, t: 'Jump. Down is probably a matter of opinion', roll: ['intelligence', 14], to: 'lab.stairs', no: 'lab.fell' });
scene('lab.stairs', { title: 'The room of stairs', enter: (g) => ((g.flags.stairs = true), give(g, 'elixir')), text: 'You do not jump down. You jump to where down is not. You land on the ceiling, softly, on both feet.\n\nThere is a chest on it. Of course nobody has ever found it. It has been standing there in plain sight for a thousand years, upside down.', options: [{ t: 'Walk home along the wall', to: 'town' }] });
scene('lab.fell', { title: 'The room of stairs', enter: (g) => health(g, -20), text: 'It is not a matter of opinion.', options: [{ t: 'Lie there for a while', do: (g) => pass(g, 3), to: 'town' }] });
visit('labyrinth', 5, { when: (g) => !g.flags.stench, t: 'Walk over the stones', roll: ['dexterity', 13], to: 'lab.stones', no: 'lab.stench' });
scene('lab.stones', { title: 'The Bog of Eternal Stench', enter: (g) => ((g.flags.stench = 'dry'), gold(g, 130)), text: 'You go from stone to stone, on your toes, and hold your nose with both hands. Behind you every stone goes under, with a remark.\n\nOn the other side a small knight with an eye patch, on a large dog, salutes you. “None may pass without my permission!” he says. You ask for his permission. In all these years, nobody has ever asked. He gives you his savings.', options: [{ t: 'Breathe', to: 'town' }] });
scene('lab.stench', { title: 'The Bog of Eternal Stench', enter: (g) => ((g.flags.stench = 'wet'), note(g, 'You smell. For good. Charm -1. Animals keep a distance.', 'bad'), (g.hero.stats.charm -= 1)), text: 'One foot. It was only one foot.\n\nNobody says anything. ' + 'Your companion moves to the other side of the path, and stays there until the end of the story.', options: [{ t: 'Say that it is not that bad', to: 'town' }] });
visit('labyrinth', 4, { when: (g) => !g.flags.hands, t: '“Down”', do: (g) => ((g.flags.hands = true), pass(g, 3)), to: 'lab.down' });
scene('lab.down', { title: 'The oubliette', enter: (g) => gold(g, 55), text: '“She chose DOWN?” says a hand.\n\nYou fall. It is dark. It is a place where you put people to forget about them. On the floor lies everything that they had in their pockets, while they were being forgotten.\n\nBehind a broom closet there is a door. It leads into a broom closet. The second one leads out.', options: [{ t: 'Get out', to: 'town' }] });

// ---------------------------------------------------------------- the Temple of the Crescent Moon

meet('hat', ['desert', 'plains', 'horns'], {
	text: 'A man with a hat, a whip and a three-day beard is running toward you. Behind him runs an older man, with an umbrella and a case. Behind them runs everybody else.\n\n“THIS belongs in a MUSEUM!” yells the first one, and throws you a small book. It is full of drawings, and coffee.\n\n“Junior!” calls the older one. “You are giving away the DIARY?”\n\n“Do not call me Junior!”\n\nThey are gone. The hat comes back, on a gust of wind, and a hand comes back for the hat.',
	options: [{ t: 'Open the book', do: (g) => ((g.flags.crescent = true), note(g, 'New on the map: the Temple of the Crescent Moon.', 'good')), to: 'hat.book' }],
}, { when: (g) => !g.flags.crescent });
end('hat.book', '“The breath of God,” it says, in small, tidy handwriting. “Only the penitent man will pass. The word of God: only in the footsteps. The path of God: only in the leap.”\n\nUnder it is a drawing of a canyon with a door in it, and of a cup. Next to the cup it says: MILK. EGGS. CALL HENRY.');
SPOTS.crescent = {
	1: { look: (g) => (g.flags.trial > 0 ? 'The blades are stuck. You know where to duck.' : 'A face of stone, forty meters high, with a door in it. Behind the door the hallway is full of spider webs, and of hats, and none of the hats has a hole in it. The holes are lower down.') },
	2: { look: (g) => (g.flags.trial > 1 ? 'You know how it is spelled now.' : 'A floor of stones, with a letter on each of them. Here and there one is missing, and you can see how far down it goes.') },
	3: { look: 'You hold the torch over the edge. The floor moves.\n\n“Snakes,” you say. Why did it have to be snakes?\n\n“Asps,” says your companion. “Very dangerous. You go first.”' },
	4: { look: 'The lid is open. BACK AT FIVE, says a sign. The handwriting is three thousand years old, and very tired.' },
	5: { look: (g) => (g.flags.trial > 2 ? 'There is a bridge. You have thrown sand on it. You are still not going to look down.' : 'The path ends. In front of you is nothing, for thirty meters, and then the path goes on.') },
	6: { look: (g) => (g.flags.trial > 3 ? 'The knight is reading. He lifts one hand, without looking up.' : g.flags.trial > 2 ? 'A small room, full of candles, and of cups: golden ones, silver ones, some with stones as big as eggs. In the middle sits a knight, seven hundred years old, who tries to lift his sword for you, and falls over.\n\n“You must choose,” he says from the floor. “But choose wisely.”' : 'You can see candlelight, on the other side of the gap.') },
};
visit('crescent', 1, { when: (g) => !g.flags.trial, t: 'Walk in with your head held high', do: (g) => health(g, -35), to: 'temple.proud' });
visit('crescent', 1, { when: (g) => !g.flags.trial, t: 'Kneel', do: (g) => (g.flags.trial = 1), to: 'temple.kneel' });
scene('temple.proud', { title: 'The breath of God', text: 'There is a small wind at your neck. It takes your hat, and some hair, and a little bit of the thing that you wear under your hair.\n\nOnly the penitent man will pass. You feel quite penitent now.', options: [{ t: 'Go back out, and try it again, lower', to: 'town' }] });
scene('temple.kneel', { title: 'The breath of God', text: 'You kneel. Something goes “swish”, exactly where you had been keeping your head. You roll, and a second one goes “swish”, and you did not even know that there was a second one.\n\n“How did you know about the second one?” asks your companion.\n\n“I slipped,” you say.', options: [{ t: 'Go on', to: 'town' }] });
visit('crescent', 2, { when: (g) => g.flags.trial === 1, t: 'Step on the J', do: (g) => health(g, -25), to: 'temple.j' });
visit('crescent', 2, { when: (g) => g.flags.trial === 1, t: 'Step on the I', do: (g) => (g.flags.trial = 2), to: 'temple.i' });
scene('temple.j', { title: 'The word of God', text: 'The stone goes down, and so do you, to the shoulders. Your feet are hanging in a great deal of nothing.\n\n“But in the LATIN alphabet,” says your companion, pulling, “it starts with an I.”\n\n“Thank you,” you say.', options: [{ t: 'Climb out', to: 'town' }] });
scene('temple.i', { title: 'The word of God', text: 'I. E. H. O. V. A. You say the letters out loud, one per step. It is the most careful spelling that you have ever done.\n\nOn the other side you find that you have been holding your breath since E.', options: [{ t: 'Go on', to: 'town' }] });
visit('crescent', 4, { when: (g) => !g.flags.sarcophagus, t: 'Look into the coffin', do: (g) => (g.flags.sarcophagus = true), to: 'temple.coffin' });
scene('temple.coffin', { title: 'The coffin room', text: 'It is lined with silk. There is a pillow, a glass of water, and a jar that says HEART, and one that says LUNCH.\n\nThen a shadow falls on you. It is three minutes to five.', options: [{ t: 'Say that you can explain', fight: 'mummies', do: (g) => gold(g, 90), to: 'town', ran: 'town' }] });
visit('crescent', 5, { when: (g) => g.flags.trial === 2, t: 'Take a step into nothing', roll: ['constitution', 12], do: (g) => (g.flags.trial = 3), to: 'temple.leap', no: 'temple.noleap' });
scene('temple.leap', { title: 'The path of God', text: 'You put your hand on your heart. You lift one foot, very high, much higher than you need to. You lean forward.\n\nYour foot comes down on stone.\n\nThere is a bridge. It is painted like the abyss under it. It must have taken somebody years, and all that time he had to hope that nobody would come along with a bucket of sand.', options: [{ t: 'Throw some sand on it', to: 'town' }] });
scene('temple.noleap', { title: 'The path of God', text: 'You lift one foot. You look at the foot. You look at what is under the foot.\n\nYou put it down again, on this side. “In a minute,” you say.', options: [{ t: 'Sit down for a while', do: (g) => pass(g, 2), to: 'town' }] });
const cup = (t, to) => visit('crescent', 6, { when: (g) => g.flags.trial === 3, t, do: (g) => (g.flags.trial = 4), to });
cup('Drink from the golden one, with the rubies. It is fit for a king', 'temple.poorly');
cup('Drink from the plain wooden one', 'temple.wisely');
cup('Drink from the one that says WORLD’S BEST DAD', 'temple.dad');
scene('temple.poorly', { title: 'The room of cups', enter: (g) => (health(g, -Math.round(g.hero.hp * 0.7)), (g.hero.stats.constitution -= 1), note(g, 'Constitution -1.', 'bad')), text: 'It is delicious. Then your hair is white. Then your hair is on the floor.\n\nYour companion hits the cup out of your hand at the last moment. Some of it comes back. The hair does. The years mostly do.\n\n“He chose,” says the knight, “poorly.”', options: [{ t: 'Say that it was a trick question', to: 'town' }] });
scene('temple.wisely', { title: 'The room of cups', enter: (g) => { g.hero.stats.constitution += 3; const f = figures(g.hero); Object.assign(g.hero, { hp: f.maxHp, mp: f.maxMp }); note(g, 'Constitution +3. Health and magic are full.', 'big'); }, text: 'That is the cup of a carpenter.\n\nIt tastes of water. It tastes the way that water tastes when you were a child, and had been running all day.\n\n“You have chosen wisely,” says the knight. He looks at the door behind you, and at the light in it, and sits down again with his book. “Take the leap a bit further to the left,” he says, “on the way out. It is slippery.”', options: [{ t: 'Leave the cup here. It must not pass the seal', to: 'town' }] });
scene('temple.dad', { title: 'The room of cups', enter: (g) => (learn(g, 'charm'), health(g, 40)), text: 'The knight looks at it, and his lip begins to shake.\n\n“My daughter made that,” he says. It was seven hundred years ago.\n\nHe asks you to sit down for a moment. He tells you about her. It is neither wise nor poor. It is just a good hour, in a small room with candles.', options: [{ t: 'Wash the cup, and put it back', to: 'town' }] });

// ---------------------------------------------------------------- the sewers, afterwards

SPOTS.sewers = {
	1: { look: 'You are under the grate. It smells like the cat’s revenge.' },
	2: { look: 'Four beds, forty pizza boxes, four sizes of headband: blue, red, purple, orange. On the wall hang a calendar with a very old rat on it, and a list. WHO ATE THE LAST SLICE, says the list. There are four answers, and all of them are different.', gift: 'soda' },
	3: { look: 'Eleven very small rats in a slipper. Awww.\n\nThen you see the size of the slipper. No. No, no, no.' },
	4: { look: 'Crates. PROPERTY OF NOBODY is written on them, in the handwriting of somebody.', gold: 65 },
	5: { look: (g) => (g.quests.donut === 'done' ? 'The throne of bones has a cushion on it now, and a scratching post. A rat with a tie is waiting next to it, with a clipboard, very straight.' : 'You hear a cat, and she is using words.') },
};
visit('nakatomi', 10, { when: (g) => g.quests.donut === 'done', t: 'Climb down, and look around', do: (g) => (g.at = 'sewers'), to: 'town' });

// Potions for the road, from somebody who is not a crook.
meet('merchant', null, {
	text: 'A figure in a long coat steps out from behind a tree. He opens the coat. It is lined with bottles.\n\n“What are ya buyin’?” he says.\n\nYou have no idea how he got here. There is no other road.',
	options: (g) => [
		{ t: 'Three healing potions', cost: price(g, 90), do: () => give(g, 'potion', 3), to: 'merchant.thanks' },
		{ t: 'Three Jolts', cost: price(g, 75), do: () => give(g, 'soda', 3), to: 'merchant.thanks' },
		{ t: 'Sell him a potion', when: () => has(g, 'potion'), do: () => (take(g, 'potion'), gold(g, 45)), to: 'merchant.thanks' },
		{ t: 'Nothing', to: 'merchant.bye' },
	],
});
end('merchant.thanks', '“Heh heh heh. Thank you,” he says. He closes the coat.\n\nYou turn around once, just once, to see whether anybody else has seen this. When you turn back, there is only the tree.');
end('merchant.bye', '“Come back any time,” he says, on an empty road, three days from anywhere.');
