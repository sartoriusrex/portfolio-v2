// /.perfect-website.txt: a parody of motherfuckingwebsite.com, in our own words
// and with goats where the swearing was. Hidden: only `ls -a /` shows it.

import { C, line, seg } from './text.js';

const h = (t) => line(t, C.head, { b: true });
const li = (t) => [seg('  * ', C.dim), seg(t)];

export const PERFECT_WEBSITE = [
	h('This is a mothergoating website.'),
	line("And it's goat-damn perfect.", C.dim),
	line(),
	h('Seriously, what the baa else do you want?'),
	"You came here through a page with a spinning die, a wizard who throws fireballs and a hamster I'd rather not talk about. I built all of that. It took months. And then I made a black rectangle with letters in it, and look at you: you're reading.",
	line(),
	"Here's what this kid of a page can do:",
	li('It loads before you can blink. There is nothing to load.'),
	li('It fits on every screen you own, including the fridge.'),
	li('It looks the same in every browser, because it looks like nothing.'),
	li('Everybody can read it. People, screen readers, goats.'),
	li('It has a point, and it gets to it. Eventually.'),
	line(),
	h('Well, guess what, mothergoater:'),
	"You could have had this in 1993. You don't need a framework to say hello. You don't need a cookie banner if you don't want my cookies. You don't need a pop-up asking me to subscribe before I've read a single baa-loody word.",
	line(),
	h('"But it has no colors!"'),
	line('It has colors.', C.pink),
	"It has a dark mode, too. It doesn't have a light one. Nobody has complained yet.",
	line(),
	h('"But where are the animations?"'),
	'The cursor blinks. Pace yourself.',
	line(),
	h('Yes, I know what I did'),
	"The rest of my website breaks every rule on this page, on purpose, in neon. That's the joke. Simple things are beautiful. So is a velociraptor with pink feathers. Make both.",
	line(),
	h('Epilogue'),
	'This is a parody of a satire, so take it exactly as seriously as you like. The original says it better, says it first, and says it with a lot more swearing:',
	line(),
	[seg('  '), seg('https://www.motherfuckingwebsite.com/', C.link, { href: 'https://www.motherfuckingwebsite.com/' })],
];
