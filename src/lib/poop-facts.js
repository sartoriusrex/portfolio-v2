// 30 true poop facts, one per calendar page.
/** HTML: the headline is in <b>. */
export const FACTS = [
	'<b>Wombats poop cubes.</b> A wombat leaves dozens of little dice-shaped droppings a night and stacks them on rocks and logs to mark its turf. The shape comes from stiff and stretchy bands in the wall of its gut.',
	'<b>Sloths climb down from their tree about once a week to poop,</b> dig a little hole at the base, and climb back up. It is the most dangerous thing they do all week.',
	'<b>Moths live in sloth fur</b> and lay their eggs in sloth poop. When the caterpillars grow into moths, they fly up the tree and move into a sloth.',
	'<b>A lot of white sand is fish poop.</b> Parrotfish bite off chunks of coral, grind them up, and poop out fine white sand. A single big parrotfish can make hundreds of pounds of it a year.',
	'<b>There is an official poop chart.</b> The Bristol Stool Scale, published in 1997 by doctors in Bristol, England, sorts poop into seven types, from hard lumps (type 1) to all liquid (type 7). Doctors really use it.',
	'<b>Poop is mostly water,</b> about three quarters of it. The rest is bacteria, fiber your body could not digest, old gut cells, fat and salts.',
	'<b>Up to half of the solid part of your poop is bacteria,</b> alive and dead, from the trillions of microbes living in your gut.',
	'<b>Poop is brown because of old red blood cells.</b> Your body breaks them down into a yellow pigment, bilirubin, and gut bacteria turn that into a brown one called stercobilin.',
	'<b>Corn comes out looking like corn</b> because its tough outer skin is made of cellulose, which humans cannot digest. The inside of the kernel does get digested.',
	'<b>Rabbits eat some of their own poop.</b> They make two kinds: the hard round pellets you see, and soft ones called cecotropes, which they eat straight from the source to get a second pass at the nutrients.',
	'<b>Baby koalas eat their mom\'s poop.</b> A special soft poop called pap gives the joey the gut microbes it needs to digest tough eucalyptus leaves.',
	'<b>Hippos spin their tails while they poop</b> to spray it all around. It marks their territory, and nobody wants to argue with that.',
	'<b>Penguins can shoot poop more than a foot away</b> so they don\'t mess up their nests. Two scientists calculated the pressure involved and won an Ig Nobel Prize for it in 2005.',
	'<b>Some dung beetles steer by the Milky Way.</b> In a 2013 study, beetles rolling their dung balls at night kept a straight line using the glow of our galaxy, even inside a planetarium.',
	'<b>One kind of dung beetle can pull 1,141 times its own body weight.</b> That is like a person pulling six double-decker buses.',
	'<b>Blue whale poop is bright orange-red</b> from all the krill they eat, and it floats. It fertilizes the plankton at the surface, which feeds the whole ocean.',
	'<b>Apollo astronauts left 96 bags of human waste on the Moon.</b> They are still up there.',
	'<b>Fossilized poop is called a coprolite.</b> Scientists cut them open to find out what dinosaurs and other ancient animals ate.',
	'<b>One of the world\'s priciest coffees is pooped out.</b> Kopi luwak is made from coffee cherries eaten by Asian palm civets; the beans come out the other end and are cleaned and roasted.',
	'<b>Caterpillar poop has its own name: frass.</b> Gardeners even buy insect frass as fertilizer.',
	'<b>The United States once claimed islands just for their bird poop.</b> Seabird and bat droppings, called guano, made such good fertilizer that Congress passed the Guano Islands Act in 1856.',
	'<b>A baby\'s first poop is called meconium.</b> It is dark green, sticky like tar, and made of stuff the baby swallowed while still inside its mom.',
	'<b>You can see penguin poop from space.</b> In 2012, scientists found emperor penguin colonies in Antarctica by spotting the brown guano stains on satellite pictures.',
	'<b>Cats and elephants take about the same time to poop:</b> roughly 12 seconds. A 2017 study found that most mammals, big or small, finish in about that long. (It won an Ig Nobel Prize, of course.)',
	'<b>Elephant poop is so full of plant fiber that people make paper out of it.</b> It is washed, boiled and pressed, and it does not smell.',
	'<b>Hyena poop is often white.</b> Hyenas crunch up and eat bones, and all that calcium comes out the other end.',
	'<b>The white part of bird poop is actually pee.</b> Birds get rid of waste as a white paste of uric acid instead of liquid, and it comes out together with the dark poop.',
	'<b>Sea cucumbers breathe through their butts.</b> And a skinny fish called the pearlfish lives inside the sea cucumber\'s butt, popping out at night to feed.',
	'<b>Ancient Egyptians worshiped a dung beetle.</b> The scarab, which rolls dung into balls, was a symbol of the sun god Khepri pushing the sun across the sky.',
	'<b>Doctors can treat some gut infections with a poop transplant.</b> Healthy poop from a donor, full of good bacteria, helps a sick gut get its microbes back in balance.',
];

const DAY = 86400000;

/** Which fact belongs to a date: the day of the year, around and around. @param {Date} d */
export const factFor = (d) => {
	const start = new Date(d.getFullYear(), 0, 0).getTime();
	return Math.floor((d.getTime() - start) / DAY) % FACTS.length;
};
