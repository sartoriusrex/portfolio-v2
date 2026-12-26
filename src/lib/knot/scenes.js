// The Digital Knot: every scene, its quotes, its four objects and where each one leads.
// The game, the admin map and scripts/check-knot.mjs all read this file.
//
// Each object is [name, goes to, what it means]. The order is always: forward, back,
// sideways, out. "goes to" is a scene id, or FRONT (the home page), OUT or EXIT.
// `secret` is an id from cheat-log.js (ALL_CHEATS) or achievements.js (SECRETS); `how` says
// what reveals it: 'text' (highlight a quote), or an object: 'on', 'back', 'side', 'out'.
// Every film in a scene has at least one quote.

export const FRONT = 'FRONT';
export const OUT = 'OUT';
export const EXIT = 'EXIT';
export const START = '1A';
export const KINDS = ['on', 'back', 'side', 'out'];

export const LEVELS = [
	['Coming attractions', 'Action, 1988 to 2004'],
	['After-school adventures', 'Lost treasure and strange friends'],
	['The rec room', 'Comedies for a sick day'],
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
 * @typedef {{ films: string[], setting: string, quotes: [film: string, text: string][], things: Thing[], secret: string, how: string }} Scene
 */

/** @type {Record<string, Scene>} */
export const SCENES = {
	'1A': {
		films: ['Last Action Hero', 'Team America'],
		setting: 'An empty movie theater. The screen is ripped open, and puppet strings hang from the ceiling.',
		quotes: [
			['Last Action Hero', 'To be or not to be. Not to be.'],
			['Team America', 'Matt Damon.'],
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
		films: ['The Princess Bride', 'Robin Hood: Men in Tights'],
		setting: 'A cliff below a castle. The same actor is in both movies.',
		quotes: [
			['The Princess Bride', 'Inconceivable!'],
			['Robin Hood: Men in Tights', 'Unlike some other Robin Hoods, I can speak with an English accent.'],
		],
		things: [
			['Six-fingered glove', '4B', 'It leads to the man he has been looking for all his life.'],
			["Giant's cloak", '3B', 'It scares the guards at the gate you came from.'],
			['Green tights', '4D', 'Manly men, on their way through the forest.'],
			['Two cups of wine', OUT, 'Both are poisoned.'],
		],
		secret: 'wizard-flag',
		how: 'text',
	},
	'4B': {
		films: ['Shrek', 'Edward Scissorhands'],
		setting: 'A swamp at the end of a street of pastel houses.',
		quotes: [
			['Shrek', 'Ogres are like onions.'],
			['Edward Scissorhands', "I'm not finished."],
		],
		things: [
			['Onion', '4C', 'It has layers, so you go one deeper.'],
			['Fairy-tale outhouse', '4A', 'The place where the story starts.'],
			['Hedge cut like a dinosaur', '4D', 'His gift to the neighbors, one yard further.'],
			['Pitchfork', OUT, 'The whole town is behind it, and it wants you gone.'],
		],
		secret: 'goat',
		how: 'text',
	},
	'4C': {
		films: ['Gladiator', 'Dances with Wolves'],
		setting: 'A field of wheat that turns into open prairie.',
		quotes: [
			['Gladiator', 'Are you not entertained?'],
			['Dances with Wolves', 'Can you see that you will always be my friend?'],
		],
		things: [
			['Ear of wheat', '5A', 'His hand over the field, on the way home.'],
			['Handful of sand', '4B', 'He picks it up before every fight, also the last one.'],
			["Wolf's paw print", '4D', 'Follow the wolf. He knows another way.'],
			["Emperor's thumb", OUT, 'It points down.'],
		],
		secret: 'oss',
		how: 'side',
	},
	'4D': {
		films: ['Princess Mononoke', 'Spirited Away', 'Crouching Tiger, Hidden Dragon'],
		setting: 'A bath house above a bamboo forest at dusk.',
		quotes: [
			['Princess Mononoke', 'To see with eyes unclouded by hate.'],
			['Spirited Away', "If you completely forget your name, you'll never find your way back home."],
			['Crouching Tiger, Hidden Dragon', 'A faithful heart makes wishes come true.'],
		],
		things: [
			['Green sword', '4B', 'Stolen by night, over the rooftops, to the next place.'],
			['Small paper train ticket', '4A', "A one-way ride, and it's the way back that's hard."],
			['Rattling forest spirit', '4C', 'Where they live, the forest is healthy. They show you a path.'],
			['Plate of food', OUT, "It isn't yours. The parents ate it and became pigs."],
		],
		secret: 'ichooseyou',
		how: 'back',
	},
	'5A': {
		films: ['Jaws'],
		setting: 'A beach with one yellow barrel far out in the water.',
		quotes: [
			['Jaws', "You're gonna need a bigger boat."],
		],
		things: [
			['Air tank', '5B', 'The shot that ends it.'],
			['Beach closed sign', '4C', 'You should have listened and stayed on the sand.'],
			['Yellow barrel', '5C', 'It shows where the thing in the water goes.'],
			['Swimming raft', OUT, 'The first place it looks.'],
		],
		secret: 'blacksheepwall',
		how: 'text',
	},
	'5B': {
		films: ['Alien, Aliens and Alien 3'],
		setting: 'A dripping spaceship corridor with one light still blinking.',
		quotes: [
			['Alien', "I can't lie to you about your chances, but you have my sympathies."],
			['Aliens', 'Get away from her!'],
			['Alien 3', "You've been in my life so long, I can't remember anything else."],
		],
		things: [
			['Yellow power loader', '6A', 'The only fair fight in the building.'],
			["Ship's cat", '5A', 'She went back for the cat.'],
			['Motion tracker', '5D', 'It beeps faster and faster, so you take the side corridor.'],
			['Leathery egg', OUT, 'Never look inside.'],
		],
		secret: 'almanac-egg',
		how: 'out',
	},
	'5C': {
		films: ['The Thing', 'Tremors', 'Predator 1 and 2'],
		setting: 'A snowed-in outpost between a desert and a jungle.',
		quotes: [
			['The Thing', "Nobody trusts anybody now, and we're all very tired."],
			['Tremors', "Broke into the wrong goddamn rec room, didn't ya?"],
			['Predator', 'Get to the chopper!'],
			['Predator 2', 'Want some candy?'],
		],
		things: [
			['Hot wire in a dish', '5B', 'The blood test. Now you know who is who.'],
			['Big boulder', '5A', "They can't get you on the rock where you began."],
			['Wet mud', '5D', "It can't see you, so you slip past sideways."],
			['Friendly sled dog', OUT, "That's not a dog."],
		],
		secret: 'glurpglurp',
		how: 'text',
	},
	'5D': {
		films: ['Titanic', 'Waterworld', 'Cast Away'],
		setting: 'A door, a raft and a volleyball on an endless sea.',
		quotes: [
			['Titanic', "I'm the king of the world!"],
			['Waterworld', "Nothing's free in Waterworld."],
			['Cast Away', 'Wilson!'],
		],
		things: [
			['Volleyball with a face', '6A', 'The best company on the way home.'],
			["Ship's whistle", '5B', 'Blow it and the lifeboat comes back.'],
			["Map on a girl's back", '5C', 'It shows dry land, if you can read it.'],
			['Floating door', OUT, 'There was room for two. There is no room for you.'],
		],
		secret: 'myprecious',
		how: 'text',
	},
	'6A': {
		films: ['Scream', 'Friday the 13th'],
		setting: 'A kitchen with a phone ringing, and a lake outside.',
		quotes: [
			['Scream', 'Do you like scary movies?'],
			['Friday the 13th', 'Kill her, Mommy!'],
		],
		things: [
			['Video cassette', '6B', 'The rules are in there: never say "I\'ll be right back".'],
			['Cordless phone', '5B', 'You pick it up again, and it all starts over.'],
			['Canoe', '6D', 'It takes you out on the lake. It looks quiet.'],
			['Pan of popcorn', OUT, "You waited too long. It's burning."],
		],
		secret: 'abacabb',
		how: 'text',
	},
	'6B': {
		films: ['The Shining', 'It'],
		setting: 'A long hotel corridor with a storm drain at the end.',
		quotes: [
			['The Shining', "Here's Johnny!"],
			['It', 'We all float down here.'],
		],
		things: [
			['Footprints in the snow', '6C', 'He walked backwards in them, and got out of the maze.'],
			['Tricycle', '6A', 'Round the corridors, and back where you started.'],
			['Paper boat', '6D', 'It follows the rain down the street.'],
			['Red balloon', OUT, "You shouldn't have taken it."],
		],
		secret: 'dialup-666',
		how: 'side',
	},
	'6C': {
		films: ['The Ring', 'The Blair Witch Project', 'The Fog'],
		setting: 'A television in the middle of a dark wood, with fog rolling in from the sea.',
		quotes: [
			['The Ring', 'Seven days.'],
			['The Blair Witch Project', "I'm scared to close my eyes, and I'm scared to open them."],
			['The Fog', 'Look for the fog.'],
		],
		things: [
			['Copied tape', '7A', 'You made a copy and showed it to someone. That saves you.'],
			['Map in the creek', '6B', 'He kicked it in, so you walk in circles.'],
			['Lighthouse radio', '6D', 'She warns the town, and guides you round the fog.'],
			['Stone well', OUT, 'Something climbs out of it.'],
		],
		secret: 'iwkym',
		how: 'out',
	},
	'6D': {
		films: ['28 Days Later', 'Blade'],
		setting: 'An empty city street, and a nightclub with wet floors.',
		quotes: [
			['28 Days Later', 'Hello?'],
			['Blade', 'There are worse things out tonight than vampires.'],
		],
		things: [
			['Silver sword', '6B', 'He walks by day, and he clears the way.'],
			['Hospital gown', '6A', 'You wake up, and everybody is gone.'],
			['Big HELLO sheet', '6C', 'A plane sees it from the next valley.'],
			['Sprinkler tap', OUT, "It doesn't rain water in this club."],
		],
		secret: 'heyzoos',
		how: 'text',
	},
	'7A': {
		films: ['Seven', 'The Silence of the Lambs'],
		setting: 'A library at night, under a cell made of glass.',
		quotes: [
			['Seven', "What's in the box?"],
			['The Silence of the Lambs', "I'm having an old friend for dinner."],
		],
		things: [
			['Library card', '7B', 'The reading list gives him away.'],
			['Case file', '6C', 'Tell him something about yourself, and you get it back.'],
			['Moth cocoon', '7C', 'It leads to another house.'],
			['Cardboard box', OUT, "Don't open it."],
		],
		secret: 'iwanttoplayagame',
		how: 'text',
	},
	'7B': {
		films: ['The Sixth Sense', 'Donnie Darko'],
		setting: "A child's tent in a room with a hole in the roof.",
		quotes: [
			['The Sixth Sense', 'I see dead people.'],
			['Donnie Darko', 'Why are you wearing that stupid man suit?'],
		],
		things: [
			['Wedding ring', '8A', 'It rolls across the floor, and then he understands.'],
			['Red doorknob', '7A', 'Red marks where the two worlds touch. It is locked.'],
			['Rabbit mask', '7D', 'He tells you when the world ends, and where to go.'],
			['Jet engine', OUT, 'It falls from nowhere, right on you.'],
		],
		secret: 'terminal',
		how: 'side',
	},
	'7C': {
		films: ['The Usual Suspects', "Ocean's Eleven"],
		setting: 'A police line-up in front of a casino vault.',
		quotes: [
			['The Usual Suspects', "The greatest trick the Devil ever pulled was convincing the world he didn't exist."],
			["Ocean's Eleven", 'The house always wins.'],
		],
		things: [
			['Coffee mug', '7B', 'The name on the bottom was the whole story.'],
			['Fake vault video', '7A', 'You were watching a recording of before.'],
			['Notice board', '7D', 'He took every detail from it, and so could you.'],
			['Blackjack table', OUT, 'The house always wins.'],
		],
		secret: 'money',
		how: 'out',
	},
	'7D': {
		films: ['Memento', 'The Prestige'],
		setting: 'A stage full of lightbulbs and instant photos.',
		quotes: [
			['Memento', 'Now, where was I?'],
			['The Prestige', 'Are you watching closely?'],
		],
		things: [
			['Top hat', '8A', 'There are many more of them outside. One is yours.'],
			['Fading photo', '7B', 'It un-develops, because the story runs backwards.'],
			['Bouncing rubber ball', '7C', 'It appears behind another door.'],
			['Water tank', OUT, "The lock doesn't open this time."],
		],
		secret: 'iddt',
		how: 'text',
	},
	'8A': {
		films: ['Full Metal Jacket', 'Major Payne'],
		setting: 'A barracks with one bed that is not made properly.',
		quotes: [
			['Full Metal Jacket', 'What is your major malfunction?'],
			['Major Payne', 'Killing is my business, ladies, and business is good.'],
		],
		things: [
			['Polished boots', '8B', 'You pass the inspection and ship out.'],
			['Bunk bed', '7B', 'Make it again until a coin bounces on it.'],
			['Toy train', '8D', "The major's own version of a bedtime story."],
			['Jelly doughnut', OUT, 'You hid it, and everybody pays for it.'],
		],
		secret: 'clackers-name',
		how: 'text',
	},
	'8B': {
		films: ['Forrest Gump'],
		setting: 'A park bench next to a very long road.',
		quotes: [
			['Forrest Gump', 'Life was like a box of chocolates.'],
			['Forrest Gump', 'Run, Forrest! Run!'],
		],
		things: [
			['Running shoes', '8C', 'He just kept going, from coast to coast.'],
			['White feather', '8A', 'It drifts back to the bench.'],
			['Shrimping net', '8D', 'He promised, so he goes where the boats are.'],
			['Box of chocolates', OUT, "You never know what you're gonna get. You got this one."],
		],
		secret: 'clackers-flag',
		how: 'text',
	},
	'8C': {
		films: ['Saving Private Ryan', 'Platoon'],
		setting: 'A bridge in a broken town, with jungle on the other side.',
		quotes: [
			['Saving Private Ryan', 'Earn this.'],
			['Platoon', 'We did not fight the enemy, we fought ourselves.'],
		],
		things: [
			['Dog tags', '9A', 'Read them all, and you find the right name.'],
			['Letter with a stain', '8B', 'Copied out again each time, to be brought home.'],
			['Record player', '8D', 'Quiet for one song, before the noise comes round.'],
			['Signal flare', OUT, 'Everybody can see you now.'],
		],
		secret: 'iddqd',
		how: 'side',
	},
	'8D': {
		films: ["Schindler's List", 'Life Is Beautiful'],
		setting: 'A quiet room with a candle and a typewriter. No jokes, no sound.',
		quotes: [
			["Schindler's List", 'Whoever saves one life, saves the world entire.'],
			['Life Is Beautiful', 'Buongiorno, principessa!'],
		],
		things: [
			['Typed list', '8B', 'The list is life.'],
			['Candle', '8A', 'Its smoke leads back to the beginning of the movie.'],
			['Radio', '8C', 'He plays one song so that she can hear he is alive.'],
			["Child's drawing", '8A', 'No kick-out here. It takes you gently to the start of this level.'],
		],
		secret: '',
		how: '',
	},
	'9A': {
		films: ['Pulp Fiction'],
		setting: 'A diner booth with a briefcase on the seat.',
		quotes: [
			['Pulp Fiction', 'Say "what" again.'],
		],
		things: [
			['Glowing briefcase', '9B', "Nobody ever says what's in it. You take it along."],
			['Gold watch', '8C', 'He goes back for it, whatever it costs.'],
			['Milkshake', '9C', 'Five dollars, and worth the detour.'],
			['Giant syringe', OUT, "Straight to the heart, and you're wide awake on the front page."],
		],
		secret: 'maga',
		how: 'text',
	},
	'9B': {
		films: ['Fight Club', 'Billy Elliot'],
		setting: 'A basement gym with one bare lamp and a ballet bar.',
		quotes: [
			['Fight Club', 'You do not talk about Fight Club.'],
			['Billy Elliot', 'Like electricity.'],
		],
		things: [
			['Bar of soap', '10A', "Pink, expensive, and what it's made of opens every door."],
			['Furniture catalog', '9A', 'Back to the apartment you had before.'],
			['Ballet shoes', '9D', 'He came for the boxing, and joined the class next door.'],
			['Business card', OUT, 'You read it out loud. You broke the first rule.'],
		],
		secret: 'kaioken',
		how: 'out',
	},
	'9C': {
		films: ['EuroTrip', 'My Big Fat Greek Wedding'],
		setting: 'A train through Europe with a wedding in the dining car.',
		quotes: [
			['EuroTrip', "Scotty doesn't know!"],
			['My Big Fat Greek Wedding', 'Put some Windex on it.'],
		],
		things: [
			['Night train ticket', '9B', 'They only wanted to go to Berlin.'],
			['Blue spray bottle', '9A', 'It fixes everything, also wrong turns.'],
			['Bundt cake', '9D', "There's a hole in it, so they put a plant in and pass it on."],
			['Soccer scarf', OUT, 'Wrong colors, wrong pub.'],
		],
		secret: 'paint-goat-gray',
		how: 'side',
	},
	'9D': {
		films: ['Amélie', "Bridget Jones's Diary"],
		setting: 'A café in Paris, across the street from a flat in London.',
		quotes: [
			['Amélie', 'Times are hard for dreamers.'],
			["Bridget Jones's Diary", 'I like you very much. Just as you are.'],
		],
		things: [
			['Photo booth album', '10A', 'Put the torn pictures together, and you know who to look for.'],
			['Red diary', '9B', 'You turn back to the first of January.'],
			['Garden gnome', '9C', 'It travels the world and sends you pictures.'],
			['Blue soup', OUT, 'You cooked it for guests. Everybody goes home.'],
		],
		secret: 'dialup-counter',
		how: 'text',
	},
	'10A': {
		films: ['Tron', 'Akira', 'Blade Runner'],
		setting: 'A neon grid that runs into a rainy city at night.',
		quotes: [
			['Tron', 'End of line.'],
			['Akira', 'TETSUO!'],
			['Blade Runner', 'Like tears in rain.'],
		],
		things: [
			['Red motorcycle', '10B', 'It slides sideways to a stop, exactly where you need it.'],
			['Arcade cabinet', '9B', 'You were pulled into the computer through this one.'],
			['Origami unicorn', '10D', 'Somebody knows your dreams, and shows you another way.'],
			['Red and blue capsule', OUT, 'The powers are too much for you.'],
		],
		secret: 'konami',
		how: 'text',
	},
	'10B': {
		films: ['Terminator 1 and 2'],
		setting: 'A steel mill at night, with a motorcycle at the door.',
		quotes: [
			['Terminator', 'Come with me if you want to live.'],
			['Terminator 2', 'Hasta la vista, baby.'],
		],
		things: [
			['Box of roses', '10C', "There's a shotgun in it. This time he came to protect you."],
			['Photo of a woman in a jeep', '10A', 'A soldier carried it through time, back to the start.'],
			['Puddle of liquid metal', '10D', 'It flows through the bars and comes up somewhere else.'],
			['Metal arm', OUT, 'It has to be destroyed, and you with it.'],
		],
		secret: 'wedontneedroads',
		how: 'side',
	},
	'10C': {
		films: ['The Matrix'],
		setting: 'A white room with one ringing phone.',
		quotes: [
			['The Matrix', 'There is no spoon.'],
			['The Matrix', 'I know kung fu.'],
		],
		things: [
			['Ringing phone', EXIT, 'The only way out of the machine, and out of the labyrinth.'],
			['Black cat', '10B', "You've seen it before. They changed something, and you're back."],
			['Bent spoon', '10D', "It isn't the spoon that bends. You do, sideways."],
			['Blue pill', OUT, 'You wake up in your bed and believe whatever you want.'],
		],
		secret: 'bullettime',
		how: 'text',
	},
	'10D': {
		films: ['Star Wars (episodes 4, 5 and 6)'],
		setting: 'A desert with two suns, and a small moon that is no moon.',
		quotes: [
			['Star Wars', "You're my only hope."],
			['The Empire Strikes Back', 'Do, or do not. There is no try.'],
			['Return of the Jedi', "It's a trap!"],
		],
		things: [
			['Small round droid', '10B', 'He carries the plans, so follow him.'],
			['Landspeeder', '10A', "Back to the farm. There's nothing left there for you."],
			['Old freighter', '10C', "She doesn't look like much, but she takes the shortcut."],
			['Hatch in the metal corridor', OUT, "It's a garbage chute, and the walls are moving."],
		],
		secret: 'youshallnotpass',
		how: 'text',
	},
};
