// The Digital Knot: every scene, its quotes, its four objects and where each one leads.
// The game, the admin map and scripts/check-knot.mjs all read this file.
//
// Each object is [name, goes to, what it means]. The order is always: forward, back,
// sideways, out. "goes to" is a scene id, or FRONT (the home page), OUT or EXIT.
// `secret` is an id from cheat-log.js (ALL_CHEATS) or achievements.js (SECRETS); `how` says
// what reveals it: 'text' (highlight a quote), or an object: 'on', 'back', 'side', 'out'.
// `also` is a second secret in the same scene, with its own `how`.
// Every film in a scene has at least one quote.

export const FRONT = 'FRONT';
export const OUT = 'OUT';
export const EXIT = 'EXIT';
export const START = '1A';
export const KINDS = ['on', 'back', 'side', 'out'];
/** No golden token here: the first scene (it would only pay back the one just used) and the quiet room. */
export const NO_COIN = [START, '9D'];

export const LEVELS = [
	['Coming attractions', 'Action, 1988 to 2004'],
	['After-school adventures', 'Lost treasure and strange friends'],
	['The rec room', 'Comedies for a sick day'],
	['The comedy aisle', 'Rented on every sleepover, 1993 to 2004'],
	['Once upon a sword', 'Fairy tales, warriors and spirits'],
	["Don't go in there", 'Water, space and things under the ground'],
	['The horror shelf', 'Rented on a Friday, regretted by midnight'],
	['The twist', 'Nothing is what it looks like'],
	['In the trenches', 'War movies, the loud ones and the quiet ones'],
	['The dorm-room wall', 'The posters everybody had'],
	['The machine', 'Computers, robots and the way out'],
];

/**
 * @typedef {[name: string, to: string, why: string]} Thing
 * @typedef {{ films: string[], setting: string, quotes: [film: string, text: string][], things: Thing[], secret: string, how: string, also?: { secret: string, how: string } }} Scene
 */

