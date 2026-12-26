// The riddles, questions, jokes and green glass door of the DOS terminal (roll
// page 7), shared with the Linux terminal's version (src/scripts/terminal/).

export interface Riddle {
	id: string;
	q: string;
	answer: string;
	accept: RegExp;
}
export interface Question {
	id: string;
	q: string;
	react: (a: string, raw: string) => string;
}
export interface Joke {
	id: string;
	setup: string;
	punch: string;
}

export const RIDDLES: Riddle[] = [
	{ id: 'keys', q: "What has keys but can't open a single lock?", answer: 'A piano.', accept: /\b(piano|keyboard)s?\b/ },
	{ id: 'egg', q: 'What has to be broken before you can use it?', answer: 'An egg.', accept: /\beggs?\b/ },
	{ id: 'towel', q: 'What gets wetter the more it dries?', answer: 'A towel.', accept: /\btowels?\b/ },
	{ id: 'clock', q: "What has hands and a face but can't clap?", answer: 'A clock.', accept: /\b(clock|watch|wristwatch|watche)s?\b/ },
	{ id: 'candle', q: "I'm tall when I'm young and short when I'm old. What am I?", answer: 'A candle.', accept: /\b(candle|pencil)s?\b/ },
];

/** "the answer" → "The answer", shortened if it's an essay. */
function quote(raw: string): string {
	const r = raw.replace(/[.!?…\s]+$/u, '') || raw;
	const t = r.length > 40 ? `${r.slice(0, 38).trimEnd()}…` : r;
	return t.charAt(0).toUpperCase() + t.slice(1);
}
export const pickOne = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

export const QUESTIONS: Question[] = [
	{
		id: 'breakfast',
		q: 'What did you have for breakfast today?',
		react: (a, raw) =>
			/\b(nothing|none|no breakfast|skipped|nada)\b/.test(a)
				? 'Running on pure willpower. Respect.'
				: `${quote(raw)}. Breakfast of champions.`,
	},
	{
		id: 'pets',
		q: 'Cats or dogs?',
		react: (a) =>
			/\bcats?\b/.test(a) && /\bdogs?\b/.test(a)
				? 'Both! A true diplomat.'
				: /\b(cats?|kitt(y|ies|en)s?)\b/.test(a)
					? "Cat person. The cats here would salute you, but cats don't salute."
					: /\b(dogs?|pupp(y|ies)|doggos?)\b/.test(a)
						? 'Dog person. Somewhere, a very good dog just wagged.'
						: 'Neither? A free thinker. I like it.',
	},
	{
		id: 'cheese',
		q: "What's the best cheese?",
		react: (a, raw) =>
			/gruy[eè]re/.test(a)
				? 'Gruyère. A person of taste. The terminal agrees.'
				: `${quote(raw)}. Noted in the Official Cheese Registry.`,
	},
	{
		id: 'power',
		q: 'If you could have one superpower, what would it be?',
		react: (a, raw) =>
			/\bfl(y|ying|ight)\b/.test(a)
				? 'Flying! Watch out for geese.'
				: /invisib/.test(a)
					? "Invisibility. I can't see you, but I believe in you."
					: `${quote(raw)}. Great pick. Please use it for good.`,
	},
	{
		id: 'game',
		q: 'What was your favorite video game as a kid?',
		react: (_a, raw) => `${quote(raw)}! Hours well spent. No regrets.`,
	},
	{
		id: 'teleport',
		q: 'If you could teleport anywhere right now, where would you go?',
		react: (a, raw) =>
			/\b(switzerland|swiss|bern|zurich|geneva)\b/.test(a)
				? 'Switzerland! Bring back cheese, please.'
				: `${quote(raw)}. Pack a sweater, just in case.`,
	},
	{
		id: 'song',
		q: 'What song is stuck in your head right now?',
		react: (a, raw) =>
			/\b(nothing|none|no song|silence)\b/.test(a)
				? 'Peace and quiet. Lucky you. ♪'
				: `"${quote(raw)}"? Now it's stuck in mine too. ♪`,
	},
	{
		id: 'pizza',
		q: 'Pineapple on pizza: yes or no?',
		react: (a) =>
			/^(y|yes|yeah|yep|yup|sure|of course|absolutely|definitely)\b/.test(a)
				? 'Sweet and salty. Fearless.'
				: /^(n|no|nope|nah|never|absolutely not)\b/.test(a)
					? 'A classic. The pineapples will recover.'
					: 'A careful answer. Very Swiss.',
	},
	{
		id: 'dino',
		q: "What's your favorite dinosaur?",
		react: (a, raw) =>
			/raptor/.test(a)
				? 'Clever choice. Now check behind you.'
				: /\b(t rex|trex|tyrannosaurus)\b/.test(a)
					? 'Big, loud, tiny arms. Relatable.'
					: `${quote(raw)}. Excellent taste in extinct animals.`,
	},
	{
		id: 'smell',
		q: 'What smell makes you happy?',
		react: (_a, raw) => `${quote(raw)}. Lovely. All I can smell is warm dust from my fan.`,
	},
];

