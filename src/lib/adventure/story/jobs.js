// Notice boards: odd jobs (each once per game), parcels, and monsters with a
// price on their head. This is how an honest hero pays for upgrades, and nobody
// is ever stuck without money. Also the way down into the Black Dwarves' mine
// and the climb up Crom's Peak.
import { distances, give, gold, health, is, mate, night, note, pass, pick, scene } from '../game.js';
import { figures, random } from '../combat.js';
import { AMBUSHES } from '../rules.js';
import { placeById } from '../world.js';

const pay = (g, base) => Math.round((base * (1 + g.hero.level * 0.12)) / 5) * 5;
const name = (g) => mate(g).name;

/**
 * ad: what the note says. text: what you find. pay: gold before the level bonus.
 * options: [label, roll or 'fight:id' or null (always works), what happens, if you fail]
 * where: regions, or everywhere.
 */
export const JOBS = {
	ghosts: { ad: 'SOMETHING STRANGE IN MY NEIGHBORHOOD. Who am I going to call? Apply within.', pay: 70, hours: 4, text: 'It is the hotel’s cold buffet. It floats. Behind it floats something green and round, that is eating it, plate by plate, and everything that it eats falls out again at the bottom.\n\n“He was a guest,” whispers the manager. “He never checked out.”', options: [
		['Cross the streams', ['intelligence', 13], 'You have two lamps, a mirror and a bad feeling. You were told never to cross the light. You cross the light.\n\nThere is a bang, a smell, and a very clean room. “I feel so FUNKY,” says your companion, who is covered in it.', 'It goes through you. Not past you. You will taste cold ham for a week.'],
		['Offer him a room with breakfast', ['charm', 13], 'He thinks about it. He holds up three fingers. You agree on two breakfasts. He is still there, and pays in advance, which makes him the best guest that they have.', 'He takes the offer as an insult, and the insult as an appetizer.'],
	] },
	cage: { ad: 'WANTED: somebody to guard my wicker man until Friday. Not the bees.', pay: 55, hours: 8, text: 'It is a man made of wicker, as high as a house, with a door in his stomach. The villagers are extremely friendly. They ask whether you are, by any chance, unmarried. They have baked something with your name on it.', options: [
		['Guard it from the OUTSIDE', null, 'They ask you in, eleven times. It is warmer in there, they say. It is going to be MUCH warmer.\n\nYou stay where you are. On Friday they pay you, a little disappointed, and burn the salad.'],
		['Go in for a minute. It is raining', ['strength', 14], 'You hear the bolt. You hear the singing. Then they hear you, coming out through the left leg.\n\nThey pay double, so that you will not talk about it.', 'You get out. The bees get in.'],
	] },
	dance: { ad: 'Town has forbidden DANCING. Barn, midnight. Bring shoes.', pay: 60, hours: 5, text: 'Forty young people are standing in a barn, in a circle, looking at the floor. Outside, the reverend is writing down names.\n\n“From the oldest of times,” says the boy in the middle, “people danced.” He looks at you. “Somebody has to go first.”', options: [
		['Go first', ['dexterity', 12], 'You kick off your Sunday shoes. After that you do not remember much. There was a tractor, and glitter, and at some point the reverend was in the middle, and he was the best of all of you.', 'You go first. You also go through the floor. But they are laughing now, and somebody laughs with one foot, and then with two.'],
		['Talk to the reverend', ['charm', 14], '“There is a time to every purpose,” you say. “A time to mourn. And a time to dance.” It is in his own book. He looks it up. He had always turned the page there.', 'He shows you HIS list. You are on it.'],
	] },
	gum: { ad: 'I HAVE COME HERE TO CHEW GUM AND CATCH THIEVES. I am out of gum. Need partner.', pay: 80, hours: 3, text: 'He has shoulders like a wardrobe, and gives you a pair of dark glasses. “Put them on.”\n\n“Why?”\n\n“PUT THEM ON!”\n\nIt takes you eight minutes to agree on that, and both of you lose a tooth. Then you put them on. All of the signs on the market say OBEY. The cheese seller has no skin.', options: [
		['Help him with the cheese seller', 'fight:bandits', 'You come out covered in cheddar. “They live,” says the big man, breathing hard. “They really do.” He gives you half of the reward, and half of the gum.', 'You did not have enough gum.'],
		['Take the glasses off again. Slowly', null, 'It is just cheese. It is just a man. “You will be back,” says the one with the shoulders. He pays you for the eight minutes.'],
	] },
	bees: { ad: 'BLACK KNIGHT will not let anybody over the ford. Have asked nicely.', pay: 75, hours: 3, where: ['forest', 'east', 'hills', 'plains'], text: '“None shall pass,” says the Black Knight.\n\nThe ford is about as deep as a plate. You could walk around him. He would notice, though, and you can tell that it would break his heart.', options: [
		['Fight him, very politely', ['strength', 13], '“’Tis but a scratch,” he says, about the arm. “It is just a flesh wound,” he says, about the other one.\n\nIn the end you carry him home, in four trips. He calls it a draw.', 'He bites your leg off. He says that he does. It is more of a nibble.'],
		['Ask what HE wants to pass', ['charm', 13], 'He has to think about that. He has stood here for eleven years. “The time?” he says.\n\nYou show him how to play cards. When you leave, he is letting people through who can beat him at it, and that is everybody.', '“NONE,” says the Black Knight, “shall pass.” You had hoped for more of a conversation.'],
	] },
	baby: { ad: 'Babysitter needed. One evening. He is a VERY good boy. Pays well. Pays really well.', pay: 90, hours: 6, text: 'He is five, in a black suit, with a cap. He looks at you. Behind him all of the candles go out.\n\n“It is all for you, Damien!” calls somebody from the roof.\n\nThe parents are already in the carriage. They are driving quite fast.', options: [
		['Read him a story', ['charm', 13], 'You read him the one with the caterpillar that is always hungry. He listens with an open mouth. “Again,” he says, in four voices.\n\nBy the ninth time he is asleep, with his thumb in his mouth and the number of the beast behind his ear. You turn down the lamp.', 'He does not like the story. The story does not like you.'],
		['Set up paint cans on the stairs, just in case', ['intelligence', 13], 'At midnight two burglars come. They come up the stairs. They go down the stairs. There is an iron, a blowtorch, and a spider.\n\nThe boy laughs like any other child. It is the first time, says his mother. She cries.', 'You had forgotten about the third can. You had forgotten WHERE you hung the third can.'],
	] },
	piano: { ad: 'MOVERS. One piano. One staircase. Fair pay.', pay: 50, hours: 4, text: 'It is a very long staircase. It has a hundred and thirty-one steps. At the top stands the house. At the bottom stand you, and the piano, and a thin man, and a fat man with a small mustache.\n\n“This is a fine mess,” says the fat man, although nothing has happened yet.', options: [
		['Push', ['strength', 13], 'You push. It takes the afternoon. At the top a man comes along the road, and says that you could have just come up by the road.\n\nNobody says anything. Then all four of you carry it down again, and up by the road. It is a matter of honor.', 'You hear every one of the hundred and thirty-one steps. In a way it is music.'],
		['Take the wheels off first', ['intelligence', 12], 'It stays where you put it. The thin man scratches his head. He has never seen that before. “Well,” says the fat man, looking into the distance, “I NEVER.”', 'You take the wheels off. Then you take the legs off. Then, somehow, it is firewood.'],
	] },
	clown: { ad: 'Paper boats going missing at the drain on Main Street. Do NOT send children.', pay: 85, hours: 3, text: 'A drain at the edge of the road. It has been raining. In the dark of it are two yellow eyes, and a white face, and a red balloon.\n\n“Hiya,” says the face. “Do you want your boat?”', options: [
		['“No”', null, '“No?”\n\n“No.”\n\nHe thinks about it. “It floats,” he says. “They ALL float.”\n\n“I can see that.” You put a board over the drain, and a stone on the board. It turns out that this would have been enough the whole time.'],
		['Tell him what you are really afraid of', ['constitution', 14], 'You tell him about turning forty. You tell him about the thing that you said to your father. You tell him that you sometimes stand in a room, and cannot remember why.\n\nHe has never heard it like that. He goes quite pale under the paint. “I only do spiders,” says the clown, and floats away.', 'He turns into it. It is worse than you remembered. It has your father’s voice, and asks what you do for a living.'],
	] },
	cobra: { ad: 'KARATE TOURNAMENT. Under eighteen. We need a referee with good nerves.', pay: 65, hours: 5, where: ['east', 'surf', 'desert'], text: '“Sweep the leg,” hisses a man in black at the edge of the mat.\n\n“Do you have a problem with that?”\n\n“No, sensei.”\n\nA thin boy with one good leg stands up, lifts both of his arms, and one of his knees. He looks like a heron. It gets very quiet. Everybody looks at you.', options: [
		['A kick to the face is against the rules. Say so', ['constitution', 13], 'You say so. You say it into the loudest silence that you have ever heard.\n\nThen the thin boy smiles. “I would have missed anyway,” he says. The other one laughs. It is the first time that he has been allowed to.', 'You open your mouth. The foot goes past it. Mostly past it.'],
		['Look the other way', null, 'You look the other way. Behind you there is a sound, and a roar, and somebody is being carried on somebody’s shoulders.\n\n“Was that legal?” asks a mother.\n\n“They will be arguing about that for forty years,” you say.'],
	] },
	pottery: { ad: 'My wife makes pots at night with somebody I cannot see. Please advise.', pay: 60, hours: 5, text: 'It is dark. She is sitting at the wheel. The clay goes up, and down, all by itself, and there is a very slow song, although nobody is singing.\n\n“Sam?” she says.\n\n“I am Gary,” whispers the husband next to you, behind the curtain. “Who is SAM?”', options: [
		['Ask for a sign', ['intelligence', 13], '“If you are here,” you say, “move that coin.”\n\nA coin floats across the room, and lies down in her hand. She holds it for a while. Then she looks at the curtain. “He says that it is all right,” she tells Gary. “He says that you should fix the gutter.”\n\nIt is all right. He fixes the gutter.', 'You ask for a sign. You get the pot.'],
		['Take Gary home, and teach him pottery', ['charm', 12], 'He is terrible at it. He makes an ashtray. Nobody in the house smokes.\n\nShe has put it on the mantelpiece, in the middle.', 'He makes a pot with your face on it. It is not a friendly pot.'],
	] },
	shark: { ad: 'LOST AT SEA: my husband. Or my boat. Whichever you find first.', pay: 85, hours: 7, where: ['north', 'east', 'surf'], text: 'You find both. The boat is lying on a sandbank. The husband is sitting in the boat, and has built himself a radio out of coconuts.\n\n“It was going to be a three-hour tour,” he says.\n\nThere are seven of them. There is a professor, and he can build anything, and it has not occurred to him to fix the hole.', options: [
		['Fix the hole', ['intelligence', 12], 'You put a plank over it. The professor looks at the plank. He looks at it for a long time. “Huh,” says the professor.', 'You fix the hole. The small man in the red shirt sits down on it.'],
		['Tow them home', ['strength', 14], 'You tow them. They sing the whole way. It is one song. It explains, in detail, how they got there, and you were THERE.', 'The rope breaks. It has never not broken, they tell you.'],
	] },
	hedge: { ad: 'Hotel needs winter caretaker. All work. Some play.', pay: 95, hours: 20, where: ['range', 'north', 'horns', 'hills'], text: 'A very big hotel in the snow. There is nobody in it. In the hallway stand two girls in blue dresses, holding hands.\n\n“Come and play with us,” they say.\n\nIn the big hall is a typewriter, and next to it four hundred pages, and all of them say the same thing.', options: [
		['Play with them', ['dexterity', 12], 'You play hide-and-seek, all night. They are extremely good at it, because they are not there. In the morning they are standing at the window, and wave. Nobody had ever said yes before.', 'You play tag. They are cold, and much faster than they look.'],
		['Correct the four hundred pages', ['constitution', 13], 'You put in commas. By page two hundred there is something like a plot. By the end it is about a boy who only wanted his father to come out of the room.\n\nIt is quite good. In the spring somebody buys it.', 'All work and no play makes you a dull hero. All work and no play makes you a dull hero. All work'],
	] },
	pig: { ad: 'SHEEPDOG TRIALS on Saturday. My dog is sick. I have a pig.', pay: 55, hours: 6, where: ['plains', 'east', 'hills'], text: 'The farmer is tall, and says very little. The pig is small, and says quite a lot, to the sheep. He asks them how they are. He says please.\n\nEverybody on the stands is laughing.', options: [
		['Teach the pig the password', ['intelligence', 12], '“Baa-ram-ewe,” says the pig.\n\nThe sheep line up. They walk through the gate, two by two, as if they were going to church. There is no sound on the stands.\n\n“That will do, pig,” says the farmer. He turns away for a moment. He has something in his eye. So has everybody.', 'It was “ewe”, not “you”. The sheep take it personally.'],
		['Dress up as a dog', ['charm', 15], 'You come second. Nobody can explain it. The pig comes first.', 'You come last. They give you a biscuit. It is not even pink.'],
	] },
	speed: { ad: 'POP QUIZ: carriage explodes if it goes slower than a trot. What do you do?', pay: 100, hours: 3, where: ['east', 'desert', 'plains', 'hills'], text: 'It comes around the corner on two wheels. There are fourteen people in it, and a woman at the reins who only wanted to go to work.\n\n“I cannot stop!” she yells. “I got my license taken away! For SPEEDING!”\n\nIn front of you the road has a gap in it. It is a big gap.', options: [
		['Jump on, and look under it', ['dexterity', 14], 'You hang under the carriage by your knees. There is a barrel, and a wire, and a clock from a cheap watch. You think about what you would do with a hostage. You cut the wire.\n\nAll fourteen of them hug you. “I should warn you,” says the woman, out of breath. “Relationships that start like this never last.”', 'You hang under the carriage. You see the wire. You also see the road, from very close.'],
		['“FASTER!”', ['charm', 13], 'She looks at you. She looks at the gap. She laughs, like somebody who has always wanted to be asked.\n\nThe carriage flies. It flies for longer than it should. Nobody will ever be able to explain how it got up at the other end.', 'It flies. It does not fly far enough. Everybody is fine. The carriage is a flowerbed now.'],
	] },
	sixth: { ad: 'My son says that he sees dead people. Is this normal?', pay: 60, hours: 3, text: 'He is sitting in a tent made of a red blanket.\n\n“They do not know that they are dead,” he whispers. “They only see what they want to see.”\n\nYou look at your companion. You look at your own hands. When did somebody last hold a door open for you?', options: [
		['Ask him what they want', ['charm', 12], '“They want help,” says the boy. He had never thought about it that way.\n\nTogether you find a letter behind a cupboard, a ring under a floorboard, and a recipe for soup. After that it is quiet in the tent. “You are alive,” he tells you, on the way out. “I checked.”', '“You,” says the boy. You laugh. He does not. You sleep badly for a week.'],
		['Pinch yourself', null, 'It hurts. “Good,” you say.\n\n“That is what the last one did,” says the boy.\n\nThe mother pays you, looking a little to the left of where you are standing.'],
	] },
	sock: { ad: 'House-elf. Works for free. Looking for ONE (1) sock.', pay: 45, hours: 2, text: 'He has ears like a bat, a pillowcase, and very large eyes. He irons his own hands when he makes a mistake. His master is standing behind him, with white hair and a stick, and is just telling you how lucky he is to have it so good here.\n\nYou have a sock. You have two, in fact.', options: [
		['Put a sock into the master’s book, and give it back to him', ['dexterity', 12], 'He throws the book to the elf without looking. The elf opens it.\n\n“Master has given Dobby—”\n\nNo, you think. He is called something else here. But you will never forget the face.', 'The master looks at the sock. “Is this YOURS?” he says. The stick is not only for walking.'],
		['Buy him free', null, 'It costs you the whole reward, and the sock. He stands in the road in one sock and looks at the sky.\n\nThe next morning there is a purse on your bed. He has worked the night shift for you, and he has been PAID for it, he has written underneath, and underlined it four times.'],
	] },
	heist: { ad: 'Eleven people wanted. We have ten.', pay: 120, hours: 9, where: ['east', 'desert', 'hills', 'sky'], text: '“You would need at least a dozen guys doing a combination of cons,” says a man with very good hair. The other man with very good hair is eating.\n\nThe plan is on the wall. It has three casinos in it, a Chinese acrobat, and a power cut. You are the box number eleven, and in the box it says: LOOK TRUSTWORTHY.', options: [
		['Look trustworthy', ['charm', 14], 'You stand next to a door, and look trustworthy. It is the hardest thing that you have ever done with your face.\n\nAfterwards all of you stand in front of a fountain, and nobody says anything. One after the other they go. It was the best night of your life, and you have seen nothing of it but a door.', 'The guard looks at you. “You look VERY trustworthy,” he says. He says it like a question.'],
		['Say that you are the inside man. For the casino', ['intelligence', 14], '“We know,” says the first one. “That is step nine.” He gives you the envelope that he had prepared for it.', '“We know,” says the first one. It was not step nine.'],
	] },
	fluke: { ad: 'Whale stuck in the bay. Children very sad. Bring rope, or a song.', pay: 70, hours: 5, where: ['north', 'east', 'surf'], text: 'He is lying behind the breakwater. He is black and white, with a fin that has fallen over to one side. A boy is sitting on the stones and playing the harmonica for him.\n\nBehind the wall is the whole sea.', options: [
		['Lead him to the wall, and raise one arm', ['charm', 13], 'You stand on the stones. The boy runs. You raise your arm, for no other reason than that it feels right.\n\nHe jumps. He jumps right over you, and for a moment there is nothing in the world but a whale and drops with the sun in them.\n\nThen he is out. The boy waves for a long time.', 'You raise your arm. He jumps. He does not jump quite over you.'],
		['Take the wall apart', ['strength', 13], 'It is less beautiful. It works just as well. The whale swims through the gap, and looks at you, slightly surprised.', 'A stone falls on your foot. It is the only one that moves.'],
	] },
	tomb: { ad: 'Archaeologist (f), two crossbows, seeks somebody to hold the torch.', pay: 90, hours: 8, where: ['desert', 'north', 'range', 'horns', 'forest'], text: 'She does a handstand on the edge of a cliff, because she can. Then she jumps, catches a ledge, and climbs up along it with only her arms.\n\n“Coming?” she calls.\n\nYou look for the stairs. There are stairs.\n\nIn the hall stand three levers, a block that can be pushed, and a tiger.', options: [
		['The block, onto the plate', ['intelligence', 13], '“Hm,” she says. It is a small sound, and very satisfied. A door opens, and it plays five notes.\n\nYou walk out with an idol, and she locks her butler in the freezer. You did not ask.', 'It was the other plate.'],
		['The tiger', 'fight:wolves', 'It was not a tiger. It was three wolves behind a tiger. “That is new,” she says.', 'It was not a tiger.'],
	] },
	dinner: { ad: 'Dead uncle must attend party. Two days. Sunglasses provided.', pay: 80, hours: 10, where: ['east', 'surf', 'desert'], text: 'His name is Bernard. He is wearing sunglasses and a smile. He has been dead since Friday, and his two nephews have tied his shoelaces to theirs.\n\n“Everybody LOVES him,” says the first one. “They just must not notice.”', options: [
		['Sit next to him, and wave with his arm', ['dexterity', 13], 'He dances. He goes water-skiing. He wins at cards, twice. By the end of the evening three people have told you that he has never been such good company.', 'The arm comes further than you had planned.'],
		['Tell everybody the truth', ['charm', 14], '“He is dead,” you say. There is a silence.\n\n“HA!” says somebody. “Classic Bernie!” They carry him around the pool on their shoulders.', '“He is dead,” you say. Then it goes extremely fast, and you are in the pool.'],
	] },
	wish: { ad: 'Found: lamp. Blue man in it. Will not stop SINGING.', pay: 70, hours: 3, where: ['desert', 'plains', 'east'], text: 'He is three of himself, then a sheep, then a talk show host. He has been in there for ten thousand years, and it has given him such a crick in the neck.\n\n“You ain’t never had a friend like ME,” he explains, with a band.\n\nThe owner is lying under the table, with a cushion on each ear. “I have used up two wishes,” he says. “Both of them were for quiet.”', options: [
		['Tell him to use the third one for the blue man', ['charm', 12], '“I wish,” says the man under the table, “that you were free.”\n\nThe music stops. The blue man looks at his wrists. There is nothing on them. He says something very quietly, for the first time, and it is: “Quick, ask me for the Nile.”\n\n“I wish for the Nile.”\n\n“NO WAY!” says the blue man. He laughs until he cries, and then only the second one.', '“I wish for a SANDWICH,” says the man. You had been so close.'],
		['Sing along', ['constitution', 12], 'You sing with him, until the morning. It turns out that nobody had ever taken the second voice. He is hoarse, and happy, and goes to bed in his lamp.', 'You sing along. By four in the morning there are two people under the table.'],
	] },
	mirror: { ad: 'Do not say his name five times in front of the mirror. My brother is at four.', pay: 75, hours: 2, text: 'The brother is standing in the bathroom, grinning. The mirror is fogged up. Behind it, something is humming.\n\n“Do not,” says everybody.\n\nHe takes a breath.', options: [
		['Put a sandwich in his mouth', ['speed', 12], '“Cammmph,” says the brother.\n\nYou wait. The mirror waits. Then a hand with a hook comes out of the glass, slowly, takes the other half of the sandwich, and goes back in.', 'You are too slow. It is mostly bees.'],
		['Say a different name, five times', ['intelligence', 13], 'You pick the tax collector. He is standing there at once, in a towel, and is very surprised. The one behind the mirror looks at him, and leaves it at that. There are limits.', 'You pick the wrong one. It has a striped suit, green hair, and wants to get married.'],
	] },
	garden: { ad: 'HEDGE TRIMMER. Must be good with hands. Must HAVE hands.', pay: 50, hours: 5, where: ['east', 'plains', 'surf'], text: 'The last gardener had scissors for fingers, she tells you, and he was an artist. There is a dinosaur, and a ballet dancer, and a hand, and all of them are made of leaves. Then something happened, and he went up to the castle, and since then it snows here at Christmas.\n\n“It never used to snow,” says the old lady.', options: [
		['Trim very, very carefully', ['dexterity', 13], 'You go around the dinosaur once, and take off only what has grown since then. When you have finished, you can see how it was meant.\n\nOn the way out you feel something on your face. You look up. It is snowing.', 'It was a dinosaur. Now it is a chicken. She says that she likes it. She is a terrible liar.'],
		['Leave them as they are, and rake the leaves', null, '“Yes,” says the old lady after a while. “That is better.” She dances a little in the snow, when she thinks that you are gone.'],
	] },
	arena: { ad: 'FIGHT CLUB. We cannot tell you anything about it.', pay: 110, hours: 4, where: ['east', 'hills', 'desert', 'forest', 'surf'], text: 'It is a cellar. Fifty men without shirts are standing in a circle. The first rule, says the one in the red leather jacket, is that you do not talk about it.\n\n“How did the notice get onto the board, then?” asks your companion.\n\nEverybody looks at everybody.', options: [
		['Fight', 'fight:bandits', 'Afterwards you all lie on the floor. You have never felt so alive, and you have seldom felt so stupid. Somebody hands out soap.', 'It is your first night. You have to fight. You had to.'],
		['Tell the one in the red jacket that there is nobody next to him', ['intelligence', 14], 'He turns to his friend. There is nobody. There has never been anybody. He sits down on the stairs.\n\n“You have met me,” he says finally, “at a very strange time in my life.” He closes the club. It is a book club now. You do not talk about that one either.', '“His name is Robert Paulson,” say fifty men, for some reason, all at once. You leave.'],
	] },
	photo: { ad: 'PET DETECTIVE on holiday. Dolphin gone. Substitute wanted.', pay: 75, hours: 4, where: ['east', 'surf', 'north'], text: 'An empty pool. A sad trainer. On the floor lies one small orange stone, out of a ring. There are eleven people who own a ring like that, and all of them once lost the same game.\n\n“Alllrighty then,” you hear yourself say.', options: [
		['Look at the laces', ['intelligence', 14], 'LACES OUT, somebody has written on the wall of an attic, four hundred times.\n\nYou find the dolphin in a bathtub. He is fine. He has gained weight. You will never talk about how you found out who it was, because it has not aged well.', 'You accuse the mayor’s wife. It was not the mayor’s wife.'],
		['Ask the other animals', ['charm', 13], 'You ask a parrot, a skunk and a very old turtle. You do it with your whole face. People stop, and stare.\n\nThe skunk knew it all the time. Nobody had asked.', 'The skunk answers.'],
	] },
	horror: { ad: 'Cabin in the woods to let. Cheap. Please do not read the book in the cellar.', pay: 90, hours: 9, where: ['forest', 'hills', 'horns', 'north'], text: 'There is a cabin. There is a trapdoor, with a chain on it. Under it is a cellar, and in the cellar is a book, and it is bound in something that has an ear.\n\nThe landlord only wants to have somebody spend one night in it, so that he can write in the ad that somebody has.', options: [
		['Do not read the book', ['constitution', 13], 'You do not read it. It calls you. It has a nice voice. It says that there is a chapter about you.\n\nAt five in the morning it says “please”. You do not read it. When the sun comes up, you are holding hands with a deer head on the wall, and it is laughing, and so are you. But you have not read it.', 'You read it. Only the first word. You mumble the last bit. Nobody ever remembers the last bit.'],
		['Read it out loud, and do the voices', 'fight:gremlins', '“Groovy,” you say, when it is over. You have no idea why.', 'Klaatu. Barada. N— Necktie. Nickel. It was an N word, it was definitely an N word.'],
	] },
};
const PARCELS = [
	['a box that ticks', 'It was a clock. “What did you think it was?” says the clockmaker. You do not tell her that you carried it at the end of a very long stick.'],
	['a box that must not be opened', '“What is in the box?” you ask. “WHAT IS IN THE BOX?” The man lifts the lid, and looks in, and closes it again. “Hats,” he says.'],
	['a briefcase with a golden light in it', 'He opens it, and his face glows. “Is that what I think it is?” asks your companion. It is. It is beautiful. Nobody tells you what it is.'],
	['a leg lamp', 'FRAGILE, it says on the crate. “That must be Italian,” says the man. He puts it in the window, where the whole street can see it. His wife looks at you. You will hear from her.'],
	['a very quiet child', 'He has a glove of leather, and holds your hand the whole way. At the door he turns around. “Bye,” he says. It is the only word. It is enough.'],
	['forty pizzas', 'They are cold. You are four days late. There is an open drain in front of the house, and out of it comes a green hand with three fingers. “Dude,” says somebody below. “Thirty minutes or FREE.” He pays anyway.'],
	['a letter that was sent in the wrong year', '“It has been here for seventy years,” you say, “with exact instructions.” She reads it in the rain. She looks as if she had been hit by lightning. Then she kisses the nearest person. It is your companion.'],
	['a volleyball net', 'He looks at the net. He looks out at the sea. “Thank you,” he says. He does not say what for.'],
	['one ring', '“Put it on the table,” says the old man, and does not touch it. “Is it secret? Is it safe?” You would rather have gone the other way with it. You had already given it a name.'],
	['a bag of Swedish fish', 'A boy as thin as a candle eats them, one after the other, in silence. “I love you,” he tells you, when the bag is empty. You had only wanted a signature.'],
	['a mix tape', 'It took somebody nine hours to put it together. There are rules. She listens to it, standing in the doorway, to the end. “The second song,” she says. “That is a very bold second song.” She is smiling, though.'],
	['a red stapler', 'He holds it against his cheek. “They took it,” he mumbles. “I said that I would burn down the building.” You smell smoke on the way out. You decide that it is the dragon.'],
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
const HUNT = { bandits: 'three bandits, one of them with a hat', goblins: 'four goblins. They have eaten the last notice', gremlins: 'five gremlins. Do NOT bring food', wolves: 'three wolves in letterman jackets', spider: 'one spider. ONE. You will understand when you see it', camper: 'a man in a hockey mask. Go in pairs. Do not split up', worm: 'something under the sand', mummies: 'two mummies, walking around as if they owned the place', robbers: 'four former presidents', crabs: 'crab people. Bring butter', thing: 'a dog. It is not a dog' };
const huntPay = (g) => pay(g, 60 + 220 * (AMBUSHES.find((a) => a.id === g.board.hunt)?.risk ?? 0.2));
scene('board', {
	title: 'The notice board',
	enter: fill,
	text: (g) => {
		const b = g.board;
		return [
			pick({ seed: g.board.day * 7 + g.at.length }, ['The notices hang on top of each other, in layers. The oldest one is looking for the board.', 'Somebody has corrected the spelling on all of them, in red.', 'A small crowd is standing in front of it. When you step closer, it finds that it has something else to do.']),
			...b.jobs.map((id) => `“${JOBS[id].ad}”`),
			b.to && !g.parcel ? `“Courier wanted. To ${placeById[b.to].name}: ${PARCELS[b.what][0]}. No questions.”` : '',
			b.hunt ? `“WANTED: ${HUNT[b.hunt]}.”` : '',
		].filter(Boolean).join('\n\n');
	},
	options: (g) => {
		const b = g.board;
		return [
			...b.jobs.map((id) => ({ t: { ghosts: 'The strange neighborhood' }[id] ?? `“${JOBS[id].ad.split(/[.:?]/)[0].trim()}”`, note: `about ${pay(g, JOBS[id].pay)} gold`, do: () => ((g.job = id), (g.jobs ??= []).push(id), b.jobs.splice(b.jobs.indexOf(id), 1), pass(g, Math.min(10, JOBS[id].hours))), to: 'job' })),
			{ t: `Take the parcel to ${placeById[b.to]?.name}`, when: () => b.to && !g.parcel, note: `${pay(g, 25 + b.km * 0.7)} gold when you get there`, do: () => ((g.parcel = { to: b.to, what: b.what, pay: pay(g, 25 + b.km * 0.7) }), note(g, `You have: ${PARCELS[b.what][0]}, for ${placeById[b.to].name}.`, 'good'), (b.to = '')), to: 'board' },
			{ t: `Hunt: ${HUNT[b.hunt]?.split('.')[0]}`, when: () => Boolean(b.hunt), note: `${huntPay(g)} gold`, fight: b.hunt, do: () => ((g.bill = huntPay(g)), pass(g, 5)), to: 'hunt.done', ran: 'hunt.ran' },
			{ t: 'Done', to: 'spot' },
		];
	},
});
scene('hunt.done', { title: 'The reward', enter: (g) => ((g.board.hunt = ''), gold(g, g.bill)), text: (g) => pick(g, ['You put the proof on the counter. The clerk looks at it, and pushes it back to you with a pencil.', '“Dead or alive,” says the clerk. He looks at the bag. “Well,” he says. “One of the two.”', 'They pay you, and take the notice down. Under it hangs another one, a little older. It is about the same ones.', 'Somebody buys you a drink. Somebody else buys you a second one. The third one you have to pay for yourself: they have already forgotten.']), options: [{ t: 'Go on', to: 'town' }] });
scene('hunt.ran', { title: 'No reward', text: 'You come back without a hat, and without a reward. “They were not there,” you say.\n\n“They are behind you,” says the clerk.', options: [{ t: 'Go on', to: 'town' }] });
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
scene('job.lost', { title: 'A job', enter: (g) => (health(g, -Math.round(figures(g.hero).maxHp * 0.15)), gold(g, pay(g, 15))), text: (g) => `${JOBS[g.job].options[g.how][3]}\n\nThey give you something for the trouble. It is not much. It was a lot of trouble.`, options: back });
/** For the town screen: the parcel, when you are in the right place. */
export const parcel = (g) => ({ t: `Deliver ${PARCELS[g.parcel?.what ?? 0][0]}`, when: () => g.parcel?.to === g.at, to: 'parcel' });
scene('parcel', { title: 'Special delivery', enter: (g) => { gold(g, g.parcel.pay); g.delivered = g.parcel.what; g.parcel = null; }, text: (g) => PARCELS[g.delivered][1], options: back });

// ---------------------------------------------------------------- down into the mine

scene('mine.1', {
	title: 'The upper halls',
	text: 'You leave the daylight behind. Every hall has a table in it, and on every table there is still dinner. The soup has a skin. A chair lies on its side.\n\nIn the third hall somebody is sitting at the end of the table. He is very pale, and very friendly, and he ends at the belt.\n\n“I cannot lie to you about your chances,” he says. There is something white, like milk, on his chin. “But you have my sympathies.”',
	options: [
		{ t: 'Ask him what it is', to: 'mine.what' },
		{ t: 'Ask him whether there is another way', roll: ['charm', 13], to: 'mine.way', no: 'mine.what' },
		{ t: 'Walk around the table, along the wall', to: 'mine.2' },
	],
});
scene('mine.what', { title: 'The upper halls', text: '“A perfect organism,” he says. “I admire its purity. No conscience, no remorse, no hobbies.”\n\n“You admire it.”\n\n“I am a mine clerk,” he says. “I only ever get to see turnips.”', options: [{ t: 'Go on', to: 'mine.2' }] });
scene('mine.way', { title: 'The upper halls', enter: (g) => give(g, 'potion'), text: '“The way that the cat took,” he says, and points.\n\nBehind the oven there is a hatch, and behind the hatch a cupboard, with a red cross on it, that nobody has emptied. A ginger cat is sitting in it, and looks at you as if this were YOUR fault. It has survived. It is the only one who has done everything right.', options: [{ t: 'Take the cat up, then go on', do: (g) => pass(g, 2), to: 'mine.2' }] });
scene('mine.2', {
	title: 'The long hall',
	text: (g) => `Pillars, on both sides, for as far as the lamp reaches. It is so quiet that you can hear ${name(g)} blink.

On the floor lies a skin. It is as long as you are, and quite thin, like the skin of an onion. It is still wet.

“It is getting bigger,” says ${name(g)}. “They said that it was so high.” The hand stops at the knee.

Somewhere in front of you there is a drum in the deep. No. It is not a drum. It is a tail.`,
	options: [
		{ t: 'From pillar to pillar, on tiptoe', roll: ['dexterity', 13], to: 'mine.3', no: 'mine.heard' },
		{ t: 'Put out the lamp, and count the pillars', roll: ['intelligence', 13], to: 'mine.3', no: 'mine.heard' },
		{ t: 'Run', roll: ['speed', 13], to: 'mine.3', no: 'mine.heard' },
	],
});
scene('mine.heard', { title: 'The long hall', enter: (g) => health(g, -14), text: 'You knock over a suit of armor. It falls into a well. It falls for a long time, and touches the sides, and there is a bucket on a chain, and a second suit of armor.\n\n“Fool of a Took,” says your companion, who has no idea what it means either.\n\nSomething goes past you in the dark. It only brushes you. It wants to see how you run.', options: [{ t: 'Go on, faster', to: 'mine.3' }] });
scene('mine.3', { title: 'The edge', text: 'The hall ends at the shaft. There is a platform with a railing, and a yellow machine that the dwarves use for lifting carts: two legs, two arms, and a seat for somebody with strong nerves.\n\n“I can drive that,” you say.\n\n“Can you?”\n\nIt has two levers, and a sign that says CAUTION.', options: [
	{ t: 'Get into the loader', roll: ['strength', 14], to: 'mine.loader', no: 'xeno.shaft' },
	{ t: 'Climb down the ladder like a normal person', to: 'xeno.shaft' },
] });
scene('mine.loader', { title: 'The edge', text: 'It hisses. It lifts one foot. You are three meters tall, and yellow, and there is a small lamp blinking on your head.\n\nOut of the shaft comes a hand, then a second one, and then a head as long as a boat. It sees you. For the first time it stops.\n\n“Get away from him,” you say, and look at your companion, “you—”\n\nThe rest is lost in the noise of the engine.', options: [{ t: 'Fight', note: 'you hit first, and hard', fight: 'xenomorph', edge: { first: true, health: 0.85 }, to: 'xeno.won' }] });

// ---------------------------------------------------------------- up Crom's Peak

export const startClimb = (g) => (g.seen['climb.4'] ? 'climb.again' : 'climb.1');
scene('climb.again', { title: 'Crom’s Peak', text: (g) => `You know the way by now. The swords make room for you. The old man with the staff only lifts his hat. “You again,” he says. “Good.”

${name(g)} counts the steps, out loud, so that nobody has to think about anything else.`, options: [{ t: 'Up', to: 'peak' }] });
scene('climb.1', {
	title: 'The field of swords',
	text: (g) => `The path goes through the swords. It is snowing upward.

Between the blades there are people. You can see the snow through them. A knight with no head, holding it under his arm. A woman with a bow. Two brothers. An entire marching band. All of them went up before you.

“Turn around,” says the headless one. He is not unfriendly. “We were better than you, and there were more of us.”

“And we had a tuba,” says the marching band.${night(g) ? ' In the dark they glow a little.' : ''}`,
	options: [
		{ t: 'Ask them what they would do differently', roll: ['charm', 13], to: 'climb.told', no: 'climb.cold' },
		{ t: 'Kneel down for a moment, next to the smallest sword', to: 'climb.kneel' },
		{ t: 'Go on. If you stop now, you will stop for good', to: 'climb.2' },
	],
});
scene('climb.told', { title: 'The field of swords', enter: (g) => ((g.flags.told = true), give(g, 'potion', 2)), text: 'Nobody has asked them that. They all start talking at once.\n\n“Every third breath,” says the woman with the bow. “After every third breath she burns. Get your shield up BEFORE.” “When she comes down, she gets angry. Keep something back for that.” “Do not wear the good boots,” says the tuba.\n\nThen they look through their bags. You cannot drink what ghosts give you. But they tell you where they fell, and there it still lies, under the snow, in small red bottles.', options: [{ t: 'Thank every one of them', to: 'climb.2' }] });
scene('climb.cold', { title: 'The field of swords', enter: (g) => health(g, -10), text: '“DIFFERENTLY?” says the headless knight. It gets very cold.\n\nIt was a bad question. You notice it by your ears.', options: [{ t: 'Go on', to: 'climb.2' }] });
scene('climb.kneel', { title: 'The field of swords', enter: (g) => health(g, 25), text: 'It is a wooden sword. Somebody has carved a name into it, with an E the wrong way around.\n\nYou stay for a while. When you stand up, the wind has turned, and is in your back.', options: [{ t: 'Go on', to: 'climb.2' }] });
scene('climb.2', {
	title: 'The ledge',
	text: (g) => `The path is now as wide as a foot. On the left there is rock. On the right there is weather.

Above you, somebody clears his throat. Somebody very big. Then you see that it is not somebody. It is about a third of the mountain, and it is snow, and it has only just begun to lean.

“Nobody,” whispers ${name(g)}, “say anything.”

In your bag something is ticking. It is the egg timer. You had forgotten the egg timer.`,
	options: [
		{ t: 'Run along the ledge', roll: ['speed', 14], to: 'climb.3', no: 'climb.buried' },
		{ t: 'Press yourself against the rock, and hold on', roll: ['strength', 14], to: 'climb.3', no: 'climb.buried' },
		{ t: 'Catch the timer before it rings', roll: ['dexterity', 14], to: 'climb.timer', no: 'climb.buried' },
	],
});
scene('climb.timer', { title: 'The ledge', text: 'You have it between two fingers. It says one second. It will say one second for the rest of its life.\n\nThe snow looks down on you, for a long moment. Then it leans back again.', options: [{ t: 'Go on, without breathing', to: 'climb.3' }] });
scene('climb.buried', { title: 'The ledge', enter: (g) => (health(g, -22), pass(g, 5)), text: 'White. Then blue. Then black.\n\nYou do not know where up is. You spit, and see which way it runs. It runs into your eye. So up is the other way.\n\nWhen your hand comes through the snow, somebody takes hold of it, and pulls, and swears, and does not let go.', options: [{ t: 'Cough, and go on', to: 'climb.3' }] });
scene('climb.3', {
	title: 'The cave',
	text: (g) => `There is a cave, out of the wind. You feel it before you are inside: this place is strong with something.

“What is in there?” asks ${name(g)}.

Only what you take with you.

Somebody is standing at the far end. ${is(g, 'bard') ? 'You take a step back. You have never seen anybody so beautiful.' : 'It has your boots on.'} It lifts its head, and it has your face, and it looks tired.

“You do not have to do this,” it says. “Nobody would know.”`,
	options: [
		{ t: 'Fight it', to: 'climb.self' },
		{ t: '“I would know”', roll: ['constitution', 13], to: 'climb.know', no: 'climb.self' },
		{ t: 'Put your arms around it', roll: ['charm', 13], to: 'climb.hug', no: 'climb.self' },
	],
});
scene('climb.self', { title: 'The cave', enter: (g) => health(g, -20), text: 'You hit it. It hits you, at the same time, in the same place. This goes on for as long as you want it to.\n\nIn the end you lower your hands, and it lowers its hands. It has a split lip. You touch your own.', options: [{ t: 'Walk past it', to: 'climb.4' }] });
scene('climb.know', { title: 'The cave', enter: (g) => health(g, 30), text: 'It nods. “I thought that you would say that,” it says. “I only wanted to have asked.”\n\nIt steps aside. It has made a fire back there, and there is tea.', options: [{ t: 'Drink it, and go on', to: 'climb.4' }] });
scene('climb.hug', { title: 'The cave', enter: (g) => health(g, 45), text: 'It is stiff at first. Then it is not.\n\n“It is not your fault,” you say.\n\n“I know.”\n\n“It is not your fault.”\n\nIt starts to cry, and so do you, and it is only fair, because it is the same person. When you open your eyes, you are standing alone in a cave, with your arms around yourself. Your companion looks discreetly at a stalactite.', options: [{ t: 'Go on', to: 'climb.4' }] });
scene('climb.4', {
	title: 'The last bridge',
	text: `A bridge of stone, as narrow as a table, over nothing. In the middle of it stands an old man in gray, with a staff, and a hat that has seen better weather.

“YOU SHALL NOT—” he begins. Then he puts on his glasses. “Oh. You are not him. I beg your pardon. I have been waiting for somebody with a whip. It has been years.”

He makes room for you, as much as the bridge allows.

“All that you have to decide,” says the old man, “is what to do with the time that is given to you.” He pulls out a watch. “I would say about ten minutes. She has just woken up.”`,
	options: [
		{ t: 'Ask him to come along', to: 'climb.wizard' },
		{ t: 'Sit down with him, and rest for as long as he lets you', do: (g) => { const f = figures(g.hero); health(g, Math.round(f.maxHp * 0.5)); g.hero.mp = Math.min(f.maxMp, g.hero.mp + Math.round(f.maxMp * 0.5)); }, to: 'climb.rest' },
	],
});
scene('climb.wizard', { title: 'The last bridge', enter: (g) => { const f = figures(g.hero); Object.assign(g.hero, { hp: f.maxHp, mp: f.maxMp }); note(g, 'Health and magic are full.', 'good'); }, text: '“I would be of no help to you,” says the old man. “I always leave shortly before it gets difficult. It is something of a habit.”\n\nBut he puts his hand on your head, and it is as if somebody had opened a window.\n\n“And now,” he says, and is in a hurry all of a sudden, “look to the east at dawn on the—no. That was somebody else, too.”', options: [{ t: 'Climb the last steps', to: 'peak' }] });
scene('climb.rest', { title: 'The last bridge', text: 'He blows a ring of smoke, and through the ring he blows a ship. You sit there, and let your legs hang over the edge of the world.\n\n“Is it going to be all right?” you ask.\n\n“I have no idea,” says the old man cheerfully. “That is the only encouraging thing that I can tell you.”', options: [{ t: 'Climb the last steps', to: 'peak' }] });
