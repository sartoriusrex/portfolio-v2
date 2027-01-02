// Plans of every town, city, village, mine, ruin and cave in the adventure, on a
// grid of 44 × 26 squares. maps.js turns a plan into squares and pictures; the
// small houses, trees and tunnels in between are filled in there, always the
// same way for the same place.
//
// Towns: ground, water (a side of the map: N, E, S, W), river, roads (lines of
// squares), fill (how many ordinary houses), trees (0 to 1), wall.
// Mines and caves: rock, floor, links (which rooms connect), pools.
// dark: spots that stay black on the map until a flag of the game says that somebody
// has been in there with light (story/dark.js).
// spots: [x, y, width, height, picture, name, note]. They are numbered on the map.

const cross = [[[0, 13], [43, 13]], [[22, 0], [22, 25]]];

/** @type {Record<string, any>} */
export const LOCAL = {
	hemingway: {
		ground: 'grass', trees: 0.55, fill: 5, roads: [[[0, 14], [14, 14], [20, 12], [43, 12]], [[20, 12], [20, 25]]],
		spots: [
			[17, 6, 6, 4, 'hall', 'The Sun Also Pours', 'The only bar. Short sentences. Strong drinks.'],
			[28, 6, 4, 3, 'house', 'Old Man Santiago’s bait shop', 'Eighty-four days without a sale.'],
			[8, 8, 4, 3, 'house', 'The Bell Inn', 'For whom does it toll? For checkout.'],
			[25, 16, 4, 3, 'mill', 'Lumber mill', 'Six-fingered cats, free to a good home.'],
			[33, 17, 1, 1, 'well', 'Town well', 'Something down there says hello, Clarice.'],
			[10, 18, 3, 2, 'tent', 'Hunters’ camp', 'They saw red dots in the trees last night.'],
		],
	},
	'double-deuce': {
		ground: 'grass', trees: 0.7, fill: 0, roads: [[[0, 15], [43, 15]]],
		spots: [
			[17, 7, 9, 5, 'hall', 'The Double Deuce', 'Chicken wire around the stage. Pain don’t hurt.'],
			[29, 8, 4, 3, 'house', 'Rooms by the hour glass', 'The sheets have stories.'],
			[9, 9, 5, 3, 'house', 'Stables', 'Your horse will be guarded by a man called Dalton.'],
			[12, 18, 3, 2, 'tent', 'Fortune teller', 'She sees a tall dark stranger. It’s you, in a mirror.'],
			[30, 19, 2, 2, 'stones', 'The fighting ring', 'Take it outside.'],
		],
	},
	bartertown: {
		ground: 'dirt', trees: 0.2, fill: 12, wall: true, roads: cross,
		spots: [
			[18, 4, 8, 6, 'dome', 'The Thunderdome', 'Best prices on the peninsula, if you win.'],
			[6, 5, 5, 3, 'hall', 'Aunty’s trading house', 'Buys anything. Sells it back for double.'],
			[31, 5, 5, 3, 'house', 'Smith: Heavy Metal', 'Armor and weapons, played very loud.'],
			[7, 17, 5, 3, 'hall', 'The Wayne’s World Inn', 'Party on. Checkout is at ten.'],
			[31, 17, 7, 4, 'station', 'Railroad station', 'The steam engine. It works most of the time.'],
			[16, 17, 3, 2, 'tent', 'Gremlin pet stand', 'Don’t feed the merchandise after midnight.'],
			[25, 17, 3, 2, 'tent', 'Potions by Stay Puft', 'Extra gooey.'],
		],
	},
	endor: {
		ground: 'grass', trees: 0.8, fill: 3, roads: [[[0, 16], [12, 16], [24, 13], [43, 13]]],
		spots: [
			[18, 5, 5, 4, 'treehouse', 'The high village', 'Elves. They look down on everyone, mostly because of the height.'],
			[29, 6, 4, 4, 'treehouse', 'Furry folk’s council', 'They think your companion is a god.'],
			[7, 9, 5, 3, 'hall', 'The Lumberjack Inn', 'They’re okay. They sleep all night and they work all day.'],
			[25, 17, 5, 3, 'mill', 'Sawmill', 'Bring your own thumbs.'],
			[35, 17, 2, 2, 'stones', 'Goblin market', 'Three toes for a potion. Whose toes isn’t discussed.'],
		],
	},
	zissou: {
		ground: 'snow', water: 'N', trees: 0.25, fill: 9, roads: [[[0, 17], [43, 17]], [[20, 8], [20, 25]]],
		spots: [
			[17, 2, 7, 3, 'ship', 'The Belafonte', 'Sails wherever the shark was seen last.'],
			[9, 11, 5, 3, 'hall', 'The Red Beanie Inn', 'A man on the roof sings about a starman, in Portuguese.'],
			[26, 11, 4, 3, 'house', 'Ice fishing supplies', 'Rods, holes, cold.'],
			[35, 9, 3, 4, 'light', 'Lighthouse', 'The keeper has seen the dragon from up there. Twice.'],
			[30, 19, 4, 3, 'house', 'Outpost 31', 'The dog isn’t a dog. Leave it.'],
		],
	},
	goondock: {
		ground: 'cold', water: 'N', trees: 0.35, fill: 10, roads: [[[0, 16], [43, 16]], [[15, 9], [15, 25]]],
		spots: [
			[31, 8, 6, 4, 'hall', 'Fettuccini’s Restaurant', 'Closed for the season. So why the smell of garlic?'],
			[11, 11, 3, 3, 'house', 'The attic on the hill', 'Somebody’s grandfather kept a doubloon here.'],
			[20, 11, 4, 3, 'house', 'The Never Say Inn', 'They never do.'],
			[5, 18, 5, 3, 'hall', 'Country club office', 'They want to buy the whole town and mow it.'],
			[25, 19, 4, 3, 'house', 'Data’s Gadgets', 'Slick shoes, pinchers of peril, no refunds.'],
			[37, 3, 3, 3, 'cave', 'Sea cave', 'The other way in.'],
		],
	},
	boathouse: {
		ground: 'grass', river: true, trees: 0.6, fill: 0, roads: [[[0, 20], [43, 20]], [[24, 13], [24, 20]]],
		spots: [
			[20, 9, 8, 4, 'hall', 'The boathouse', 'Show the duck.'],
			[17, 5, 3, 2, 'ship', 'Boats', 'Up to the mountains, down to the coast, or into the forest.'],
			[31, 12, 3, 3, 'stones', 'The brawling pit', 'The big one, the fast one, and the quiet one.'],
			[11, 14, 3, 3, 'house', 'Tattoo parlor', 'One design.'],
		],
	},
	bayside: {
		ground: 'grass', water: 'E', river: true, trees: 0.12, fill: 34, paved: true, roads: [[[0, 13], [36, 13]], [[14, 0], [14, 25]], [[28, 8], [28, 22], [14, 22]]],
		spots: [
			[17, 9, 5, 3, 'hall', 'The Max', 'Food, gossip, and somebody frozen in the middle of a sentence.'],
			[7, 15, 6, 4, 'hall', 'Library', 'Nine floors of books, and it’s very quiet. Beware the librarian.'],
			[30, 14, 5, 4, 'hall', 'Harbor market', 'Fish, nets, and strong feelings about the pier.'],
			[37, 10, 6, 1, 'pier', 'The long pier', 'Tentacles, and opinions. Bring a weapon.'],
			[17, 16, 6, 4, 'station', 'Railroad station', 'The end of the line. Sometimes literally.'],
			[7, 9, 4, 3, 'house', 'Belding’s Armory', 'Hey hey hey, what is going on in this shop?'],
			[37, 18, 5, 2, 'ship', 'The Orca', 'They’re going to need a bigger one.'],
		],
	},
	shermer: {
		ground: 'farm', trees: 0.18, fill: 7, roads: cross,
		spots: [
			[17, 6, 4, 3, 'house', 'Mikey’s house', 'Dice on the table, and four chairs.'],
			[29, 6, 4, 4, 'house', 'The girlfriend’s house', 'A light in the attic. Her father is home.'],
			[6, 5, 7, 4, 'hall', 'The school', 'Five people in detention, forgetting about each other.'],
			[26, 16, 5, 3, 'hall', 'The Abe Froman', 'Inn and sausages.'],
			[8, 17, 4, 3, 'mill', 'Windmill', 'A red horse cart with very low mileage is parked behind it.'],
		],
	},
	nakatomi: {
		ground: 'grass', water: 'E', trees: 0.06, fill: 34, paved: true, wall: true, roads: [[[0, 13], [37, 13]], [[12, 0], [12, 25]], [[25, 0], [25, 25]], [[12, 6], [25, 6]]],
		spots: [
			[17, 7, 4, 6, 'tower', 'Nakatomi Tower', 'Forty floors, one barefoot guard, no smoking.'],
			[27, 4, 4, 3, 'burning', 'Pet shop', 'Barking.'],
			[14, 2, 4, 3, 'burning', 'General store', 'A man yelling prices.'],
			[20, 2, 4, 3, 'burning', 'The Lazy Duck Inn', 'The innkeeper could sleep through anything. He has.'],
			[27, 15, 6, 4, 'hall', 'The Champagne Supernova', 'A tavern. The band knows one song.'],
			[4, 15, 6, 4, 'hall', 'Fish market', 'Somebody saw a cat here. Somebody was scratched.'],
			[15, 17, 6, 4, 'dome', 'City hall', 'The mayor says that everything is under control.'],
			[4, 5, 5, 3, 'house', 'Smith: Mace the Nation', 'Weapons, armor, politics.'],
			[37, 9, 6, 1, 'pier', 'Harbor', 'Boats north and south.'],
			[23, 21, 1, 1, 'well', 'Sewer grate', 'Down to the rats.'],
		],
	},
	kapa: {
		ground: 'grass', water: 'E', beach: 6, trees: 0.3, palms: true, fill: 8, roads: [[[12, 0], [14, 12], [12, 25]], [[0, 12], [14, 12]]],
		spots: [
			[17, 8, 5, 3, 'hut', 'The Kokomo', 'Inn. You get there fast and then you take it slow.'],
			[24, 13, 4, 2, 'hut', 'Board rental', 'Surfers who used to be president, or say so.'],
			[4, 7, 5, 3, 'hut', 'Shave ice and sharp knives', 'General store.'],
			[37, 5, 4, 3, 'wreck', 'The burned ship', 'Its sails are ash.'],
			[31, 19, 1, 1, 'ball', 'A volleyball', 'With a face.'],
			[6, 16, 4, 3, 'hut', 'Harbor master', 'Boats north. Never south.'],
		],
	},
	bodhi: {
		ground: 'grass', water: 'S', beach: 5, trees: 0.25, palms: true, fill: 6, roads: [[[0, 8], [43, 8]], [[24, 8], [24, 17]]],
		spots: [
			[30, 1, 10, 5, 'villa', 'Prince Mastro’s villa', 'Gold taps, gold doors, gold dog.'],
			[20, 14, 3, 2, 'stage', 'The wedding stage', 'He wants only YOU.'],
			[27, 14, 6, 2, 'tent', 'The banquet', 'Don’t order the pork.'],
			[8, 10, 4, 3, 'hut', 'Bodhi’s place', 'Rubber masks drying on the line.'],
			[13, 3, 5, 3, 'hut', 'The Fifty-Year Storm', 'Inn.'],
		],
	},
	'stars-hollow': {
		ground: 'plains', trees: 0.25, fill: 11, roads: cross,
		spots: [
			[23, 9, 3, 2, 'stage', 'The gazebo', 'There’s a festival every week. Attendance is down.'],
			[15, 8, 5, 3, 'hall', 'Luke’s Coffee', 'No cell stones at the counter.'],
			[27, 4, 4, 3, 'house', 'The Dragonfly Inn', 'Garlic on every door.'],
			[8, 4, 3, 4, 'church', 'Church', 'The bell rings when she comes.'],
			[37, 19, 4, 3, 'house', 'Miri’s cottage', 'A jar with a beetle, and many paintings of one goat.'],
			[9, 17, 4, 3, 'house', 'Doose’s Market', 'Potions, groceries, opinions.'],
		],
	},
	'santa-casper': {
		ground: 'desert', trees: 0.12, cacti: true, fill: 9, roads: [[[0, 14], [43, 14]], [[16, 14], [16, 25]]],
		spots: [
			[21, 5, 3, 4, 'tank', 'The water tower', 'On fire. A water tower.'],
			[8, 15, 7, 2, 'pier', 'The boardwalk', 'No sea. They built it anyway. Listen: a saxophone.'],
			[27, 9, 5, 3, 'hall', 'The Frog Brothers’ Comics', 'Weapons. They still believe.'],
			[8, 8, 5, 3, 'house', 'Hotel Desert California', 'You can check out any time you like.'],
			[34, 17, 4, 3, 'house', 'Perfection Valley Store', 'Seismograph free with every purchase.'],
		],
	},
	citadel: {
		ground: 'paved', water: 'sky', trees: 0.05, fill: 20, paved: true, roads: [[[5, 13], [38, 13]], [[22, 4], [22, 22]]],
		spots: [
			[16, 5, 5, 6, 'tower', 'Hall of Engineers', 'The railroad was their idea. The tunnel, too.'],
			[25, 7, 6, 4, 'dome', 'Skynet Steamworks', 'What could go wrong?'],
			[8, 8, 5, 3, 'hall', 'Mithril & Lace', 'The best armor there is.'],
			[31, 8, 4, 3, 'house', 'Say Hello to My Little Friends', 'Gunsmith. Read the sign about the fingers.'],
			[10, 15, 5, 3, 'hall', 'There Can Be Only One', 'Very fine weapons. One of each.'],
			[25, 16, 5, 3, 'hall', 'Cloud Nine', 'Inn. Ask for a bed far from the edge.'],
			[37, 18, 6, 3, 'airship', 'Cid’s airship', 'Leaving when he has finished his tea.'],
		],
	},
	crom: {
		ground: 'mountain', trees: 0, fill: 0, roads: [[[2, 25], [10, 21], [24, 21], [34, 17], [28, 13], [14, 13], [10, 9], [20, 5], [22, 4]]],
		spots: [
			[8, 18, 4, 3, 'gate', 'Crom’s Gate', 'Are you the Keymaster?'],
			[27, 18, 3, 2, 'tent', 'Last camp', 'Last talk, last shop, last chance to go home.'],
			[33, 13, 3, 3, 'swords', 'The riddle of steel', 'Climbers leave their swords here. Some leave more.'],
			[11, 11, 3, 2, 'cave', 'The railroad tunnel', 'It smells like coal, and there are scratches around it. Long ones.'],
			[19, 1, 7, 4, 'dragon', 'The peak', 'She has read about you.'],
		],
	},
	swamp: {
		ground: 'marsh', trees: 0.35, dead: true, fill: 0, pools: 11, roads: [[[0, 7], [10, 9], [18, 14], [30, 12], [43, 17]]],
		spots: [
			[21, 16, 4, 3, 'shell', 'Morla’s hill', 'It’s a turtle. It doesn’t care, and it doesn’t even care that it doesn’t care.'],
			[32, 6, 3, 2, 'shroom', 'The special mushrooms', 'The Goat is saving these.'],
			[8, 4, 2, 2, 'stones', 'Artax’s stone', 'Somebody still brings flowers.'],
			[35, 19, 4, 3, 'hut', 'The bog hut', 'A small green man. Backwards, he talks.'],
		],
	},
	nublada: {
		ground: 'jungle', water: 'all', trees: 0.6, palms: true, fill: 0, roads: [[[8, 16], [16, 18], [27, 16], [33, 10], [24, 7], [14, 9], [16, 18]]],
		spots: [
			[5, 14, 3, 3, 'pier', 'Dock', 'The last boat left with somebody’s shaving cream.'],
			[17, 3, 5, 3, 'gate', 'The big gate', 'What have they got in there?'],
			[21, 11, 6, 4, 'hall', 'Visitor center', 'Dessert is still on the table.'],
			[31, 5, 4, 3, 'house', 'Power shed', 'Hold on to your butts.'],
			[34, 14, 4, 3, 'fence', 'Raptor pen', 'Clever girls. One of them is stuck.'],
			[11, 20, 3, 2, 'paw', 'Big footprints', 'The water in them is trembling.'],
		],
	},
	// ------------------------------------------------------------ underground
	'black-mines': {
		rock: 'black', links: [[0, 1], [1, 2], [1, 3], [3, 4], [2, 4], [4, 5], [3, 6], [0, 7]], rails: true, dark: { 8: 'gloomLit' },
		spots: [
			[2, 11, 6, 4, 'gate', 'The west gate', 'Speak, friend, and wipe your feet.'],
			[12, 10, 6, 5, 'cart', 'Main shaft', 'It carries sound very well.'],
			[14, 2, 7, 4, 'beds', 'Dwarf barracks', 'Short beds, in long rows.'],
			[14, 20, 7, 4, 'vent', 'Air vents', 'You could crawl, with a flamethrower. Somebody did. Once.'],
			[26, 8, 6, 5, 'eggs', 'The hatchery', 'They open when you look.'],
			[35, 9, 7, 7, 'nest', 'The nest', 'Game over, man.'],
			[27, 20, 5, 4, 'chest', 'Paymaster’s office', 'Locked from the inside.'],
			[3, 20, 6, 4, 'armor', 'The tunnel without lamps', 'Nobody has worked the night shift in years.'],
		],
	},
	'golden-mines': {
		rock: 'gold', links: [[0, 1], [1, 2], [1, 3], [3, 4], [3, 5], [2, 5], [1, 6]], rails: true, lava: true, dark: { 7: 'bunker' },
		spots: [
			[2, 11, 6, 4, 'gate', 'The golden gate', 'It’s gilded. They’re touchy about it.'],
			[12, 10, 7, 5, 'throne', 'The counting hall', 'Everything here has been weighed. So have you.'],
			[14, 2, 6, 4, 'cart', 'Cart run', 'Temple-grade, doomed, no seatbelts.'],
			[25, 10, 7, 5, 'lava', 'The smelter', 'Molten gold. A good place to end a machine.'],
			[36, 4, 6, 4, 'chest', 'The deep vault', '“Just gold,” says the guard. Nobody had asked him.'],
			[34, 18, 6, 4, 'beds', 'The Heigh-Ho Inn', 'It is off to work they go.'],
			[14, 20, 7, 4, 'bunker', 'A hole with a sign in front of it', 'The sign says NO.'],
		],
	},
	sewers: {
		rock: 'brick', links: [[0, 1], [1, 2], [1, 3], [3, 4], [2, 4]], canal: true,
		spots: [
			[2, 3, 5, 4, 'ladder', 'Under the grate', 'It smells like a cat’s revenge.'],
			[14, 9, 6, 4, 'pizza', 'An empty lair', 'Pizza boxes. Four sizes of headband.'],
			[28, 3, 6, 4, 'bones', 'Rat nursery', 'Awww. No.'],
			[13, 19, 6, 4, 'chest', 'Smugglers’ cache', 'Property of nobody, officially.'],
			[33, 15, 8, 7, 'throne', 'Court of the Rat King', 'Under new management. The management has a tiara.'],
		],
	},
	willy: {
		rock: 'cave', links: [[0, 1], [1, 2], [2, 3], [3, 4], [6, 2], [2, 5]], pools: 3,
		spots: [
			[2, 3, 5, 4, 'ladder', 'Restaurant cellar', 'A small man in chains. “Inconceivable!”'],
			[12, 3, 6, 4, 'bones', 'Hall of traps', 'Willy had two eyes, and used both.'],
			[14, 12, 6, 5, 'well', 'The wishing well', 'Those were somebody else’s wishes.'],
			[26, 10, 6, 5, 'piano', 'The bone piano', 'Mind the ceiling.'],
			[34, 16, 9, 7, 'ship', 'The Inferno', 'Boatloads of treasure. Leave him his share.'],
			[13, 21, 5, 3, 'stage', 'Shuffle rock', 'You know what they want to see.'],
			[2, 14, 5, 4, 'cave', 'Sea cave', 'Bats.'],
		],
	},
	labyrinth: {
		rock: 'maze', links: [],
		spots: [
			[1, 11, 3, 3, 'gate', 'The way in', 'It was here a minute ago.'],
			[19, 11, 5, 5, 'throne', 'The goblin throne', 'Dance, magic, dance.'],
			[37, 3, 4, 3, 'chest', 'Room of stairs', 'Up is a matter of opinion.'],
			[9, 19, 3, 3, 'bones', 'The oubliette', 'A place you put people to forget about them.'],
			[33, 19, 5, 3, 'pool', 'Bog of Eternal Stench', 'It never washes off. The dragon will notice.'],
		],
	},
	crescent: {
		rock: 'sand', links: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [4, 5]],
		spots: [
			[2, 11, 5, 4, 'gate', 'The canyon door', 'Only the penitent man will pass. Duck.'],
			[12, 11, 6, 4, 'stones', 'The spelling floor', 'Jehovah starts with an I.'],
			[21, 3, 6, 4, 'bones', 'Snakes', 'Why did it have to be snakes?'],
			[21, 19, 6, 4, 'eggs', 'Sarcophagus room', 'The mummy is out. Back at five.'],
			[30, 10, 5, 5, 'pit', 'The leap', 'There’s a bridge. Probably.'],
			[38, 11, 5, 4, 'cups', 'The room of cups', 'Gold, jewels, and one that a carpenter would own.'],
		],
	},
};
