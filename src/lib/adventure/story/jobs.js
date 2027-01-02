// Notice boards: odd jobs (each once per game), parcels, and monsters with a
// price on their head. This is how an honest hero pays for upgrades, and nobody
// is ever stuck without money. Also the way down into the Black Dwarves' mine
// and the climb up Crom's Peak.
import { distances, give, gold, health, hurt, is, mate, night, note, pass, pick, rest, scene, size } from '../game.js';
import { hours, parcelShare } from '../clocks.js';
import { random } from '../combat.js';
import { AMBUSHES } from '../rules.js';
import { placeById } from '../world.js';

/** Hours until a parcel is due, and until when it is early. Early needs a horse or a carriage, if it is far. */
const withNights = (h) => h + 9 * Math.floor(h / 10);
const early = (km) => Math.max(8, Math.round(withNights(km / 9) * 1.15 + 3));
const due = (km) => Math.round(withNights(km / 4.5) * 1.3 + 12);
const days = (h) => (h < 36 ? `${h} hours` : `${Math.round(h / 24)} days`);
const pay = (g, base) => Math.round((base * size(g) * (1 + g.hero.level * 0.12)) / 5) * 5;
const name = (g) => mate(g).name;

/**
 * ad: what the note says. text: what you find. pay: gold before the level bonus.
 * options: [label, roll or 'fight:id' or null (always works), what happens, if you fail]
 * where: regions, or everywhere. hurts: percent of full health it costs if you fail (30 if missing).
 */