/** @type {Record<string, Scene>} */
export const SCENES = {
	'1A': {
		films: ['Last Action Hero', 'Team America', 'Armageddon'],
		setting: 'An empty movie theater. The screen is ripped open, and puppet strings hang from the ceiling.',
		quotes: [
			['Last Action Hero', 'To be or not to be. Not to be.'],
			['Team America', 'Matt Damon.'],
			['Armageddon', 'The United States government just asked us to save the world. Anybody wanna say no?'],
		],
		things: [
			['Golden ticket stub', '1B', 'The magic ticket that takes the boy into the movie. You got in with something golden, so trust gold.'],
			['Popcorn bucket', FRONT, 'Every trip to the movies starts at the counter, and ends there.'],
			['Puppet strings', '1C', 'Someone else is pulling them, so you move sideways.'],
			['Exploding cigar', OUT, 'In an action movie everything blows up. So do you.'],
		],
		secret: 'cat-saver-kaboom',
		how: 'text',
	},
	'1B': {
		films: ['The Rock', 'The Shawshank Redemption'],
		setting: 'A prison cell with a view of a foggy bay.',
		quotes: [
			['The Rock', 'Welcome to the Rock.'],
			['The Shawshank Redemption', "Get busy livin', or get busy dyin'."],
		],
		things: [
			['Poster on the wall', '2A', 'There is a tunnel behind it, and it took 19 years to dig.'],
			['Rock hammer', '1A', 'Small, patient, and it takes you back to the digging.'],
			['Green glass beads', '1D', 'The gas from the rockets. Handle them carefully and step aside.'],
			['Cell door', OUT, "It is open. That's the trap: the guards are right outside."],
		],
		secret: 'epsteindidntkillhimself',
		how: 'text',
		also: { secret: 'clackers-vx', how: 'side' },
	},
	'1C': {
		films: ['Speed', 'Die Hard'],
		setting: 'An elevator shaft next to a freeway with a gap in it.',
		quotes: [
			['Speed', 'Pop quiz, hotshot.'],
			['Die Hard', 'Yippee-ki-yay.'],
		],
		things: [
			['Air vent', '1B', 'The only way through the tower is the crawl space.'],
			['Elevator button', '1A', 'The elevator goes back down to where you came from.'],
			['Bus steering wheel', '1D', "You can turn, but you can't slow down."],
			['Loose fire hose', OUT, 'Tied around his waist, it holds. You forgot to tie it.'],
		],
		secret: 'howdoyouturnthison',
		how: 'side',
		also: { secret: 'dialup-bomb', how: 'text' },
	},
	'1D': {
		films: ['Léon: The Professional', 'The Fifth Element'],
		setting: 'A small flat with a flying taxi waiting at the window.',
		quotes: [
			['Léon: The Professional', 'No women, no kids.'],
			['The Fifth Element', 'Multipass!'],
		],
		things: [
			['Potted plant', '2A', 'His best friend, and it always moves on with him.'],
			['Glass of milk', '1B', 'What he drinks at home, between jobs.'],
			['Orange travel pass', '1C', 'Shown at every gate, and it always works.'],
			['Ring from a grenade', OUT, 'The last trick. Everyone leaves the building.'],
		],
		secret: 'hesoyam',
		how: 'back',
	},
	'2A': {
		films: ['The Goonies', 'Honey, I Shrunk the Kids'],
		setting: 'A wet cave where the grass is as tall as trees.',
		quotes: [
			['The Goonies', 'Goonies never say die!'],
			['Honey, I Shrunk the Kids', 'I shrunk the kids.'],
		],
		things: [
			['Bone-carved key', '2B', 'It opens the way down to the ship.'],
			['Doubloon', '1B', 'It lines up with the coast you started from.'],
			['Giant oatmeal cookie', '2D', 'Food for the shrunken kids, and for the ant who carries you.'],
			['Lawn sprinkler', OUT, 'Every drop is as big as a car. You get washed out.'],
		],
		secret: 'almanac-fly',
		how: 'side',
	},
	'2B': {
		films: ['Indiana Jones (the original 3)'],
		setting: 'A temple with one small idol on a stone block, and rails that run into a mine.',
		quotes: [
			['Raiders of the Lost Ark', "Snakes. Why'd it have to be snakes?"],
			['Temple of Doom', 'Fortune and glory, kid.'],
			['The Last Crusade', 'That belongs in a museum!'],
		],
		things: [
			['Plain wooden cup', '2C', 'The Last Crusade: the right one is the cup of a carpenter.'],
			['Brown hat', '2A', 'He always goes back for it.'],
			['Mine cart', '2D', 'The Temple of Doom: it takes the other track.'],
			['Golden idol', OUT, 'Raiders of the Lost Ark: take it, and the boulder rolls.'],
		],
		secret: 'xyzzy',
		how: 'text',
	},
	'2C': {
		films: ['The Mummy', 'Big Trouble in Little China'],
		setting: 'A tomb under a neon alley.',
		quotes: [
			['The Mummy', 'Death is only the beginning.'],
			['Big Trouble in Little China', "It's all in the reflexes."],
		],
		things: [
			['Truck keys', '3A', 'The truck always gets you out.'],
			['Golden book', '2B', 'Reading from it sends the dead back.'],
			['Puzzle box', '2D', 'It is also a key, but to a side room.'],
			['Black book', OUT, 'You must not read from the book.'],
		],
		secret: 'terminal-door',
		how: 'out',
	},
	'2D': {
		films: ['E.T.', 'The NeverEnding Story'],
		setting: 'A bike and a white dragon, both in front of a huge moon.',
		quotes: [
			['E.T.', 'E.T. phone home.'],
			['The NeverEnding Story', 'Never give up, and good luck will find you.'],
		],
		things: [
			['Bicycle', '2B', 'In the right company, it flies.'],
			['Speak-and-spell phone', '2A', 'It calls home, so you go home.'],
			["Dragon's ear", '2C', 'Scratch it and he takes you for a ride.'],
			['Muddy swamp', OUT, 'Whoever gets sad in there sinks.'],
		],
		secret: 'strider-moon',
		how: 'text',
	},
	'3A': {
		films: ["Ferris Bueller's Day Off", 'Clueless'],
		setting: "A teenager's bedroom with a computer that picks outfits.",
		quotes: [
			["Ferris Bueller's Day Off", 'Life moves pretty fast.'],
			['Clueless', 'As if!'],
		],
		things: [
			['Red sports car', '3B', 'The day only starts once you take it out.'],
			['Fake sleeping dummy', '2C', 'Your parents think you never left the bed.'],
			['Yellow plaid jacket', '3C', 'Off to the mall, which is not on the way.'],
			['Answering machine', OUT, "The principal is on the line. You're caught."],
		],
		secret: 'home-arcade',
		how: 'text',
		also: { secret: 'home-d20', how: 'side' },
	},
	'3B': {
		films: ["Wayne's World 1 and 2", 'Airheads'],
		setting: 'A basement studio with a radio mast on the roof.',
		quotes: [
			["Wayne's World", "We're not worthy!"],
			["Wayne's World 2", 'If you book them, they will come.'],
			['Airheads', "Who'd win in a wrestling match, Lemmy or God?"],
		],
		things: [
			['White guitar', '4A', 'It will be mine. You played it, and you got it.'],
			['Backstage pass', '3A', 'You are not worthy, but you may go back in.'],
			['Demo tape', '3D', 'They only wanted somebody to play it.'],
			['Plastic water pistol', OUT, 'It looks real enough for the police outside.'],
		],
		secret: 'trumpet-rec',
		how: 'side',
	},
	'3C': {
		films: ['Home Alone 1 and 2', 'A Christmas Story'],
		setting: 'A snowed-in house with a glowing lamp in the window.',
		quotes: [
			['Home Alone', 'Keep the change, ya filthy animal.'],
			['Home Alone 2', 'Merry Christmas, ya filthy animal.'],
			['A Christmas Story', "You'll shoot your eye out!"],
		],
		things: [
			['Wooden sled', '3B', 'Down the stairs and straight out of the front door.'],
			['Aftershave', '3A', 'It hurts every single time.'],
			['Leg lamp', '3D', 'A major award, shining on the window next door.'],
			['Red-hot doorknob', OUT, 'The burglars learned this one the hard way.'],
		],
		secret: 'boo',
		how: 'out',
	},
	'3D': {
		films: ['Zoolander', 'Austin Powers: The Spy Who Shagged Me'],
		setting: 'A catwalk inside a volcano.',
		quotes: [
			['Zoolander', 'What is this? A center for ants?'],
			['Austin Powers: The Spy Who Shagged Me', 'Get in my belly!'],
		],
		things: [
			['Tiny phone', '4A', 'The smaller the phone, the more important the call.'],
			['Tiny school model', '3B', 'It has to be at least three times bigger. Start again.'],
			['Glass of purple liquid', '3C', 'Somebody has stolen your mojo, so you chase it.'],
			['Gas pump', OUT, 'A very bad place for a gasoline fight.'],
		],
		secret: 'cat-face',
		how: 'text',
	},
	'4A': {
		films: ['The Waterboy', 'Dodgeball'],
		setting: 'A locker room between a football field and a small gym.',
		quotes: [
			['The Waterboy', "Mama says that alligators are ornery 'cause they got all them teeth but no toothbrush."],
			['Dodgeball', 'If you can dodge a wrench, you can dodge a ball.'],
		],
		things: [
			['Water jug', '4B', "It's his whole career, and it carries him to the big game."],
			['Alligator tail', '3B', "Mama cooked it. You're home again."],
			['Blindfold', '4D', 'He puts it on to win. You feel your way sideways.'],
			['Flying wrench', OUT, "You didn't dodge."],
		],
		secret: 'thereisnocowlevel',
		how: 'text',
	},
	'4B': {
		films: ['The Mask', 'Dumb and Dumber'],
		setting: 'A nightclub with a dog-shaped van parked at the stage.',
		quotes: [
			['The Mask', 'Somebody stop me!'],
			['Dumb and Dumber', "So you're telling me there's a chance."],
		],
		things: [
			['Wooden mask', '4C', 'Put it on at night, and nothing can stop you.'],
			['Dog-shaped van', '4A', 'They drove it across the country, for hours, in the wrong direction.'],
			['Briefcase full of notes', '4D', 'The money is gone, but every note is as good as money. Follow it.'],
			['Giant mallet', OUT, 'It was meant for the alarm clock.'],
		],
		secret: 'terminal-rtfm',
		how: 'back',
	},
	'4C': {
		films: ['Jumanji', 'Mrs. Doubtfire'],
		setting: 'A living room with a jungle growing out of the fireplace.',
		quotes: [
			['Jumanji', 'What year is it?'],
			['Mrs. Doubtfire', 'It was a run-by fruiting!'],
		],
		things: [
			['Carved board game', '5A', 'Finish the game, and everything moves on.'],
			['Gray wig', '4B', 'He changes back in the bathroom, again and again.'],
			['Frosted cake', '4D', 'With the icing on, it makes a new face in a hurry.'],
			["Hunter's helmet", OUT, 'He has been after you since 1969, and he just found you.'],
		],
		secret: 'about-eyes',
		how: 'text',
	},
	'4D': {
		films: ['The Big Lebowski', 'Office Space'],
		setting: 'A bowling alley with office desks between the lanes.',
		quotes: [
			['The Big Lebowski', 'The Dude abides.'],
			['Office Space', 'I believe you have my stapler.'],
		],
		things: [
			['Bowling ball', '4B', "It rolls straight on. Mark it zero if you're over the line."],
			['Red stapler', '4A', 'They keep moving his desk, and he always wants this back.'],
			['Persian rug', '4C', 'It tied the room together. In his dream it flies.'],
			['Cover sheet', OUT, 'You forgot to put it on your report. Now everybody wants to talk to you.'],
		],
		secret: 'idclip',
		how: 'side',
	},
	'5A': {
		films: ['The Princess Bride', 'Robin Hood: Men in Tights'],
		setting: 'A cliff below a castle. The same actor is in both movies.',
		quotes: [
			['The Princess Bride', 'Inconceivable!'],
			['Robin Hood: Men in Tights', 'Unlike some other Robin Hoods, I can speak with an English accent.'],
		],
		things: [
			['Six-fingered glove', '5B', 'It leads to the man he has been looking for all his life.'],
			["Giant's cloak", '4C', 'It scares the guards at the gate you came from.'],
			['Green tights', '5D', 'Manly men, on their way through the forest.'],
			['Two cups of wine', OUT, 'Both are poisoned.'],
		],
		secret: 'wizard-flag',
		how: 'text',
	},
	'5B': {
		films: ['Shrek', 'Edward Scissorhands'],
		setting: 'A swamp at the end of a street of pastel houses.',
		quotes: [
			['Shrek', 'Ogres are like onions.'],
			['Edward Scissorhands', "I'm not finished."],
		],
		things: [
			['Onion', '5C', 'It has layers, so you go one deeper.'],
			['Fairy-tale outhouse', '5A', 'The place where the story starts.'],
			['Hedge cut like a dinosaur', '5D', 'His gift to the neighbors, one yard further.'],
			['Pitchfork', OUT, 'The whole town is behind it, and it wants you gone.'],
		],
		secret: 'goat',
		how: 'text',
	},
	'5C': {
		films: ['Gladiator', 'Dances with Wolves'],
		setting: 'A field of wheat that turns into open prairie.',
		quotes: [
			['Gladiator', 'Are you not entertained?'],
			['Dances with Wolves', 'Can you see that you will always be my friend?'],
		],
		things: [
			['Ear of wheat', '6A', 'His hand over the field, on the way home.'],
			['Handful of sand', '5B', 'He picks it up before every fight, also the last one.'],
			["Wolf's paw print", '5D', 'Follow the wolf. He knows another way.'],
			["Emperor's thumb", OUT, 'It points down.'],
		],
		secret: 'oss',
		how: 'side',
	},
	'5D': {
		films: ['Princess Mononoke', 'Spirited Away', 'Crouching Tiger, Hidden Dragon'],
		setting: 'A bath house above a bamboo forest at dusk.',
		quotes: [
			['Princess Mononoke', 'To see with eyes unclouded by hate.'],
			['Spirited Away', "If you completely forget your name, you'll never find your way back home."],
			['Crouching Tiger, Hidden Dragon', 'A faithful heart makes wishes come true.'],
		],
		things: [
			['Green sword', '5B', 'Stolen by night, over the rooftops, to the next place.'],
			['Small paper train ticket', '5A', "A one-way ride, and it's the way back that's hard."],
			['Rattling forest spirit', '5C', 'Where they live, the forest is healthy. They show you a path.'],
			['Plate of food', OUT, "It isn't yours. The parents ate it and became pigs."],
		],
		secret: 'ichooseyou',
		how: 'back',
	},
	'6A': {
		films: ['Jaws'],
		setting: 'A beach with one yellow barrel far out in the water.',
		quotes: [
			['Jaws', "You're gonna need a bigger boat."],
		],
		things: [
			['Air tank', '6B', 'The shot that ends it.'],
			['Beach closed sign', '5C', 'You should have listened and stayed on the sand.'],
			['Yellow barrel', '6C', 'It shows where the thing in the water goes.'],
			['Swimming raft', OUT, 'The first place it looks.'],
		],
		secret: 'blacksheepwall',
		how: 'text',
	},
	'6B': {
		films: ['Alien, Aliens and Alien 3'],
		setting: 'A dripping spaceship corridor with one light still blinking.',
		quotes: [
			['Alien', "I can't lie to you about your chances, but you have my sympathies."],
			['Aliens', 'Get away from her!'],
			['Alien 3', "You've been in my life so long, I can't remember anything else."],
		],
		things: [
			['Yellow power loader', '7A', 'The only fair fight in the building.'],
			["Ship's cat", '6A', 'She went back for the cat.'],
			['Motion tracker', '6D', 'It beeps faster and faster, so you take the side corridor.'],
			['Leathery egg', OUT, 'Never look inside.'],
		],
		secret: 'almanac-egg',
		how: 'out',
	},
	'6C': {
		films: ['The Thing', 'Tremors', 'Predator 1 and 2'],
		setting: 'A snowed-in outpost between a desert and a jungle.',
		quotes: [
			['The Thing', "Nobody trusts anybody now, and we're all very tired."],
			['Tremors', "Broke into the wrong goddamn rec room, didn't ya?"],
			['Predator', 'Get to the chopper!'],
			['Predator 2', 'Want some candy?'],
		],
		things: [
			['Hot wire in a dish', '6B', 'The blood test. Now you know who is who.'],
			['Big boulder', '6A', "They can't get you on the rock where you began."],
			['Wet mud', '6D', "It can't see you, so you slip past sideways."],
			['Friendly sled dog', OUT, "That's not a dog."],
		],
		secret: 'glurpglurp',
		how: 'text',
	},
	'6D': {
		films: ['Titanic', 'Waterworld', 'Cast Away'],
		setting: 'A door, a raft and a volleyball on an endless sea.',
		quotes: [
			['Titanic', "I'm the king of the world!"],
			['Waterworld', "Nothing's free in Waterworld."],
			['Cast Away', 'Wilson!'],
		],
		things: [
			['Volleyball with a face', '7A', 'The best company on the way home.'],
			["Ship's whistle", '6B', 'Blow it and the lifeboat comes back.'],
			["Map on a girl's back", '6C', 'It shows dry land, if you can read it.'],
			['Floating door', OUT, 'There was room for two. There is no room for you.'],
		],
		secret: 'myprecious',
		how: 'text',
	},
	'7A': {
		films: ['Scream', 'Friday the 13th'],
		setting: 'A kitchen with a phone ringing, and a lake outside.',
		quotes: [
			['Scream', 'Do you like scary movies?'],
			['Friday the 13th', 'Kill her, Mommy!'],
		],
		things: [
			['Video cassette', '7B', 'The rules are in there: never say "I\'ll be right back".'],
			['Cordless phone', '6B', 'You pick it up again, and it all starts over.'],
			['Canoe', '7D', 'It takes you out on the lake. It looks quiet.'],
			['Pan of popcorn', OUT, "You waited too long. It's burning."],
		],
		secret: 'abacabb',
		how: 'text',
	},
	'7B': {
		films: ['The Shining', 'It'],
		setting: 'A long hotel corridor with a storm drain at the end.',
		quotes: [
			['The Shining', "Here's Johnny!"],
			['It', 'We all float down here.'],
		],
		things: [
			['Footprints in the snow', '7C', 'He walked backwards in them, and got out of the maze.'],
			['Tricycle', '7A', 'Round the corridors, and back where you started.'],
			['Paper boat', '7D', 'It follows the rain down the street.'],
			['Red balloon', OUT, "You shouldn't have taken it."],
		],
		secret: 'dialup-666',
		how: 'side',
		also: { secret: 'turtles', how: 'text' },
	},
	'7C': {
		films: ['The Ring', 'The Blair Witch Project', 'The Fog'],
		setting: 'A television in the middle of a dark wood, with fog rolling in from the sea.',
		quotes: [
			['The Ring', 'Seven days.'],
			['The Blair Witch Project', "I'm scared to close my eyes, and I'm scared to open them."],
			['The Fog', 'Look for the fog.'],
		],
		things: [
			['Copied tape', '8A', 'You made a copy and showed it to someone. That saves you.'],
			['Map in the creek', '7B', 'He kicked it in, so you walk in circles.'],
			['Lighthouse radio', '7D', 'She warns the town, and guides you round the fog.'],
			['Stone well', OUT, 'Something climbs out of it.'],
		],
		secret: 'iwkym',
		how: 'out',
		also: { secret: 'lostwoods', how: 'back' },
	},
	'7D': {
		films: ['28 Days Later', 'Blade'],
		setting: 'An empty city street, and a nightclub with wet floors.',
		quotes: [
			['28 Days Later', 'Hello?'],
			['Blade', 'There are worse things out tonight than vampires.'],
		],
		things: [
			['Silver sword', '7B', 'He walks by day, and he clears the way.'],
			['Hospital gown', '7A', 'You wake up, and everybody is gone.'],
			['Big HELLO sheet', '7C', 'A plane sees it from the next valley.'],
			['Sprinkler tap', OUT, "It doesn't rain water in this club."],
		],
		secret: 'heyzoos',
		how: 'text',
	},
	'8A': {
		films: ['Seven', 'The Silence of the Lambs'],
		setting: 'A library at night, under a cell made of glass.',
		quotes: [
			['Seven', "What's in the box?"],
			['The Silence of the Lambs', "I'm having an old friend for dinner."],
		],
		things: [
			['Library card', '8B', 'The reading list gives him away.'],
			['Case file', '7C', 'Tell him something about yourself, and you get it back.'],
			['Moth cocoon', '8C', 'It leads to another house.'],
			['Cardboard box', OUT, "Don't open it."],
		],
		secret: 'iwanttoplayagame',
		how: 'text',
	},
	'8B': {
		films: ['The Sixth Sense', 'Donnie Darko'],
		setting: "A child's tent in a room with a hole in the roof.",
		quotes: [
			['The Sixth Sense', 'I see dead people.'],
			['Donnie Darko', 'Why are you wearing that stupid man suit?'],
		],
		things: [
			['Wedding ring', '9A', 'It rolls across the floor, and then he understands.'],
			['Red doorknob', '8A', 'Red marks where the two worlds touch. It is locked.'],
			['Rabbit mask', '8D', 'He tells you when the world ends, and where to go.'],
			['Jet engine', OUT, 'It falls from nowhere, right on you.'],
		],
		secret: 'terminal',
		how: 'side',
	},
	'8C': {
		films: ['The Usual Suspects', "Ocean's Eleven"],
		setting: 'A police line-up in front of a casino vault.',
		quotes: [
			['The Usual Suspects', "The greatest trick the Devil ever pulled was convincing the world he didn't exist."],
			["Ocean's Eleven", 'The house always wins.'],
		],
		things: [
			['Coffee mug', '8B', 'The name on the bottom was the whole story.'],
			['Fake vault video', '8A', 'You were watching a recording of before.'],
			['Notice board', '8D', 'He took every detail from it, and so could you.'],
			['Blackjack table', OUT, 'The house always wins.'],
		],
		secret: 'money',
		how: 'out',
	},
	'8D': {
		films: ['Memento', 'The Prestige'],
		setting: 'A stage full of lightbulbs and instant photos.',
		quotes: [
			['Memento', 'Now, where was I?'],
			['The Prestige', 'Are you watching closely?'],
		],
		things: [
			['Top hat', '9A', 'There are many more of them outside. One is yours.'],
			['Fading photo', '8B', 'It un-develops, because the story runs backwards.'],
			['Bouncing rubber ball', '8C', 'It appears behind another door.'],
			['Water tank', OUT, "The lock doesn't open this time."],
		],
		secret: 'iddt',
		how: 'text',
	},
	'9A': {
		films: ['Full Metal Jacket', 'Major Payne'],
		setting: 'A barracks with one bed that is not made properly.',
		quotes: [
			['Full Metal Jacket', 'What is your major malfunction?'],
			['Major Payne', 'Killing is my business, ladies, and business is good.'],
		],
		things: [
			['Polished boots', '9B', 'You pass the inspection and ship out.'],
			['Bunk bed', '8B', 'Make it again until a coin bounces on it.'],
			['Toy train', '9D', "The major's own version of a bedtime story."],
			['Jelly doughnut', OUT, 'You hid it, and everybody pays for it.'],
		],
		secret: 'clackers-name',
		how: 'text',
	},
	'9B': {
		films: ['Forrest Gump'],
		setting: 'A park bench next to a very long road.',
		quotes: [
			['Forrest Gump', 'Life was like a box of chocolates.'],
			['Forrest Gump', 'Run, Forrest! Run!'],
		],
		things: [
			['Running shoes', '9C', 'He just kept going, from coast to coast.'],
			['White feather', '9A', 'It drifts back to the bench.'],
			['Shrimping net', '9D', 'He promised, so he goes where the boats are.'],
			['Box of chocolates', OUT, "You never know what you're gonna get. You got this one."],
		],
		secret: 'clackers-flag',
		how: 'text',
	},
	'9C': {
		films: ['Saving Private Ryan', 'Platoon'],
		setting: 'A bridge in a broken town, with jungle on the other side.',
		quotes: [
			['Saving Private Ryan', 'Earn this.'],
			['Platoon', 'We did not fight the enemy, we fought ourselves.'],
		],
		things: [
			['Dog tags', '10A', 'Read them all, and you find the right name.'],
			['Letter with a stain', '9B', 'Copied out again each time, to be brought home.'],
			['Record player', '9D', 'Quiet for one song, before the noise comes round.'],
			['Signal flare', OUT, 'Everybody can see you now.'],
		],
		secret: 'iddqd',
		how: 'side',
	},
	'9D': {
		films: ["Schindler's List", 'Life Is Beautiful'],
		setting: 'A quiet room with a candle and a typewriter. No jokes, no sound.',
		quotes: [
			["Schindler's List", 'Whoever saves one life, saves the world entire.'],
			['Life Is Beautiful', 'Buongiorno, principessa!'],
		],
		things: [
			['Typed list', '9B', 'The list is life.'],
			['Candle', '9A', 'Its smoke leads back to the beginning of the movie.'],
			['Radio', '9C', 'He plays one song so that she can hear he is alive.'],
			["Child's drawing", '9A', 'No kick-out here. It takes you gently to the start of this level.'],
		],
		secret: '',
		how: '',
	},
	'10A': {
		films: ['Pulp Fiction'],
		setting: 'A diner booth with a briefcase on the seat.',
		quotes: [
			['Pulp Fiction', 'Say "what" again.'],
		],
		things: [
			['Glowing briefcase', '10B', "Nobody ever says what's in it. You take it along."],
			['Gold watch', '9C', 'He goes back for it, whatever it costs.'],
			['Milkshake', '10C', 'Five dollars, and worth the detour.'],
			['Giant syringe', OUT, "Straight to the heart, and you're wide awake on the front page."],
		],
		secret: 'maga',
		how: 'text',
	},
	'10B': {
		films: ['Fight Club', 'Billy Elliot'],
		setting: 'A basement gym with one bare lamp and a ballet bar.',
		quotes: [
			['Fight Club', 'You do not talk about Fight Club.'],
			['Billy Elliot', 'Like electricity.'],
		],
		things: [
			['Bar of soap', '11A', "Pink, expensive, and what it's made of opens every door."],
			['Furniture catalog', '10A', 'Back to the apartment you had before.'],
			['Ballet shoes', '10D', 'He came for the boxing, and joined the class next door.'],
			['Business card', OUT, 'You read it out loud. You broke the first rule.'],
		],
		secret: 'kaioken',
		how: 'out',
	},
	'10C': {
		films: ['EuroTrip', 'My Big Fat Greek Wedding'],
		setting: 'A train through Europe with a wedding in the dining car.',
		quotes: [
			['EuroTrip', "Scotty doesn't know!"],
			['My Big Fat Greek Wedding', 'Put some Windex on it.'],
		],
		things: [
			['Night train ticket', '10B', 'They only wanted to go to Berlin.'],
			['Blue spray bottle', '10A', 'It fixes everything, also wrong turns.'],
			['Bundt cake', '10D', "There's a hole in it, so they put a plant in and pass it on."],
			['Soccer scarf', OUT, 'Wrong colors, wrong pub.'],
		],
		secret: 'paint-goat-gray',
		how: 'side',
	},
	'10D': {
		films: ['Amélie', "Bridget Jones's Diary"],
		setting: 'A café in Paris, across the street from a flat in London.',
		quotes: [
			['Amélie', 'Times are hard for dreamers.'],
			["Bridget Jones's Diary", 'I like you very much. Just as you are.'],
		],
		things: [
			['Photo booth album', '11A', 'Put the torn pictures together, and you know who to look for.'],
			['Red diary', '10B', 'You turn back to the first of January.'],
			['Garden gnome', '10C', 'It travels the world and sends you pictures.'],
			['Blue soup', OUT, 'You cooked it for guests. Everybody goes home.'],
		],
		secret: 'dialup-counter',
		how: 'text',
		also: { secret: 'dragon-balls', how: 'side' },
	},
	'11A': {
		films: ['Tron', 'Akira', 'Blade Runner'],
		setting: 'A neon grid that runs into a rainy city at night.',
		quotes: [
			['Tron', 'End of line.'],
			['Akira', 'TETSUO!'],
			['Blade Runner', 'Like tears in rain.'],
		],
		things: [
			['Red motorcycle', '11B', 'It slides sideways to a stop, exactly where you need it.'],
			['Arcade cabinet', '10B', 'You were pulled into the computer through this one.'],
			['Origami unicorn', '11D', 'Somebody knows your dreams, and shows you another way.'],
			['Red and blue capsule', OUT, 'The powers are too much for you.'],
		],
		secret: 'konami',
		how: 'text',
	},
	'11B': {
		films: ['Terminator 1 and 2'],
		setting: 'A steel mill at night, with a motorcycle at the door.',
		quotes: [
			['Terminator', 'Come with me if you want to live.'],
			['Terminator 2', 'Hasta la vista, baby.'],
		],
		things: [
			['Box of roses', '11C', "There's a shotgun in it. This time he came to protect you."],
			['Photo of a woman in a jeep', '11A', 'A soldier carried it through time, back to the start.'],
			['Puddle of liquid metal', '11D', 'It flows through the bars and comes up somewhere else.'],
			['Metal arm', OUT, 'It has to be destroyed, and you with it.'],
		],
		secret: 'wedontneedroads',
		how: 'side',
	},
	'11C': {
		films: ['The Matrix'],
		setting: 'A white room with one ringing phone.',
		quotes: [
			['The Matrix', 'There is no spoon.'],
			['The Matrix', 'I know kung fu.'],
		],
		things: [
			['Ringing phone', EXIT, 'The only way out of the machine, and out of the labyrinth.'],
			['Black cat', '11B', "You've seen it before. They changed something, and you're back."],
			['Bent spoon', '11D', "It isn't the spoon that bends. You do, sideways."],
			['Blue pill', OUT, 'You wake up in your bed and believe whatever you want.'],
		],
		secret: 'bullettime',
		how: 'text',
	},
	'11D': {
		films: ['Star Wars (episodes 4, 5 and 6)'],
		setting: 'A desert with two suns, and a small moon that is no moon.',
		quotes: [
			['Star Wars', "You're my only hope."],
			['The Empire Strikes Back', 'Do, or do not. There is no try.'],
			['Return of the Jedi', "It's a trap!"],
		],
		things: [
			['Small round droid', '11B', 'He carries the plans, so follow him.'],
			['Landspeeder', '11A', "Back to the farm. There's nothing left there for you."],
			['Old freighter', '11C', "She doesn't look like much, but she takes the shortcut."],
			['Hatch in the metal corridor', OUT, "It's a garbage chute, and the walls are moving."],
		],
		secret: 'youshallnotpass',
		how: 'text',
	},
};