export const JOKES: Joke[] = [
	{ id: 'scarecrow', setup: 'Why did the scarecrow win an award?', punch: 'Because he was outstanding in his field.' },
	{ id: 'impasta', setup: 'What do you call a fake noodle?', punch: 'An impasta.' },
	{ id: 'skeleton', setup: "Why don't skeletons fight each other?", punch: "They don't have the guts." },
	{ id: 'nacho', setup: "What do you call cheese that isn't yours?", punch: 'Nacho cheese.' },
	{ id: 'virus', setup: 'Why did the computer go to the doctor?', punch: 'It had a virus.' },
	{ id: 'dinosnore', setup: 'What do you call a sleeping dinosaur?', punch: 'A dino-snore.' },
	{ id: 'mathbook', setup: 'Why did the math book look so sad?', punch: 'It had too many problems.' },
	{ id: 'gummy', setup: 'What do you call a bear with no teeth?', punch: 'A gummy bear.' },
	{ id: 'ocean', setup: 'What did the ocean say to the beach?', punch: 'Nothing. It just waved.' },
	{ id: 'ghost', setup: 'Why are ghosts bad at lying?', punch: 'You can see right through them.' },
];

// ------------------------------------------------------------ the old game

// "Pass through the green glass door": as it always was, except that the words
// of the riddle itself no longer win.
const REPLY_STATEMENT = 'Please ask a question.';
const REPLY_QUESTION = "What you really want to ask is 'Are you an AI?'";
const REPLY_OFFER = "No, but do you want to play 'Through the green glass door'?";
const REPLY_RIDDLE = 'What goes through the green glass door? Boots do, but shoes do not';
export const REPLY_WIN = 'Nice. You win.';
const REPLY_FAIL = 'No, try again.';
const REPLY_DOOR = "Nice try. That's the door itself.";
const REPLY_BOOTS = 'Nice try. The boots are already through.';

const QUESTION_WORDS = new Set(
	(
		'who whom whose what which when where why how is are am was were do does did ' +
		"can could would will should shall may might must have has had isn't aren't wasn't " +
		"weren't don't doesn't didn't can't couldn't wouldn't won't shouldn't haven't hasn't"
	).split(' '),
);