export const JOBS = {
	ghosts: { ad: 'SOMETHING STRANGE IN MY NEIGHBORHOOD. Who am I going to call? Apply within.', pay: 70, hours: 4, text: 'It’s the hotel’s cold buffet, and it’s floating. Right behind it floats something round and green that’s eating its way through, plate by plate, and everything that goes in at the top falls right back out at the bottom.\n\n“He was a guest,” whispers the manager. “He never checked out.”', options: [
		['Catch it between two beams of light', ['intelligence', 13], 'You have two lamps, a mirror and a bad feeling. People have told you never, ever to cross the light, so you cross the light.\n\nThere’s a bang, then a smell, and then a very clean room. “I feel so FUNKY,” says your companion, who’s covered in it.', 'It goes through you. Not past you, THROUGH you. You’re going to be tasting cold ham for a week.'],
		['Offer him a room with breakfast', ['charm', 13], 'He thinks it over and holds up three fingers, and you settle on two breakfasts. He’s still there today, and he pays in advance, so he’s actually the best guest they’ve got.', 'He takes the offer as an insult, and then he takes a bite out of you.'],
	] },
	cage: { ad: 'WANTED: somebody to guard our wicker man until Friday. Unmarried, if possible.', pay: 55, hours: 8, hurts: 40, text: 'It’s a man made out of wicker, as tall as a house, with a door in his stomach. The villagers couldn’t be friendlier. They’d just like to know if you happen to be unmarried, by any chance, and they’ve already baked something with your name on it.', options: [
		['Guard it from the OUTSIDE', null, 'They invite you in eleven times. It’s so much warmer in there, they say. It’s going to be MUCH warmer.\n\nYou stay right where you are. On Friday they pay you, a little disappointed, and burn the salad instead.'],
		['Go in for a minute. It’s raining', ['strength', 14], 'You hear the bolt. You hear the singing. And then they hear you, coming out through the left leg.\n\nThey pay you in full, on the understanding that you’ll never talk about it.', 'You get out in the end. But they’d put a beehive in there with you, for good luck, and the bees come along.'],
	] },
	dance: { ad: 'Town has forbidden DANCING. Barn, midnight. Bring shoes.', pay: 60, hours: 5, hurts: 20, text: 'Forty teenagers are standing around in a barn, in a circle, staring at the floor, while the reverend is outside in the dark writing down names.\n\n“From the oldest of times,” says the boy in the middle, “people danced.” Then he looks at you. “Somebody has to go first.”', options: [
		['Go first', ['dexterity', 12], 'You kick off your Sunday shoes, and after that it all gets a bit blurry. There was a tractor, there was glitter, and at some point the reverend himself was in the middle of the circle, and he was better than all of you.', 'You go first, and then you go through the floor. But they’re laughing now, and somebody starts tapping one foot, and then both.'],
		['Talk to the reverend', ['charm', 14], '“There is a time to every purpose,” you say. “A time to mourn. And a time to dance.” It’s right there in his own book, so he looks it up. He’d always turned the page at that part.', 'The reverend shows you his list, with the names of everybody who’s going to be punished. You’re at the top of it.'],
	] },
	gum: { ad: 'I HAVE COME HERE TO CHEW GUM AND CATCH THIEVES. I am out of gum. Need partner.', pay: 80, hours: 3, text: 'He has shoulders like a wardrobe, and he’s holding out a pair of dark glasses. “Put them on.”\n\n“Why?”\n\n“PUT THEM ON!”\n\nIt takes the two of you eight minutes to reach an agreement on that, and it costs you a tooth each. Then you put them on, and through the glasses you can see what’s really there. Every sign in the market says OBEY, and the cheese seller doesn’t have any skin.', options: [
		['Help him with the cheese seller', 'fight:bandits', 'You come out of it covered in cheddar. “They live,” says the big man, breathing hard. “They really do.” He gives you half of the reward and half of the gum.', 'The cheese seller has friends, and you leave the market a lot faster than you came. “I told you,” says the big man. “I’m all out of gum.”'],
		['Take the glasses off again. Slowly', null, 'It’s just cheese. It’s just some guy. “You’ll be back,” says the one with the shoulders, and he pays you for the eight minutes.'],
	] },
	bees: { ad: 'BLACK KNIGHT will not let anybody over the ford. Have asked nicely.', pay: 75, hours: 3, hurts: 20, where: ['forest', 'east', 'hills', 'plains'], text: '“None shall pass,” says the Black Knight.\n\nThe ford is about as deep as a dinner plate, so you could just walk around him. But he’d notice, and you can tell that it would break his heart.', options: [
		['Fight him, very politely', ['strength', 13], '“’Tis but a scratch,” he says, about the arm. “It is just a flesh wound,” he says, about the other one.\n\nIn the end you carry him home, and it takes four trips. He’s calling it a draw.', 'He bites your leg off. Well, he says he does. It’s more of a nibble.'],
		['Ask what HE wants to pass', ['charm', 13], 'He actually has to think about that one. He’s been standing here for eleven years. “The time?” he says.\n\nSo you teach him how to play cards, and by the time you leave, he’s letting anybody through who can beat him at it. That’s everybody.', '“NONE,” says the Black Knight, “shall pass.” You’d been hoping for more of a conversation.'],
	] },
	baby: { ad: 'Babysitter needed. One evening. He is a VERY good boy. Pays well. Pays really well.', pay: 90, hours: 6, hurts: 40, text: 'He’s five years old, in a black suit and a little cap, and when he looks at you, all of the candles behind him go out.\n\n“It’s all for you, Damien!” calls somebody from the roof.\n\nThe parents are already in the carriage, and they’re driving pretty fast.', options: [
		['Read him a story', ['charm', 13], 'You read him the one about the caterpillar who’s always hungry, and he listens with his mouth wide open. “Again,” he says, in four voices.\n\nBy the ninth time through he’s fast asleep, with his thumb in his mouth and the number of the beast behind his ear. You turn down the lamp.', 'He doesn’t like the story. He looks at the bookshelf, and then the bookshelf falls on you, all by itself.'],
		['Set up paint cans on the stairs, just in case', ['intelligence', 13], 'Around midnight two burglars show up. They come up the stairs, and then they go down the stairs, and along the way they get to know an iron, a blowtorch, and a spider.\n\nThe boy laughs his head off, just like any other kid. It’s the first time, says his mother, and she starts to cry.', 'You’d forgotten about the third can. More precisely, you’d forgotten WHERE you hung the third can.'],
	] },
	piano: { ad: 'MOVERS. One piano. One staircase. Fair pay.', pay: 50, hours: 4, hurts: 35, text: 'It’s a very long staircase, a hundred and thirty-one steps of it, and the house is at the top. At the bottom are you, the piano, a thin man, and a fat man with a tiny mustache.\n\n“This is a fine mess,” says the fat man, although nothing has even happened yet.', options: [
		['Push', ['strength', 13], 'So you push, and it takes you the whole afternoon, and when you finally get to the top, a man comes strolling along and mentions that you could’ve just taken the road.\n\nNobody says a word. Then all four of you carry it back down and bring it up by the road. It’s a matter of honor.', 'You get to hear every single one of the hundred and thirty-one steps. In a way, it’s music.'],
		['Take the wheels off first', ['intelligence', 12], 'It stays exactly where you put it. The thin man scratches his head, because he’s never seen it do that before. “Well,” says the fat man, gazing off into the distance, “I NEVER.”', 'You take the wheels off. Then you take the legs off. Then, and nobody can quite say how, it’s firewood.'],
	] },
	clown: { ad: 'Paper boats going missing at the drain on Main Street. Do NOT send children.', pay: 85, hours: 3, hurts: 45, text: 'It’s been raining, and there’s a drain at the side of the road, and down there in the dark are two yellow eyes, a white face, and a red balloon.\n\n“Hiya,” says the face. “Do you want your boat?”', options: [
		['“No”', null, '“No?”\n\n“No.”\n\nHe thinks about that for a moment. “It floats,” he tries. “They ALL float.”\n\n“Yeah, I can see that.” You put a board over the drain, and a rock on top of the board, and it turns out that this would’ve done the job the whole time.'],
		['Tell him what you’re really afraid of', ['constitution', 14], 'So you tell him about turning forty. You tell him about that thing you said to your father. You tell him how you’ll walk into a room sometimes and just stand there, because you can’t remember what you came for.\n\nHe’s never had anybody put it like that before, and he’s gone pretty pale under the paint. “I only do spiders,” says the clown, and floats away.', 'He turns into it, and it’s worse than you remembered. It has your father’s voice, and it wants to know what you do for a living.'],
	] },
	cobra: { ad: 'KARATE TOURNAMENT. Under eighteen. We need a referee with good nerves.', pay: 65, hours: 5, where: ['east', 'surf', 'desert'], text: '“Sweep the leg,” hisses a man in black at the edge of the mat.\n\n“Do you have a problem with that?”\n\n“No, sensei.”\n\nA skinny kid with one good leg gets to his feet, and raises both of his arms, and then one of his knees, until he looks like a heron. The whole place goes quiet, and everybody turns to look at you.', options: [
		['A kick to the face is against the rules. Say so', ['constitution', 13], 'So you say so, right into the loudest silence you’ve ever heard.\n\nThen the skinny kid smiles. “I would’ve missed anyway,” he says, and the other one laughs. It’s the first time that anybody has let him.', 'You open your mouth to say something. The foot goes right past it. Mostly past it.'],
		['Look the other way', null, 'You look the other way. Behind you there’s a sound, then a roar, and then somebody is getting carried around on somebody’s shoulders.\n\n“Was that legal?” asks one of the moms.\n\n“They’re going to be arguing about that for forty years,” you say.'],
	] },
	pottery: { ad: 'My wife makes pots at night with somebody I cannot see. Please advise.', pay: 60, hours: 5, hurts: 20, text: 'It’s dark, and she’s sitting at the wheel, and the clay is going up and down all by itself. There’s a very slow song playing, even though nobody is singing it.\n\n“Sam?” she says.\n\n“I’m Gary,” whispers the husband, who’s hiding behind the curtain with you. “Who’s SAM?”', options: [
		['Ask for a sign', ['intelligence', 13], '“If you’re here,” you say, “move that coin.”\n\nA coin floats across the room and settles into her hand, and she holds on to it for a while. Then she looks over at the curtain. “He says it’s all right,” she tells Gary. “He says that you should fix the gutter.”\n\nAnd it is all right. He fixes the gutter.', 'You ask for a sign. You get the pot.'],
		['Take Gary home, and teach him pottery', ['charm', 12], 'He’s terrible at it. He makes an ashtray, and nobody in that house even smokes.\n\nShe’s put it on the mantelpiece, right in the middle.', 'He makes a pot with your face on it. It’s not a friendly pot.'],
	] },
	shark: { ad: 'LOST AT SEA: my husband. Or my boat. Whichever you find first.', pay: 85, hours: 7, hurts: 35, where: ['north', 'east', 'surf'], text: 'You find both. The boat is lying on a sandbank, and the husband is sitting in it, and he’s built himself a radio out of coconuts.\n\n“It was going to be a three-hour tour,” he says.\n\nThere are seven of them out here, and one of them is a professor who can build absolutely anything, and it hasn’t once occurred to him to fix the hole.', options: [
		['Fix the hole', ['intelligence', 12], 'You put a plank over it. The professor looks at the plank, and he keeps on looking at it for a very long time. “Huh,” says the professor.', 'You fix the hole. Then the little guy in the red shirt sits down on it.'],
		['Tow them home', ['strength', 14], 'You tow them, and they sing the whole way back. It’s just the one song, and it explains in great detail how they got there, and you were THERE.', 'The rope breaks. It’s never not broken, they tell you.'],
	] },
	hedge: { ad: 'Hotel needs winter caretaker. All work. Some play.', pay: 95, hours: 20, hurts: 40, where: ['range', 'north', 'horns', 'hills'], text: 'It’s a huge hotel, way out in the snow, and there’s nobody in it, apart from two girls in blue dresses who are standing in the hallway, holding hands.\n\n“Come and play with us,” they say.\n\nIn the big hall there’s a typewriter, and next to it there are four hundred pages, and every one of them says the same thing.', options: [
		['Play with them', ['dexterity', 12], 'You play hide-and-seek with them all night long, and they’re incredibly good at it, on account of not being there. In the morning they’re standing at the window, waving.', 'You play tag. They’re cold, and they’re a lot faster than they look.'],
		['Correct the four hundred pages', ['constitution', 13], 'You start by putting in some commas. Around page two hundred there’s something like a plot, and by the end it’s about a boy who only ever wanted his father to come out of that room.\n\nIt’s pretty good, actually. In the spring somebody buys it.', 'All work and no play makes you a dull hero. All work and no play makes you a dull hero. All work'],
	] },
	pig: { ad: 'SHEEPDOG TRIALS on Saturday. My dog is sick. I have a pig.', pay: 55, hours: 6, hurts: 15, where: ['plains', 'east', 'hills'], text: 'The farmer is tall and hardly says a thing. The pig is small and says quite a lot, mostly to the sheep. He asks them how they’re doing today. He says please.\n\nEverybody in the stands is laughing.', options: [
		['Teach the pig the password', ['intelligence', 12], '“Baa-ram-ewe,” says the pig.\n\nAnd the sheep line up, and walk through the gate two by two, as if they were on their way to church, and there isn’t a sound from the stands.\n\n“That’ll do, pig,” says the farmer. He turns away for a moment, because he’s got something in his eye. So does everybody else.', 'You get one word of it wrong, and it turns out to be a very bad word. The sheep take it personally, and they run right over you.'],
		['Dress up as a dog', ['charm', 15], 'You come in second, and nobody can explain it. The pig comes in first.', 'You come in last. They give you a biscuit, and it’s not even a pink one.'],
	] },
	sixth: { ad: 'My son says that he sees dead people. Is this normal?', pay: 60, hours: 3, text: 'He’s sitting in a tent that he’s made out of a red blanket.\n\n“They don’t know that they’re dead,” he whispers. “They only see what they want to see.”\n\nYou look at your companion. You look at your own hands. When was the last time that anybody held a door open for you?', options: [
		['Ask him what they want', ['charm', 12], '“They want help,” says the boy, slowly.\n\nSo the two of you go looking, and you find a letter behind a cupboard, a ring under a floorboard, and a recipe for soup, and after that it’s quiet in the tent. “You’re alive,” he tells you on the way out. “I checked.”', '“You,” says the boy. You laugh. He doesn’t. You sleep pretty badly for a week.'],
		['Pinch yourself', null, 'It hurts. “Good,” you say.\n\n“That’s what the last one did,” says the boy.\n\nThe mother pays you, looking a little to the left of where you’re standing.'],
	] },
	sock: { ad: 'House-elf. Works for free. Looking for ONE (1) sock.', pay: 45, hours: 2, hurts: 30, text: 'He has ears like a bat, a pillowcase for a shirt, and enormous eyes, and whenever he makes a mistake, he irons his own hands. Behind him stands his master, with long white hair and a cane, telling you how lucky the little guy is to have it so good here.\n\nYou have a sock. You have two, in fact.', options: [
		['Put a sock into the master’s book, and give it back to him', ['dexterity', 12], 'He tosses the book to the elf without even looking, and the elf opens it.\n\n“Master has given Dobby—”\n\nNo, you think, he’s called something else around here. But you’ll never forget that face.', 'The master looks at the sock. “Is this YOURS?” he says. It turns out that the cane isn’t only for walking.'],
		['Buy him free', null, 'It costs you the entire reward, plus the sock. He stands there in the road, wearing one sock, looking up at the sky.\n\nThe next morning there’s a purse on your bed. He worked the night shift for you, and he got PAID for it, says the note, and he’s underlined that four times.'],
	] },
	heist: { ad: 'Eleven people wanted. We have ten.', pay: 120, hours: 9, hurts: 40, where: ['east', 'desert', 'hills', 'sky'], text: '“You’d need at least a dozen guys doing a combination of cons,” says a man with very good hair. The other man with very good hair is eating.\n\nThe plan is up on the wall, and it involves three casinos, a Chinese acrobat, and a power cut. You’re box number eleven, and all it says in the box is: LOOK TRUSTWORTHY.', options: [
		['Look trustworthy', ['charm', 14], 'You stand next to a door and look trustworthy, and it’s the hardest thing that you’ve ever done with your face.\n\nAfterwards you all stand in front of a fountain together, and nobody says anything, and then, one after the other, they walk away. It was the best night of your life, and the only part of it that you saw was a door.', 'The guard looks at you. “You look VERY trustworthy,” he says. It sounds a lot like a question.'],
		['Say that you’re the inside man. For the casino', ['intelligence', 14], '“We know,” says the first one. “That’s step nine.” And he hands you the envelope that he’d already prepared for it.', '“We know,” says the first one. “We just wanted to hear you say it.” Then they throw you into the fountain.'],
	] },
	fluke: { ad: 'Whale stuck in the bay. Children very sad. Bring rope, or a song.', pay: 70, hours: 5, where: ['north', 'east', 'surf'], text: 'He’s lying behind the breakwater, black and white, with a fin that’s flopped over to one side, and there’s a boy sitting on the rocks, playing the harmonica for him.\n\nOn the other side of that wall is the whole sea.', options: [
		['Lead him to the wall, and raise one arm', ['charm', 13], 'You stand on the rocks. The boy starts running. You raise one arm, for no other reason than that it feels like the thing to do.\n\nAnd he jumps. He jumps right over you, and for a moment there’s nothing else in the whole world but a whale, and a million drops of water with the sun in them.\n\nThen he’s out. The boy keeps waving for a long time.', 'You raise one arm, and he jumps. He doesn’t jump quite OVER you.'],
		['Take the wall apart', ['strength', 13], 'It’s nowhere near as beautiful, and it works just as well. The whale swims out through the gap, giving you a slightly surprised look on the way.', 'One of the stones falls on your foot. It’s also the only one that moves.'],
	] },
	tomb: { ad: 'Archaeologist (f), two crossbows, seeks somebody to hold the torch.', pay: 90, hours: 8, hurts: 40, where: ['desert', 'north', 'range', 'horns', 'forest'], text: 'She does a handstand on the edge of a cliff, just because she can. Then she jumps, grabs a ledge, and works her way up along it using nothing but her arms.\n\n“Coming?” she calls down.\n\nYou look around for some stairs. There are stairs.\n\nInside the hall are three levers, a block that you can push, and a tiger.', options: [
		['The block, onto the plate', ['intelligence', 13], '“Hm,” she says. It’s a small sound, and a very satisfied one. A door swings open and plays five notes.\n\nYou walk out of there with an idol, and then she goes home and locks her butler in the freezer. You didn’t ask.', 'You push the block onto a plate. It was the other plate. This is the one that opens the cage with the tiger in it.'],
		['The tiger', 'fight:wolves', 'It wasn’t a tiger. It was three wolves behind a tiger. “That’s new,” she says.', 'It wasn’t a tiger. It was three wolves behind a tiger, and you leave through the window.'],
	] },
	dinner: { ad: 'Dead uncle must attend party. Two days. Sunglasses provided.', pay: 80, hours: 10, where: ['east', 'surf', 'desert'], text: 'His name is Bernard, and he’s wearing sunglasses and a smile. He’s been dead since Friday, and his two nephews have tied his shoelaces to their own.\n\n“Everybody LOVES him,” says the first one. “They just can’t find out.”', options: [
		['Sit next to him, and wave with his arm', ['dexterity', 13], 'He dances. He goes water-skiing. He wins at cards, twice. By the end of the evening three different people have told you that he’s never been such good company.', 'The arm comes a bit further than you’d planned.'],
		['Tell everybody the truth', ['charm', 14], '“He’s dead,” you say, and everything goes silent.\n\n“HA!” says somebody. “Classic Bernie!” And they carry him around the pool on their shoulders.', '“He’s dead,” you say. After that things move extremely fast, and then you’re in the pool.'],
	] },
	wish: { ad: 'Found: lamp. Blue man in it. Will not stop SINGING.', pay: 70, hours: 3, hurts: 20, where: ['desert', 'plains', 'east'], text: 'First there are three of him, then he’s a sheep, and then he’s a talk show host. He’s been stuck in there for ten thousand years, and it’s given him SUCH a crick in the neck.\n\n“You ain’t never had a friend like ME,” he explains, with a full band.\n\nThe owner is lying under the table with a cushion over each ear. “I’ve used up two wishes,” he says. “Both of them were for quiet.”', options: [
		['Tell him to use the third one for the blue man', ['charm', 12], '“I wish,” says the man under the table, “that you were free.”\n\nThe music stops. The blue man looks at his wrists, and there’s nothing on them. Then, for the first time ever, he says something very quietly, and it’s: “Quick, ask me for the Nile.”\n\n“I wish for the Nile.”\n\n“NO WAY!” says the blue man, and he laughs until he cries, and then he only cries.', '“I wish for a SANDWICH,” says the man. You were so close.'],
		['Sing along', ['constitution', 12], 'You sing with him until the sun comes up, and it turns out that in all that time nobody had ever taken the harmony. He goes to bed in his lamp, hoarse and happy.', 'You sing along. By four in the morning there are two people under the table.'],
	] },
	mirror: { ad: 'Do not say his name five times in front of the mirror. My brother is at four.', pay: 75, hours: 2, hurts: 40, text: 'The brother is standing in the bathroom with a big grin on his face. The mirror is all fogged up, and something behind it is humming.\n\n“Don’t,” says everybody.\n\nHe takes a breath.', options: [
		['Put a sandwich in his mouth', ['speed', 12], '“Cammmph,” says the brother.\n\nYou wait. The mirror waits. Then a hand with a hook slowly comes out of the glass, takes the other half of the sandwich, and goes back in.', 'You’re too slow. He says it for the fifth time, and a man with a hook for a hand steps out of the mirror, together with about nine thousand bees.'],
		['Say a different name, five times', ['intelligence', 13], 'You go with the tax collector, and he’s there immediately, in a towel, and very surprised about it. The one behind the mirror takes a good look at him and decides to leave it at that. Even he has limits.', 'You pick the wrong one. This one has a striped suit and green hair, and wants to get married.'],
	] },
	garden: { ad: 'HEDGE TRIMMER. Must be good with hands. Must HAVE hands.', pay: 50, hours: 5, hurts: 15, where: ['east', 'plains', 'surf'], text: 'The last gardener had scissors for fingers, she tells you, and he was an artist. There’s a dinosaur, and a ballet dancer, and a hand, and all of them are made out of leaves. Then something happened, and he went up to live in the castle, and ever since then it’s snowed here at Christmas.\n\n“It never used to snow,” says the old lady.', options: [
		['Trim very, very carefully', ['dexterity', 13], 'You go around the dinosaur once, and you only take off what’s grown since he left, and when you’re done, you can see how he meant it to look.\n\nOn your way out you feel something on your face, so you look up. It’s snowing.', 'It used to be a dinosaur. Now it’s a chicken. She says that she likes it, and she’s a terrible liar.'],
		['Leave them as they are, and rake the leaves', null, '“Yes,” says the old lady after a while. “That’s better.” And when she thinks that you’ve gone, it starts to snow, and she dances a little in it.'],
	] },
	arena: { ad: 'FIGHT CLUB. We cannot tell you anything about it.', pay: 110, hours: 4, where: ['east', 'hills', 'desert', 'forest', 'surf'], text: 'You’re in a cellar, with fifty shirtless men standing around in a circle. The first rule, says the one in the red leather jacket, is that you do not talk about it.\n\n“So how did the notice get on the board?” asks your companion.\n\nEverybody looks at everybody.', options: [
		['Fight', 'fight:bandits', 'Afterwards you’re all lying on the floor. You’ve never felt so alive, and you’ve rarely felt so stupid. Somebody hands out soap.', 'It’s your first night, so you have to fight. You had to.'],
		['Tell the one in the red jacket that there’s nobody next to him', ['intelligence', 14], 'He turns to his friend, and there’s nobody there. There’s never been anybody there. He has to sit down on the stairs.\n\n“You’ve met me,” he says finally, “at a very strange time in my life.” Then he closes the club. It’s a book club now, and you don’t talk about that one either.', '“His name is Robert Paulson,” say fifty men, for some reason, all at once. You leave.'],
	] },
	photo: { ad: 'PET DETECTIVE on vacation. Dolphin gone. Substitute wanted.', pay: 75, hours: 4, where: ['east', 'surf', 'north'], text: 'There’s an empty pool, and a sad trainer, and on the floor there’s one little orange stone that fell out of a ring. Eleven people own a ring like that, and all eleven of them once lost the same big game, because of one bad kick.\n\n“Alllrighty then,” you hear yourself say.', options: [
		['Find out who’s still angry about that kick', ['intelligence', 14], 'It’s the kicker himself. LACES OUT, he’s written on the wall of his attic, four hundred times, because he’s sure that somebody held the ball the wrong way around.\n\nYou find the dolphin in his bathtub, and he’s fine, he’s even put on a little weight. “It wasn’t my FAULT,” sobs the kicker, and you pat him on the back until the trainer comes.', 'You accuse the mayor’s wife. It wasn’t the mayor’s wife.'],
		['Ask the other animals', ['charm', 13], 'You ask a parrot, a skunk and a very old turtle, and you do it with your entire face. People stop and stare.\n\nThe skunk had known the whole time.', 'The skunk answers, the only way that a skunk knows how.'],
	] },
	bus: { ad: 'DRIVER NEEDED. Stagecoach to the coast. MUST NOT SLOW DOWN.', pay: 95, hours: 3, hurts: 50, where: ['east', 'surf', 'plains', 'desert'], text: 'They weren’t kidding. There’s a barrel of black powder under the stagecoach, and somebody has rigged it so that it blows up as soon as the horses go any slower than a gallop. There are fourteen passengers on board. The driver has fainted, and the reins are in the hands of a young woman who lost her license for galloping.\n\n“Pop quiz, hotshot,” says a voice from a speaking tube, and it’s enjoying itself way too much. “There’s a bomb on a stagecoach. Once it goes fifty, the bomb is armed. If it drops below fifty, it blows up. What do you do? WHAT do you do?”\n\nUp ahead there’s a bridge. Well, there’s most of a bridge.', options: [
		['Tell her to go FASTER', ['speed', 14], 'Fourteen passengers scream, and so do six horses. The stagecoach goes up, and it stays up for much longer than a stagecoach should, and then it comes down on the other side, on all four wheels, and nobody will ever be able to explain that to you.\n\nEverybody gets off over a plank, one after the other, at a gallop. “You know,” says the young woman, when it’s all over and you’re lying on the ground in each other’s arms, “these things never last.”', 'You make it over, but your stomach doesn’t. Everybody gets off in time, though, and then the empty stagecoach rolls across an airfield, all by itself, and into a parked airship. You can see the fireball from three towns away.'],
		['Climb underneath, and have a look at the barrel', ['dexterity', 14], 'You’re lying on a little board with wheels on it, underneath a galloping stagecoach, with a knife between your teeth. There’s a red string and there’s a blue string. You take the cork out of the barrel instead, and the powder just runs out onto the road for the next two miles.\n\nThere’s a long silence from the speaking tube. “That’s not how this WORKS,” it says.', 'There’s a red string, and there’s a blue string, and there’s your sleeve, and your sleeve is now attached to a wheel.'],
	] },
	island: { ad: 'PRISON ISLAND TAKEN OVER BY ANGRY GENERAL. Seeking chemist and old man.', pay: 100, hours: 6, hurts: 45, where: ['surf', 'east', 'north'], text: 'A general has locked himself up in the old prison on the island with eighty-one tourists and some bottles, and in the bottles there are green glass pearls, all lined up on a string, and if you drop just one of them, you can say goodbye to the whole bay.\n\nSo they’re sending a nervous chemist who collects old records, and an elegant old man with a beard, who’s the only person who ever got out of there. They’ve let him have a haircut and a nice suit first. He insisted.\n\n“I’ll do my best,” says the chemist.\n\n“Your BESHT?” says the old man, and he sighs for quite a while. “Losersh alwaysh whine about their besht.”', options: [
		['Follow the old man in through the furnace', ['dexterity', 14], 'He rolls underneath the flames, because he counted the rhythm of them thirty years ago and never forgot it. Then he opens the door for you from the inside. “Welcome to the Rrrock,” he says, and he says it as if he owned the place.\n\nBy sunrise the pearls are safe, and the chemist is on his knees out on the pier with a green torch in each hand, waving at absolutely everybody. The old man? Oh, he drowned. Terrible. Washed right out to sea. You say so to everybody who asks, and somewhere behind you a boat leaves very quietly.', 'He counted. You didn’t. Your eyebrows will grow back.'],
		['Talk to the general', ['charm', 15], 'It turns out that he never wanted to hurt anybody. He had men who died, and nobody ever wrote to their families, and he sent letters about it for years, and nobody answered those, either.\n\nSo you sit down with him, and you write to the families, all of them, and it takes until morning. Then he hands you the bottles, very carefully, one at a time.', 'The general would listen to you. The two captains behind him wouldn’t, and they kick you all the way back to the boat.'],
	] },
	horror: { ad: 'Cabin in the woods for rent. Cheap. Please do not read the book in the cellar.', pay: 90, hours: 9, hurts: 45, where: ['forest', 'hills', 'horns', 'north'], text: 'So there’s a cabin, and in the cabin there’s a trapdoor with a chain on it, and under the trapdoor there’s a cellar, and in the cellar there’s a book, and the book is bound in something that has an ear.\n\nAll the landlord wants is for somebody to spend one single night in there, so that he can put in the ad that somebody has.', options: [
		['Do not read the book', ['constitution', 13], 'You don’t read it. It calls out to you, and it has a really nice voice, and it says there’s a chapter in there about you.\n\nAt five in the morning it says “please”. You still don’t read it. When the sun comes up, you’re holding hands with a deer head on the wall, and it’s laughing, and so are you. But you haven’t read it.', 'You read it. Only the first word, though. And then you sort of mumble the last bit. Nobody ever remembers the last bit.'],
		['Read it out loud, and do the voices', 'fight:gremlins', '“Groovy,” you say, when it’s over. You have no idea why.', 'Klaatu. Barada. N— Necktie. Nickel. It started with an N, it definitely started with an N.'],
	] },
};
export const PARCELS = [
	['a box that ticks', 'It was a clock. “What did you think it was?” says the clockmaker. You decide not to mention that you carried it the whole way at the end of a very long stick.'],
	['a box that must not be opened', '“What’s in the box?” you ask. “WHAT’S IN THE BOX?” The man lifts the lid, takes a look, and closes it again. “Hats,” he says.'],
	['a briefcase with a golden light in it', 'He opens it, and his whole face glows. “Is that what I think it is?” asks your companion. It is, and it’s beautiful, and nobody ever tells you what it is.'],
	['a leg lamp', 'FRAGILE, it says on the crate. “Fra-GEE-lay,” reads the man. “That must be Italian.” It’s a lamp in the shape of a lady’s leg, with a fringe. He puts it right in the window, where the whole street can see it, and his wife gives you a look. You’ll be hearing from her.'],
	['a very quiet child', 'He wears a leather glove, and he holds your hand the whole way there. At the door he turns around. “Bye,” he says. It’s the only word he’s got, and it’s enough.'],
	['forty pizzas', 'They’re cold by now. There’s an open drain in front of the house, and a green hand with three fingers comes up out of it. “Dude,” says somebody down below. “It’s supposed to be thirty minutes or FREE.” But he’s in a good mood, because it’s pizza.'],
	['a letter that was sent in the wrong year', '“We’ve had this for seventy years,” you say, “with exact instructions.” She reads it standing in the rain, and she looks as if she’d been hit by lightning. Then she kisses the nearest person, who happens to be your companion.'],
	['a volleyball net', 'He looks at the net, and then he looks out at the sea for a while. “Thank you,” he says. He doesn’t say what for.'],
	['one ring', '“Put it on the table,” says the old man, and he won’t touch it. “Is it secret? Is it safe?” You kind of wanted to go in the other direction with it. You’d already given it a name.'],
	['a bag of Swedish fish', 'A boy as thin as a candle eats them, one after the other, without saying a word. “I love you,” he tells you, once the bag is empty. You only needed a signature.'],
	['a mix tape', 'It took somebody nine hours to put that together, because there are rules. She listens to the whole thing, standing right there in the doorway. “The second song,” she says. “That’s a very bold second song.” She’s smiling, though.'],
	['a red stapler', 'He holds it up against his cheek. “They took it,” he mumbles. “I said that I’d burn down the building.” On your way out you smell smoke, and you decide that it’s probably the dragon.'],
];

// ---------------------------------------------------------------- the board

const regionOf = (g) => placeById[g.at].region;
function fill(g) {
	if (g.board?.at === g.at && g.day < g.board.day + 4) return;
	const local = Object.keys(JOBS).filter((id) => !(g.jobs ?? []).includes(id) && (!JOBS[id].where || JOBS[id].where.includes(regionOf(g))));
	const jobs = [];
	while (local.length && jobs.length < 2) jobs.push(...local.splice(Math.floor(random(g) * local.length), 1));
	const d = Object.entries(distances(g.at)).filter(([id, km]) => km > 25 && km < 220 && ['town', 'city', 'village'].includes(placeById[id].kind));
	const [to, km] = d.length ? pick(g, d) : ['', 0];
	const foes = AMBUSHES.filter((a) => a.id !== 'rabbit' && a.where.includes(regionOf(g)));
	g.board = { at: g.at, day: g.day, jobs, to, km, what: Math.floor(random(g) * PARCELS.length), hunt: foes.length ? pick(g, foes).id : '' };
}
const HUNT = { bandits: 'three bandits, one of them with a hat', goblins: 'four goblins. They ate the last notice', gremlins: 'five gremlins. Do NOT bring food', wolves: 'three wolves in letterman jackets', spider: 'one spider. ONE. You’ll understand when you see it', camper: 'a man in a hockey mask. Go in pairs. Do NOT split up', worm: 'something under the sand', mummies: 'two mummies, walking around like they own the place', robbers: 'four former presidents', crabs: 'crab people. Bring butter', thing: 'a dog. It’s not a dog' };
const huntPay = (g) => pay(g, 60 + 220 * (AMBUSHES.find((a) => a.id === g.board.hunt)?.risk ?? 0.2));
scene('board', {
	title: 'The notice board',
	enter: fill,
	text: (g) => {
		const b = g.board;
		return [
			pick({ seed: g.board.day * 7 + g.at.length }, ['The notices are pinned on top of each other, layers and layers of them, and the oldest one at the very bottom is looking for the board.', 'Somebody has gone over all of them in red and corrected the spelling.', 'There’s a small crowd standing in front of it, but as soon as you step closer, everybody remembers that they have to be somewhere else.']),
			...b.jobs.map((id) => `“${JOBS[id].ad}”`),
			b.to && !g.parcel ? `“Courier wanted. To ${placeById[b.to].name}: ${PARCELS[b.what][0]}. No questions.”` : '',
			b.hunt ? `“WANTED: ${HUNT[b.hunt]}.”` : '',
		].filter(Boolean).join('\n\n');
	},
	options: (g) => {
		const b = g.board;
		return [
			...b.jobs.map((id) => ({ t: { ghosts: 'The strange neighborhood', cage: 'WANTED: a guard for the wicker man', wish: 'Found: one lamp', piano: 'MOVERS wanted' }[id] ?? `“${JOBS[id].ad.split(/[.:?]/)[0].trim()}”`, note: `up to ${pay(g, JOBS[id].pay)} gold`, do: () => ((g.job = id), (g.jobs ??= []).push(id), b.jobs.splice(b.jobs.indexOf(id), 1), pass(g, Math.min(10, JOBS[id].hours))), to: 'job' })),
			{ t: `Take the parcel to ${placeById[b.to]?.name}`, when: () => b.to && !g.parcel, note: `${pay(g, 25 + b.km * 0.7)} gold if you’re there within ${days(due(b.km))}. 25% extra within ${days(early(b.km))}`, do: () => ((g.parcel = { to: b.to, what: b.what, pay: pay(g, 25 + b.km * 0.7), quick: hours(g) + early(b.km), due: hours(g) + due(b.km), late: hours(g) + 2 * due(b.km) }), note(g, `You have: ${PARCELS[b.what][0]}, for ${placeById[b.to].name}.`, 'good'), (b.to = '')), to: 'board' },
			{ t: `Hunt: ${HUNT[b.hunt]?.split('.')[0]}`, when: () => Boolean(b.hunt), note: `${huntPay(g)} gold`, fight: b.hunt, do: () => ((g.bill = huntPay(g)), pass(g, 5)), to: 'hunt.done', ran: 'hunt.ran' },
			{ t: 'Done', to: 'spot' },
		];
	},
});
scene('hunt.done', { title: 'The reward', enter: (g) => ((g.board.hunt = ''), gold(g, g.bill)), text: (g) => pick(g, ['You put the proof down on the counter. The clerk takes one look at it, and pushes it back over to you with a pencil.', '“Dead or alive,” says the clerk, and then he looks into the bag. “Well,” he says. “One of the two.”', 'They pay you and take down the notice, and right underneath it there’s another one, a little older, and it’s about the very same ones.', 'Somebody buys you a drink, and somebody else buys you a second one. You have to pay for the third one yourself, because by then they’ve already forgotten.']), options: [{ t: 'Go on', to: 'town' }] });
scene('hunt.ran', { title: 'No reward', text: 'You come back without a reward, and also without your hat. “They weren’t there,” you say.\n\n“They’re behind you,” says the clerk.', options: [{ t: 'Go on', to: 'town' }] });
scene('job', {
	title: 'A job',
	text: (g) => JOBS[g.job].text,
	options: (g) => [
		...JOBS[g.job].options.map(([t, how], i) => {
			const fight = typeof how === 'string' ? how.slice(6) : '';
			return { t, do: () => (g.how = i), ...(fight ? { fight, to: 'job.won', ran: 'job.lost' } : how ? { roll: how, to: 'job.won', no: 'job.lost', fail: () => (g.how = i) } : { to: 'job.won' }) };
		}),
		{ t: 'Explain that you have to be somewhere else', to: 'town' },
	],
});
const back = [{ t: 'Go on', to: 'town' }];
scene('job.won', { title: 'A job', enter: (g) => gold(g, pay(g, JOBS[g.job].pay * (JOBS[g.job].options[g.how][1] ? 1 : 0.6))), text: (g) => JOBS[g.job].options[g.how][2], options: back });
// Whoever ran from a fight has been hurt in it already.
scene('job.lost', { title: 'A job', enter: (g) => (hurt(g, typeof JOBS[g.job].options[g.how][1] === 'string' ? 15 : (JOBS[g.job].hurts ?? 30)), gold(g, pay(g, 15))), text: (g) => `${JOBS[g.job].options[g.how][3]}\n\nThey give you a little something for your trouble. It’s not much, considering how much trouble it was.`, options: back });
/** For the town screen: the parcel, when you are in the right place. */
export const parcel = (g) => ({ t: `Deliver ${PARCELS[g.parcel?.what ?? 0][0]}`, when: () => g.parcel?.to === g.at, to: 'parcel' });
scene('parcel', { title: 'Special delivery', enter: (g) => { const n = parcelShare(g); if (n !== 1) note(g, n > 1 ? 'You were fast: 25% extra.' : n ? 'You’re late: only half of the money.' : 'You’re much too late: no money.', n > 1 ? 'good' : 'bad'); if (n) gold(g, Math.round(g.parcel.pay * n)); g.delivered = g.parcel.what; g.parcel = null; }, text: (g) => PARCELS[g.delivered][1], options: back });