type Stage = 'start' | 'offered' | 'riddle';
function isQuestion(text: string): boolean {
	if (text.endsWith('?')) return true;
	const first = text.toLowerCase().split(/\s+/)[0].replace(/[^a-z']/g, '');
	return QUESTION_WORDS.has(first);
}

function isAiQuestion(text: string): boolean {
	const t = text.toLowerCase().replace(/\s+/g, ' ').replace(/[?\s]+$/, '').trim();
	return t === 'are you an ai';
}

// Ways of saying yes. An answer counts if it starts with one of these
// ("sure, why not", "yes please let's play") and doesn't back out after.
const YES = [
	'yes', 'y', 'ye', 'yep', 'yeah', 'yea', 'yah', 'ya', 'yup', 'yas', 'yass', 'yesss',
	'sure', 'sure thing', 'surely', 'ok', 'okay', 'k', 'kk', 'okie', 'okey dokey', 'okie dokie',
	'alright', 'all right', 'aight', 'fine', 'of course', 'ofc', 'absolutely', 'definitely',
	'certainly', 'totally', 'indeed', 'affirmative', 'aye', 'roger', 'yes please', 'please',
	'why not', 'lets go', 'lets play', 'lets do it', 'i do', 'i would', 'id love to', 'i guess',
	'i suppose', 'sounds good', 'sounds fun', 'go ahead', 'go for it', 'bring it on', 'bring it',
	'you bet', 'heck yes', 'hell yes', 'hell yeah', 'heck yeah', 'oh yeah', 'oh yes', 'duh',
	'obviously', 'naturally', 'gladly', 'with pleasure', 'deal', 'game on', 'im in', 'count me in',
	'okay sure', 'yes sir', 'yes maam', 'si', 'oui', 'ja', '👍',
];
const YES_RE = new RegExp(
	`^(?:${YES.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?:\\s|$)`,
);
function isYes(text: string): boolean {
	const t = text
		.toLowerCase()
		.replace(/[’'`]/g, '')
		.replace(/[^\p{L}\p{N}\s👍]+/gu, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	if (!YES_RE.test(t)) return false;
	// "ok no", "sure, not really": a later no wins. ("why not" is a yes.)
	return !/\b(no|nope|nah|not|dont|never)\b/.test(t.replace(/\bwhy not\b/g, ''));
}

// Words the riddle gives away, also in the plural or run together ("greenglassdoor").
const DOOR_WORD = /^(?:(?:green|glass|door)(?:e?s)?)+$/;
const BOOT_WORD = /^boots?$/;

/** The reply to an answer: any word with two identical letters in a row wins (apple, cheese...). */
function answerRiddle(text: string): string {
	const doubles = text
		.toLowerCase()
		.split(/[^a-z]+/)
		.filter((word) => /([a-z])\1/.test(word));
	if (doubles.some((word) => !DOOR_WORD.test(word) && !BOOT_WORD.test(word))) return REPLY_WIN;
	if (doubles.some((word) => DOOR_WORD.test(word))) return REPLY_DOOR;
	return doubles.length ? REPLY_BOOTS : REPLY_FAIL;
}

/** One visit to the door. */
export class Door {
	stage: Stage = 'start';

	reply(text: string): string {
		if (this.stage === 'riddle') {
			const answer = answerRiddle(text);
			if (answer === REPLY_WIN) this.stage = 'start';
			return answer;
		}
		if (this.stage === 'offered' && isYes(text)) {
			this.stage = 'riddle';
			return REPLY_RIDDLE;
		}
		// Anything off the path starts over.
		this.stage = 'start';
		if (isAiQuestion(text)) {
			this.stage = 'offered';
			return REPLY_OFFER;
		}
		return isQuestion(text) ? REPLY_QUESTION : REPLY_STATEMENT;
	}
}

export const CHEERS = ['Correct!', 'Yes! Big brain.', 'Correct. The wizard is impressed.', 'Nailed it.', 'Correct! Have a cookie.'];
export const RIMSHOTS = ['Ba-dum tss.', "Thank you, I'll be here all week.", '(Polite laughter.)', '', ''];

/** Does this answer solve the riddle? */
export const solves = (riddle: Riddle, text: string) =>
	riddle.accept.test(
		text
			.toLowerCase()
			.replace(/[’']/g, '')
			.replace(/[^a-z0-9 ]+/g, ' '),
	);

/** The witty reply to an answer. */
export function react(question: Question, text: string): string {
	const a = text.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim();
	return question.react(a, text).replace(/…[.!]/u, '…');
}