// ---------------------------------------------------------------- down into the mine

scene('mine.1', {
	title: 'The upper halls',
	text: 'You leave the daylight behind you. There’s a table in every hall, and dinner is still on every one of them, and by now the soup has grown a skin. One of the chairs is lying on its side.\n\nIn the third hall somebody is actually sitting at the table, all the way at the end. He’s very pale, and very friendly, and below the belt there’s nothing left of him at all. It doesn’t seem to bother him.\n\n“I can’t lie to you about your chances,” he says. There’s something white on his chin, like milk. “But you have my sympathies.”',
	options: [
		{ t: 'Ask him what it is', to: 'mine.what' },
		{ t: 'Ask him whether there is another way', roll: ['charm', 13], to: 'mine.way', no: 'mine.what' },
		{ t: 'Walk around the table, along the wall', to: 'mine.2' },
	],
});
scene('mine.what', { title: 'The upper halls', text: '“A perfect organism,” he says. “I admire its purity. No conscience, no remorse, no hobbies.”\n\n“You admire it.”\n\n“I’m a mine clerk,” he says. “I count buckets. It’s the first interesting thing that’s ever happened down here.”', options: [{ t: 'Go on', to: 'mine.2' }] });
scene('mine.way', { title: 'The upper halls', enter: (g) => give(g, 'potion'), text: '“You could take the way that the cat always takes,” he says, and points.\n\nBehind the oven there’s a hatch, and behind the hatch there’s a cupboard with a red cross on it that nobody has gotten around to emptying. A ginger cat is sitting inside, looking at you as if all of this were YOUR fault. It’s the only one down here who survived, and also the only one who did everything right.', options: [{ t: 'Take the cat up, then go on', do: (g) => pass(g, 2), to: 'mine.2' }] });
scene('mine.2', {
	title: 'The long hall',
	text: (g) => `There are pillars on both sides of you, going on for as far as the lamp can reach, and it’s so quiet down here that you can hear ${name(g)} blink.

On the floor lies a skin that something has shed, like a snake does. It’s as long as you are, and as thin as the skin of an onion, and it’s still wet.

“It’s getting bigger,” says ${name(g)}. “They told us it was about this high.” The hand stops at the knee.

Somewhere up ahead, there’s a drum in the deep. No, hang on. That’s not a drum. That’s a tail.`,
	options: [
		{ t: 'From pillar to pillar, on tiptoe', roll: ['dexterity', 13], to: 'mine.3', no: 'mine.heard' },
		{ t: 'Put out the lamp, and count the pillars', roll: ['intelligence', 13], to: 'mine.3', no: 'mine.heard' },
		{ t: 'Run', roll: ['speed', 13], to: 'mine.3', no: 'mine.heard' },
	],
});
scene('mine.heard', { title: 'The long hall', enter: (g) => health(g, -14), text: 'You knock over a suit of armor, and it falls into a well, and it’s a deep one, so it keeps on falling, hitting every side on the way down, and then a bucket on a chain, and then, somehow, a second suit of armor.\n\n“Well, now it knows that we’re here,” says your companion.\n\nThen something goes past you in the dark, and one of its claws catches you on the way. It isn’t attacking yet. It wants to see how you run.', options: [{ t: 'Go on, faster', to: 'mine.3' }] });
scene('mine.3', { title: 'The edge', text: 'The hall ends at the shaft. There’s a platform with a railing, and parked on it is a big yellow machine that the dwarves use for lifting carts. It has two legs, two arms, and a seat for somebody with strong nerves.\n\n“I can drive that,” you say.\n\n“Can you?”\n\nWell, it has two levers, and a sign that says CAUTION. How hard could it be?', options: [
	{ t: 'Get into the loader', roll: ['strength', 14], to: 'mine.loader', no: 'mine.noloader' },
	{ t: 'Climb down the ladder like a normal person', to: 'xeno.shaft' },
] });
scene('mine.noloader', { title: 'The edge', text: 'You pull the left lever, and the loader sits down. You pull the right one, and it lies down.\n\n“CAUTION,” says your companion, reading the sign on its back, now that you can see it.', options: [{ t: 'Take the ladder', to: 'xeno.shaft' }] });
scene('mine.loader', { title: 'The edge', text: 'It hisses, and it lifts one foot, and just like that you’re three meters tall and yellow, with a little lamp blinking away on top of your head.\n\nA hand comes up out of the shaft, then a second one, and then a head as long as a boat. It sees you, and for the first time it stops.\n\n“Get away from my friend,” you say, with a look at your companion, “you—”\n\nThe engine drowns out the rest, and that’s probably for the best.', options: [{ t: 'Fight', note: 'you hit first, and hard', fight: 'xenomorph', edge: { first: true, health: 0.85 }, to: 'xeno.won' }] });

// ---------------------------------------------------------------- up Crom's Peak

export const startClimb = (g) => (g.seen['climb.4'] ? 'climb.again' : 'climb.1');
scene('climb.again', { title: 'Crom’s Peak', text: (g) => `You know the way by now. The swords move over to make room for you, and the old man with the staff just tips his hat. “You again,” he says. “Good.”

${name(g)} counts the steps out loud the whole way up, so that nobody has to think about anything else.`, options: [{ t: 'Up', to: 'peak' }] });
scene('climb.1', {
	title: 'The field of swords',
	text: (g) => `The path goes right through the middle of the swords, and it’s snowing upward.

There are people standing between the blades, and you can see the snow through them, because they’re ghosts. There’s a knight with no head, or rather, he does have one, but he’s holding it under his arm. There’s a woman with a bow. Two brothers. An entire marching band. Every one of them went up there before you did.

“Turn around,” says the headless one, not unkindly. “We were better than you, and there were more of us.”

“And we had a tuba,” says the marching band.${night(g) ? ' They glow a little in the dark.' : ''}`,
	options: [
		{ t: 'Ask them what they would do differently', roll: ['charm', 13], to: 'climb.told', no: 'climb.cold' },
		{ t: 'Kneel down for a moment, next to the smallest sword', to: 'climb.kneel' },
		{ t: 'Go on. If you stop now, you’ll stop for good', to: 'climb.2' },
	],
});
scene('climb.told', { title: 'The field of swords', enter: (g) => ((g.flags.told = true), give(g, 'potion', 2)), text: 'Nobody has ever asked them that before, so of course they all start talking at once.\n\n“Every third breath,” says the woman with the bow. “After every third breath she burns. Get your shield up BEFORE.” “When she comes down, she gets angry. Keep something back for that.” “Don’t wear the good boots,” says the tuba.\n\nThen they start digging through their bags for you. You can’t drink what a ghost gives you, but they can tell you exactly where they fell, and it’s all still lying there under the snow, in little red bottles.', options: [{ t: 'Thank every one of them', to: 'climb.2' }] });
scene('climb.cold', { title: 'The field of swords', enter: (g) => health(g, -10), text: '“DIFFERENTLY?” says the headless knight, and it gets very, very cold.\n\nSo that was a bad question. Your ears are the first to find out.', options: [{ t: 'Go on', to: 'climb.2' }] });
scene('climb.kneel', { title: 'The field of swords', enter: (g) => health(g, 25), text: 'It’s a wooden sword. Somebody has carved a name into it, with one of the Es the wrong way around.\n\nYou stay there for a while. When you stand up again, the wind has turned, and it’s at your back.', options: [{ t: 'Go on', to: 'climb.2' }] });
scene('climb.2', {
	title: 'The ledge',
	text: (g) => `By now the path is about as wide as your foot. On your left there’s rock, and on your right there’s weather.

Somewhere above you, somebody clears his throat, and it sounds like somebody very big. Then you look up, and it isn’t somebody at all. It’s snow, about a third of the mountain’s worth of it, and it’s only just hanging on. One loud noise, and all of it comes down on you.

“Nobody,” whispers ${name(g)}, “say anything.”

Something in your bag is ticking. It’s an egg timer, and it’s about to ring. You have no idea why you own an egg timer.`,
	options: [
		{ t: 'Run along the ledge', roll: ['speed', 14], to: 'climb.3', no: 'climb.buried' },
		{ t: 'Press yourself against the rock, and hold on', roll: ['strength', 14], to: 'climb.3', no: 'climb.buried' },
		{ t: 'Catch the timer before it rings', roll: ['dexterity', 14], to: 'climb.timer', no: 'climb.buried' },
	],
});
scene('climb.timer', { title: 'The ledge', text: 'You’ve got it between two fingers, and it says one second, and it’s going to go on saying one second for the rest of its life.\n\nThe snow looks down at you for a long moment, thinking it over. Then it leans back again.', options: [{ t: 'Go on, without breathing', to: 'climb.3' }] });
scene('climb.buried', { title: 'The ledge', enter: (g) => (health(g, -22), pass(g, 5)), text: 'White. Then blue. Then black.\n\nYou have no idea which way is up, so you do what you’re supposed to do, and you spit to see which way it runs. It runs into your eye. Okay, so up is the other way.\n\nWhen your hand finally breaks through the snow, somebody grabs it, and pulls, and swears, and doesn’t let go.', options: [{ t: 'Cough, and go on', to: 'climb.3' }] });
scene('climb.3', {
	title: 'The cave',
	text: (g) => `There’s a cave up here, out of the wind, and you can feel it before you’ve even set foot inside: this place is strong with something.

“What’s in there?” asks ${name(g)}.

Only what you take with you.

That’s what the old stories say about this cave: you meet yourself in here. And somebody is standing at the far end. ${is(g, 'bard') ? 'You take a step back, because you’ve never seen anybody so beautiful in your life.' : 'It’s wearing your boots.'} It lifts its head, and it has your face, and it looks tired.

“You don’t have to do this,” it says. “Nobody would know.”`,
	options: [
		{ t: 'Fight it', to: 'climb.self' },
		{ t: '“I would know”', roll: ['constitution', 13], to: 'climb.know', no: 'climb.self' },
		{ t: 'Put your arms around it', roll: ['charm', 13], to: 'climb.hug', no: 'climb.self' },
	],
});
scene('climb.self', { title: 'The cave', enter: (g) => health(g, -20), text: 'You hit it, and it hits you, at the same time and in the same place, and this goes on for exactly as long as you want it to.\n\nIn the end you lower your hands, and it lowers its hands. It has a split lip. You reach up and touch your own.', options: [{ t: 'Walk past it', to: 'climb.4' }] });
scene('climb.know', { title: 'The cave', enter: (g) => health(g, 30), text: 'It nods. “I thought you’d say that,” it says. “I just wanted to be able to say that I asked.”\n\nThen it steps aside. It’s got a fire going back there, and there’s tea.', options: [{ t: 'Drink it, and go on', to: 'climb.4' }] });
scene('climb.hug', { title: 'The cave', enter: (g) => health(g, 45), text: 'It’s stiff at first. Then it isn’t.\n\n“It’s not your fault,” you say.\n\n“I know.”\n\n“It’s not your fault.”\n\nIt starts to cry, and so do you, which is only fair, since you’re the same person. When you open your eyes, you’re standing alone in a cave with your arms wrapped around yourself, and your companion is taking a very polite interest in a stalactite.', options: [{ t: 'Go on', to: 'climb.4' }] });
scene('climb.4', {
	title: 'The last bridge',
	text: `There’s a stone bridge, about as narrow as a table, and there’s nothing at all underneath it. In the middle stands an old man in gray, with a staff, and a hat that has seen better weather.

“YOU SHALL NOT—” he begins. Then he puts on his glasses. “Oh. You’re not him. I do beg your pardon. I’m supposed to stop a demon on this bridge, you see. A big one, on fire, with a whip. I’ve been waiting for years, and he’s late.”

He scoots over to make room for you, or as much room as a bridge like that has to offer.

“All you have to decide,” says the old man, “is what to do with the time that is given to you.” Then he pulls out a watch. “I’d say about ten minutes. She’s just woken up.”`,
	options: [
		{ t: 'Ask him to come along', to: 'climb.wizard' },
		{ t: 'Sit down with him, and rest for as long as he lets you', do: (g) => { rest(g, 0.5); note(g, 'Half of your health and magic is back.', 'good'); }, to: 'climb.rest' },
	],
});
scene('climb.wizard', { title: 'The last bridge', enter: (g) => { rest(g); note(g, 'Health and magic are full.', 'good'); }, text: '“I’d be of no help to you whatsoever,” says the old man. “I always leave shortly before things get difficult. It’s something of a habit.”\n\nBut he puts his hand on your head, and it feels like somebody has opened a window in there.\n\n“And now I really have to go,” he says, suddenly in a great hurry, and you can see it on your companion’s face, too: so it’s about to get difficult.', options: [{ t: 'Climb the last steps', to: 'peak' }] });
scene('climb.rest', { title: 'The last bridge', text: 'He blows a smoke ring, and then he blows a little ship right through the middle of it, and the two of you just sit there for a while with your legs dangling over the edge of the world.\n\n“Is it going to be all right?” you ask.\n\n“I have no idea,” says the old man cheerfully. “And that’s the only encouraging thing I can tell you.”', options: [{ t: 'Climb the last steps', to: 'peak' }] });
