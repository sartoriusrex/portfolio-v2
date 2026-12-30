import { vault } from '../../lib/vault.js';
import { summonGoat } from "./goat.js";
import { goatComes, playClock } from "./goat-time.js";
import {
  DOOM_AT,
  bestOn,
  helpFor,
  keepPerLevel,
  levelMark,
  levelPicker,
  toShow,
} from "./levels.js";
import { hidePrize, runDropped, runEnded } from "./prize.js";
import { canMark } from "./drinks.js";
import { toast, holdQuiet, releaseQuiet } from "../secrets/fx.js";
import { COLA_BUFF } from "../../lib/soda.js";
import { shareScore } from "./share.js";
import { noteGameWon } from "../../lib/achievements.js";
import { hearThisPage, siteSoundOff } from "../site-sound.js";

let level = "medium";
// Every kind of help, but never on impossible.
const { deusActive, onDeusChange, invulnerable, shieldActive, goldenPaddle, bailOut, soda } = helpFor(
  () => level,
  "queen-spade-heartbreak",
);

/*
	Hearts: you (South) against Wizzle the wizard (West), Tiny Arms the raptor
	(North) and Gruff the goat (East). Standard rules:

	- 13 cards each. Pass 3 cards left, right, across, then hold; repeat.
	- The 2 of clubs leads the first trick. Follow suit if you can.
	- No hearts and no Queen of spades on the first trick (unless that is all you have).
	- Hearts can't be led until one has been played (unless you only have hearts).
	- Each heart is 1 point, the Queen of spades 13. Take all 26 ("shoot the
	  moon") and everyone else gets 26 instead.
	- When someone reaches 100, the lowest total wins.
	- Two known variants: on easy the Jack of diamonds takes 10 points off, on
	  hard the 10 of clubs doubles what its taker got in that hand.

	Cards are numbers 0-51: suit = floor(c / 13) in the order clubs, diamonds,
	spades, hearts; rank = c % 13 + 2 (2-14, 14 = ace). So 0 is the 2 of clubs.
	Seats go clockwise in play order: 0 you, 1 West, 2 North, 3 East. "Left" of
	you is West.

	The rules and the computer players are plain functions over a hand state, so
	the ?debug hook can play hundreds of hands headless to check them.
*/

const CLUBS = 0;
const SPADES = 2;
const HEARTS = 3;
const SUITS = ["clubs", "diamonds", "spades", "hearts"];
const SUIT_SYM = ["♣", "♦", "♠", "♥"];
const TWO_CLUBS = 0;
const QS = SPADES * 13 + 10; // Queen of spades
const JD = 13 + 9; // Jack of diamonds
const TEN = 8; // 10 of clubs

/*
  The levels. to: the total that ends the game. jack, ten: see scoreHand().
  play: how the computers pick a card (computerPlay). pace: how long they take.
  On impossible all three play against you, and they see your cards. One point
  and you lose; after a minute (DOOM_AT) you get the Queen no matter what.
  Medium is the game as it was before there were levels.
*/
const LEVEL = {
  easy: { to: 50, jack: true, play: "careless", pace: 1 },
  medium: { to: 100, play: "normal", pace: 1 },
  hard: { to: 100, ten: true, play: "sharp", pace: 1 },
  impossible: { to: 100, play: "together", pace: 0.8 },
};
const MOON_CHANCE = 0.6; // how often a computer with a moon-worthy hand goes for it

const SCORE_KEY = "queen-spade-heartbreak.scores";
const SCORES_KEPT = 10;
const SCORES_SHOWN = 5;

const PLAYERS = [
  { name: "You", avatar: "" },
  {
    name: "Wizzle",
    what: "a wizard",
    avatar: "🧙",
    queen: "My spellbook did not cover this.",
    moon: "Behold! Moon magic!",
    gloat: "As foretold.",
  },
  {
    name: "Tiny Arms",
    what: "a raptor",
    avatar: "🦖",
    queen: "Could not reach the discard pile.",
    moon: "RAAAWR. Moon.",
    gloat: "Tiny arms, big brain.",
  },
  {
    name: "Gruff",
    what: "a goat",
    avatar: "🐐",
    queen: "BAAAAAH.",
    moon: "The Goat has eaten the moon.",
    gloat: "Bleat that.",
  },
];

// ---------- rules ----------

const suitOf = (c) => Math.floor(c / 13);
const rankOf = (c) => (c % 13) + 2;
const points = (c) => (suitOf(c) === HEARTS ? 1 : c === QS ? 13 : 0);
const handPts = (cards) => cards.reduce((a, c) => a + points(c), 0);
const RANK_LABEL = { 11: "J", 12: "Q", 13: "K", 14: "A" };
const RANK_NAME = { 11: "Jack", 12: "Queen", 13: "King", 14: "Ace" };
const rankLabel = (c) => RANK_LABEL[rankOf(c)] ?? String(rankOf(c));
const cardName = (c) =>
  `${RANK_NAME[rankOf(c)] ?? rankOf(c)} of ${SUITS[suitOf(c)]}`;
const cardShort = (c) => `${rankLabel(c)}${SUIT_SYM[suitOf(c)]}`;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deal(rng) {
  const d = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  // Sorting by number sorts by suit (clubs, diamonds, spades, hearts), then rank.
  return [0, 1, 2, 3].map((s) =>
    d.slice(s * 13, s * 13 + 13).sort((a, b) => a - b),
  );
}

const PASS_DIRS = ["left", "right", "across", "hold"];
const passDir = (handNo) => PASS_DIRS[handNo % 4];
const passTarget = (seat, dir) =>
  dir === "left"
    ? (seat + 1) % 4
    : dir === "right"
      ? (seat + 3) % 4
      : dir === "across"
        ? (seat + 2) % 4
        : seat;

function newHand(handNo, rng) {
  return {
    handNo,
    dir: passDir(handNo),
    hands: deal(rng),
    taken: [[], [], [], []],
    trick: [], // [{ seat, card }]
    trickNo: 0,
    turn: -1,
    heartsBroken: false,
    played: new Set(),
    shoot: [false, false, false, false],
  };
}

/** Why `seat`'s hand can't play card c right now ('' = it can). */
function whyIllegal(hand, h, c) {
  if (!hand.includes(c)) return "that card is not in the hand";
  if (h.trick.length === 0) {
    if (h.trickNo === 0 && hand.includes(TWO_CLUBS) && c !== TWO_CLUBS)
      return "the 2 of clubs leads the first trick";
    if (
      suitOf(c) === HEARTS &&
      !h.heartsBroken &&
      hand.some((x) => suitOf(x) !== HEARTS)
    )
      return "hearts aren't broken yet";
    return "";
  }
  const led = suitOf(h.trick[0].card);
  if (suitOf(c) !== led && hand.some((x) => suitOf(x) === led))
    return `you must follow ${SUITS[led]}`;
  if (h.trickNo === 0 && points(c) > 0 && hand.some((x) => points(x) === 0))
    return "no points on the first trick";
  return "";
}

const legalCards = (hand, h) => hand.filter((c) => !whyIllegal(hand, h, c));

function winningPlay(trick) {
  const led = suitOf(trick[0].card);
  return trick.reduce(
    (best, p) =>
      suitOf(p.card) === led && rankOf(p.card) > rankOf(best.card) ? p : best,
    trick[0],
  );
}

/** Plays a card. Returns the trick's winner once 4 cards are down, else -1. */
function applyPlay(h, seat, card) {
  const hand = h.hands[seat];
  hand.splice(hand.indexOf(card), 1);
  h.trick.push({ seat, card });
  h.played.add(card);
  if (suitOf(card) === HEARTS) h.heartsBroken = true;
  if (h.trick.length < 4) {
    h.turn = (seat + 1) % 4;
    return -1;
  }
  return winningPlay(h.trick).seat;
}

function finishTrick(h, winner) {
  h.taken[winner].push(...h.trick.map((p) => p.card));
  h.trick = [];
  h.trickNo++;
  h.turn = winner;
}

/** passes[s] = 3 cards from seat s. Returns what each seat received. */
function exchange(h, passes) {
  const got = [[], [], [], []];
  passes.forEach((cards, s) => {
    const to = passTarget(s, h.dir);
    for (const c of cards) h.hands[s].splice(h.hands[s].indexOf(c), 1);
    got[to] = [...cards];
  });
  got.forEach((cards, s) => {
    h.hands[s].push(...cards);
    h.hands[s].sort((a, b) => a - b);
  });
  return got;
}

/**
 * Points per seat for a finished hand. Zeus (Deus Mode) makes the Queen worth 0
 * for you. jack: the Jack of diamonds is worth -10. ten: the 10 of clubs doubles.
 */
function scoreHand(taken, zeus = false, { jack = false, ten = false } = {}) {
  const raw = taken.map(handPts);
  const moon = raw.findIndex((p) => p === 26);
  if (moon >= 0)
    return {
      pts: raw.map((_, s) => (s === moon ? 0 : 26)),
      moon,
      zeusSaved: false,
    };
  const pts = [...raw];
  const zeusSaved = zeus && taken[0].includes(QS);
  if (zeusSaved) pts[0] -= 13;
  if (ten) pts[taken.findIndex((t) => t.includes(TEN))] *= 2;
  if (jack) pts[taken.findIndex((t) => t.includes(JD))] -= 10;
  return { pts, moon: -1, zeusSaved };
}

// ---------- computer players ----------

// A hand worth trying to take every point with: lots of hearts and lots of high cards.
function moonish(hand) {
  const hearts = hand.filter((c) => suitOf(c) === HEARTS);
  const highHearts = hearts.filter((c) => rankOf(c) >= 12).length;
  const high = hand.filter((c) => rankOf(c) >= 12).length;
  return hearts.length >= 5 && highHearts >= 2 && high >= 5;
}

function aiPass(hand, shoot) {
  if (shoot) {
    // Going for the moon: pass away the low stuff, keep hearts and high cards.
    return [...hand]
      .sort(
        (a, b) =>
          rankOf(a) +
          (suitOf(a) === HEARTS ? 20 : 0) -
          (rankOf(b) + (suitOf(b) === HEARTS ? 20 : 0)),
      )
      .slice(0, 3);
  }
  const count = [0, 0, 0, 0];
  for (const c of hand) count[suitOf(c)]++;
  const lowSpades = hand.filter(
    (c) => suitOf(c) === SPADES && rankOf(c) < 12,
  ).length;
  const danger = (c) => {
    const s = suitOf(c);
    const r = rankOf(c);
    if (c === QS) return lowSpades >= 4 ? r : 100; // lots of cover: keep her and dump her later
    if (s === SPADES && r > 12) return lowSpades >= 4 ? r : 80 + r;
    if (s === HEARTS) return r >= 10 ? 40 + r : r;
    return r * 2 + (count[s] <= 3 ? 12 : 0); // empty a short suit so you can dump later
  };
  return [...hand].sort((a, b) => danger(b) - danger(a)).slice(0, 3);
}

function aiPlay(seat, h) {
  const hand = h.hands[seat];
  const legal = legalCards(hand, h);
  if (legal.length === 1) return legal[0];
  if (h.shoot[seat] && h.taken.some((t, s) => s !== seat && handPts(t) > 0))
    h.shoot[seat] = false; // the moon is gone
  const shoot = h.shoot[seat];
  const count = (s) => hand.filter((c) => suitOf(c) === s).length;
  const byRank = (a, b) => rankOf(a) - rankOf(b);
  const queenOut = !h.played.has(QS) && !hand.includes(QS);
  const pick = (cards, score, max = false) =>
    cards.reduce((best, c) =>
      (max ? score(c) > score(best) : score(c) < score(best)) ? c : best,
    );

  if (h.trick.length === 0) {
    if (shoot)
      return pick(legal, (c) => rankOf(c) * 10 + count(suitOf(c)), true);
    return pick(legal, (c) => {
      const s = suitOf(c);
      const r = rankOf(c);
      let v = r + count(s) * 0.3;
      if (c === QS) v += 100;
      else if (s === SPADES && r > 12 && !h.played.has(QS)) v += 60;
      else if (s === SPADES && r < 12 && queenOut) v -= 4; // smoke out the Queen
      if (s === HEARTS) v += 2;
      return v;
    });
  }

  const led = suitOf(h.trick[0].card);
  const winCard = winningPlay(h.trick).card;
  const last = h.trick.length === 3;
  const trickPts = handPts(h.trick.map((p) => p.card));

  if (suitOf(legal[0]) === led) {
    const sorted = [...legal].sort(byRank);
    const top = sorted[sorted.length - 1];
    if (shoot) return rankOf(top) > rankOf(winCard) ? top : sorted[0];
    if (h.trickNo === 0) return top; // nobody can drop points on trick one
    const noQueen = sorted.filter((c) => c !== QS);
    const safe = noQueen.length ? noQueen : sorted;
    if (last && trickPts === 0) return safe[safe.length - 1]; // a free trick: get rid of a high card
    const under = sorted.filter((c) => rankOf(c) < rankOf(winCard));
    if (under.length) return under[under.length - 1]; // duck as high as you can
    return last ? safe[safe.length - 1] : safe[0];
  }

  // Void in the led suit: dump trouble.
  if (shoot) return pick(legal, (c) => (points(c) ? 100 : 0) + rankOf(c));
  return pick(
    legal,
    (c) => {
      const s = suitOf(c);
      const r = rankOf(c);
      if (c === QS) return 1000;
      if (s === SPADES && r > 12 && queenOut) return 500 + r;
      if (s === HEARTS) return 200 + r;
      return r * 10 - count(s) * 3;
    },
    true,
  );
}

// The better computers try every card they may play: the rest of the hand is
// played out with aiPlay in all four seats, and the best ending wins.

/** A copy of the hand to try things on. hands: other cards for some seats. */
const copyHand = (hh, hands = hh.hands) => ({
  ...hh,
  hands: hands.map((x) => [...x]),
  taken: hh.taken.map((x) => [...x]),
  trick: [...hh.trick],
  played: new Set(hh.played),
  shoot: [...hh.shoot],
});

/** Plays `card`, then the rest of the hand. until: stop early once this is true. */
function playOut(t, seat, card, until = () => false) {
  let next = card;
  for (;;) {
    const w = applyPlay(t, t.turn, next);
    if (w >= 0) {
      finishTrick(t, w);
      if (t.trickNo >= 13 || until(t)) return t;
    }
    next = aiPlay(t.turn, t);
  }
}

/** The cards `seat` can't see, dealt at random to the others. */
function guessHands(seat, hh) {
  const unseen = hh.hands.flatMap((x, s) => (s === seat ? [] : x));
  for (let i = unseen.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [unseen[i], unseen[j]] = [unseen[j], unseen[i]];
  }
  return hh.hands.map((x, s) =>
    s === seat ? x : unseen.splice(0, x.length).sort((a, b) => a - b),
  );
}

const GUESSES = 10;
/** Hard: the card that costs `seat` the least, over a few guesses of who has what. */
function sharpPlay(seat, hh) {
  const legal = legalCards(hh.hands[seat], hh);
  if (legal.length === 1 || hh.shoot[seat]) return aiPlay(seat, hh);
  const cost = legal.map(() => 0);
  for (let n = 0; n < GUESSES; n++) {
    const hands = guessHands(seat, hh);
    legal.forEach((c, i) => {
      const end = playOut(copyHand(hh, hands), seat, c);
      cost[i] += scoreHand(end.taken, false, LEVEL.hard).pts[seat];
    });
  }
  return legal[cost.indexOf(Math.min(...cost))];
}

/** Impossible: the card that gives you a point the soonest. They see your hand. */
function togetherPlay(seat, hh) {
  const legal = legalCards(hh.hands[seat], hh);
  if (legal.length === 1) return legal[0];
  const caught = (t) => handPts(t.taken[0]) > 0;
  const soon = legal.map((c) => {
    const end = playOut(copyHand(hh), seat, c, caught);
    return caught(end) ? end.trickNo : 99;
  });
  const best = Math.min(...soon);
  return best === 99 ? aiPlay(seat, hh) : legal[soon.indexOf(best)];
}

function computerPlay(seat, hh) {
  const { play } = LEVEL[level];
  if (soda.is("Sour Face") && Math.random() < 0.25) {
    const legal = legalCards(hh.hands[seat], hh);
    return legal[Math.floor(Math.random() * legal.length)];
  }
  if (play === "sharp") return sharpPlay(seat, hh);
  if (play === "together") return togetherPlay(seat, hh);
  if (play === "careless" && Math.random() < 0.35) {
    const legal = legalCards(hh.hands[seat], hh);
    return legal[Math.floor(Math.random() * legal.length)];
  }
  return aiPlay(seat, hh);
}

// ---------- DOM ----------

const $ = (id) => document.getElementById(id);
const main = $("qh");
const handEl = $("qh-hand");
const msgEl = $("qh-msg");
const liveEl = $("qh-live");
const passBtn = $("qh-pass");
const startOverlay = $("qh-start");
const betweenOverlay = $("qh-between");
const overOverlay = $("qh-over");
const startBtn = $("qh-start-button");
const nextBtn = $("qh-next-button");
const pausedOverlay = $("qh-paused");
const pauseBtn = $("qh-pause");
const resumeBtn = $("qh-resume-button");
const restartBtn = $("qh-restart-button");
const againBtn = $("qh-again-button");
const shareBtn = $("qh-share-button");
const soundBtn = $("qh-sound");
const zeusEl = $("qh-zeus");
const confettiEl = $("qh-confetti");
const boardBody = $("qh-board-body");
const scoreList = $("qh-score-list");
const scoreEmpty = $("qh-score-empty");
const seatEls = [0, 1, 2, 3].map((s) =>
  main.querySelector(`.qh-seat[data-seat="${s}"]`),
);
const slotEls = [0, 1, 2, 3].map((s) =>
  main.querySelector(`.qh-slot[data-slot="${s}"]`),
);

const root = document.documentElement;
const motionIsOff = () => root.classList.contains("motion-off");

// Pixel suits, 7x7.
const PIPS = [
  ["..###..", "..###..", "##.#.##", "#######", "##.#.##", "...#...", "..###.."],
  ["...#...", "..###..", ".#####.", "#######", ".#####.", "..###..", "...#..."],
  ["...#...", "..###..", ".#####.", "#######", "##.#.##", "...#...", "..###.."],
  [".##.##.", "#######", "#######", "#######", ".#####.", "..###..", "...#..."],
];
const CROWN = ["#.#.#", "#####", "#####"];
const pixelPath = (rows) =>
  rows
    .flatMap((row, y) =>
      [...row].map((ch, x) => (ch === "#" ? `M${x} ${y}h1v1h-1z` : "")),
    )
    .join("");
const PIP_PATHS = PIPS.map(pixelPath);
const CROWN_PATH = pixelPath(CROWN);

function faceHtml(c) {
  const s = suitOf(c);
  const r = rankLabel(c);
  const crown =
    c === QS
      ? `<svg class="qh-crown" viewBox="0 0 5 3" aria-hidden="true"><path d="${CROWN_PATH}"/></svg>`
      : "";
  return `<span class="qh-card s${s}${c === QS ? " qs" : ""}" aria-hidden="true"><span class="qh-r">${r}</span>${crown}<svg class="qh-pip" viewBox="0 0 7 7"><path d="${PIP_PATHS[s]}"/></svg><span class="qh-r qh-r2">${r}</span></span>`;
}

// ---------- sound (synthesized) ----------

let audio = null;
let soundOn = !siteSoundOff();
let noiseBuf = null;

function ensureAudio() {
  if (!soundOn) return;
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    audio.resume?.();
  } catch {
    audio = null;
  }
}

function tone(
  freq,
  dur,
  { type = "square", vol = 0.1, slide = 0, delay = 0 } = {},
) {
  if (!soundOn || !audio || speed === 0) return;
  const t0 = audio.currentTime + delay;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide)
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(30, freq + slide),
      t0 + dur,
    );
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// A burst of filtered noise: the papery part of a card sound.
function noise(
  dur,
  {
    freq = 2500,
    q = 0.9,
    vol = 0.3,
    delay = 0,
    type = "bandpass",
    sweep = 0,
  } = {},
) {
  if (!soundOn || !audio || speed === 0) return;
  if (!noiseBuf) {
    noiseBuf = audio.createBuffer(1, audio.sampleRate * 0.5, audio.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t0 = audio.currentTime + delay;
  const src = audio.createBufferSource();
  src.buffer = noiseBuf;
  const f = audio.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t0);
  if (sweep)
    f.frequency.exponentialRampToValueAtTime(
      Math.max(60, freq + sweep),
      t0 + dur,
    );
  f.Q.value = q;
  const g = audio.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(audio.destination);
  src.start(t0, Math.random() * 0.3);
  src.stop(t0 + dur + 0.02);
}

const sfx = {
  snap: () => {
    noise(0.05, { freq: 2800, vol: 0.45 });
    tone(170, 0.04, { type: "triangle", vol: 0.12 });
  },
  shuffle: () => {
    for (let i = 0; i < 18; i++)
      noise(0.03, {
        freq: 2600 + Math.random() * 2400,
        vol: 0.22,
        delay: i * 0.035 + Math.random() * 0.012,
      });
    noise(0.09, { freq: 1800, vol: 0.35, delay: 18 * 0.035 + 0.04 });
  },
  collect: () =>
    noise(0.26, { freq: 3000, sweep: -2400, type: "lowpass", vol: 0.3 }),
  pass: () =>
    [0, 0.07, 0.14].forEach((d) =>
      noise(0.05, { freq: 3200, vol: 0.3, delay: d }),
    ),
  nope: () => tone(140, 0.12, { type: "square", vol: 0.06 }),
  heartbreak: () => {
    tone(784, 0.12, { type: "triangle", vol: 0.12 });
    tone(523, 0.3, { type: "triangle", vol: 0.12, delay: 0.1, slide: -200 });
  },
  queen: () => tone(110, 0.7, { type: "sawtooth", vol: 0.08, slide: -50 }),
  moon: () =>
    [392, 523, 659, 784, 1047].forEach((f, i) =>
      tone(f, 0.18, { type: "triangle", delay: i * 0.1, vol: 0.12 }),
    ),
  win: () =>
    [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) =>
      tone(f, 0.16, { delay: i * 0.13, vol: 0.12 }),
    ),
  lose: () =>
    [392, 330, 262, 196].forEach((f, i) =>
      tone(f, 0.22, { type: "triangle", delay: i * 0.18, vol: 0.14 }),
    ),
};

const showSound = () => {
  soundBtn.setAttribute("aria-pressed", String(soundOn));
  soundBtn.textContent = soundOn ? "Sound: on" : "Sound: off";
};
showSound();
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  showSound();
  if (soundOn) hearThisPage();
  if (soundOn) ensureAudio();
});

// ---------- game state ----------

let state = "idle"; // idle | passing | playing | between | over
let g = { totals: [0, 0, 0, 0], history: [], handNo: 0 };
let h = null; // the hand being played
let selected = new Set(); // your cards picked for passing
let received = []; // cards passed to you, highlighted until you play
let focusIdx = 0;
let gen = 0; // bumps on restart, so stale async steps stop
let pending = null; // { kind, res, rej } while waiting for you
let speed = 1; // delay multiplier (the debug hook sets 0)
let autoplay = false; // debug: the computer plays your seat too
let goatTimer = 0;
let youWon = false;

const AI_MS = 180; // a computer thinks
const VIEW_MS = 500; // a full trick lies on the table
const CANCEL = Symbol("cancel");

let paused = false;
let resumers = []; // what waits for the end of a pause

const check = (token) => {
  if (token !== gen) throw CANCEL;
};
const sleep = async (ms, token) => {
  if (speed > 0) await new Promise((r) => setTimeout(r, ms * speed));
  else await Promise.resolve();
  while (paused) await new Promise((r) => resumers.push(r));
  check(token);
};

function waitFor(kind, token) {
  return new Promise((res, rej) => {
    pending = { kind, res, rej, token };
  });
}

function resolvePending(kind, value) {
  if (!pending || pending.kind !== kind) return false;
  const p = pending;
  pending = null;
  p.res(value);
  return true;
}

// Time played in this game, for the prize and for impossible.
let doomTimer = 0;
const clock = playClock();
const playing = () => state !== "idle" && state !== "over";
// Picked before a game; another one halfway means a new game.
const picker = levelPicker(
  "queen-spade-heartbreak",
  (l) => {
    if (state === "idle") level = l;
  },
  { playing, pause, restart, resumeButton: resumeBtn, drank: () => state === "playing" && sharpEyes() },
);
level = picker.level;

/** Says who has the Queen of spades, with the right soda. */
function sharpEyes() {
  if (!soda.is("Sharp Eyes")) return;
  const queen = h.hands.findIndex((x) => x.includes(QS));
  const who = queen < 0 ? "the Queen of spades is already out." : queen ? `${PLAYERS[queen].name} has the Queen of spades.` : "you have the Queen of spades. You knew that.";
  toast(`Sharp Eyes: ${who}`, 4500, "#8fe3c0");
}

function busy(on) {
  clearInterval(doomTimer);
  if (on && level === "impossible")
    doomTimer = setInterval(() => {
      if (clock.ms() >= DOOM_AT * 1000) doom();
    }, 250);
  clock.run(on);
  soda.run(on);
  if (on) holdQuiet("queen-spade-heartbreak");
  else releaseQuiet("queen-spade-heartbreak");
}

function show(overlay) {
  for (const o of [startOverlay, betweenOverlay, overOverlay, pausedOverlay])
    o.hidden = o !== overlay;
}

/** Everybody waits, the clock too, and your cards are hidden. */
function pause() {
  if (paused || !playing()) return;
  paused = true;
  busy(false);
  main.classList.add("qh-is-paused");
  handEl.inert = passBtn.inert = true;
  show(pausedOverlay);
  resumeBtn.focus({ preventScroll: true });
  announce("Paused.");
}

function unpause() {
  paused = false;
  main.classList.remove("qh-is-paused");
  handEl.inert = passBtn.inert = false;
  for (const r of resumers.splice(0)) r();
}

function resume() {
  if (!paused) return;
  unpause();
  busy(true);
  show(state === "between" ? betweenOverlay : null);
  if (state === "between") nextBtn.focus({ preventScroll: true });
  else handEl.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
  announce("Back to it.");
}

/** Drop this game and start a new one, on the level picked. */
function restart() {
  runDropped(level, clock.ms());
  start();
}

const dirText = (dir) =>
  dir === "left"
    ? "left to Wizzle"
    : dir === "right"
      ? "right to Gruff"
      : "across to Tiny Arms";
const passFrom = (dir) => (dir === "left" ? 3 : dir === "right" ? 1 : 2); // who passes to you

function start() {
  gen++;
  if (pending) pending.rej(CANCEL);
  pending = null;
  unpause();
  clearTimeout(goatTimer);
  ensureAudio();
  confettiEl.replaceChildren();
  slotEls.forEach((s) => s.replaceChildren());
  recordUnfinished();
  hidePrize();
  level = picker.level;
  g = { totals: [0, 0, 0, 0], history: [], handNo: 0, id: Date.now() };
  // Golden card backs for whoever has the Golden Paddle of Shenron. For show.
  document.getElementById("qh").classList.toggle("is-golden", goldenPaddle());
  youWon = false;
  clock.reset();
  soda.newRun();
  busy(true);
  show(null);
  renderBoard();
  runGame(gen);
  // On short screens, bring the table and your hand into view together.
  const table = $("qh-table");
  if (
    handEl.getBoundingClientRect().bottom > innerHeight &&
    table.getBoundingClientRect().top > 0
  ) {
    table.scrollIntoView({
      block: "start",
      behavior: motionIsOff() ? "auto" : "smooth",
    });
  }
}

/** Impossible, after a minute: Wizzle has seen enough. */
function doom() {
  if (!h || state === "over") return;
  gen++; // stops the hand
  const p = pending;
  pending = null;
  p?.rej(CANCEL);
  quip(1, "Hocus pocus.");
  caught("Wizzle waves his wand, and the Queen of spades is on your pile.", 13);
}

/** Would the game be over after a hand with these points, and not won by you? */
function losesWith(pts) {
  const t = g.totals.map((n, s) => n + pts[s]);
  const low = Math.min(...t);
  return Math.max(...t) >= LEVEL[level].to && t.filter((n) => n === low).length === 1 && t[0] !== low;
}

/** Impossible: a point, so it's over. */
function caught(how, pts) {
  g.caught = how;
  g.tricks = g.handNo * 13 + h.trickNo;
  g.totals = [g.totals[0] + pts, ...g.totals.slice(1)];
  renderBoard();
  gameOver();
}

async function runGame(token) {
  try {
    for (;;) {
      await playHand(token);
      // Over at 100 (easy: 50), but only once someone is lowest alone: a tie for the
      // lowest total plays another hand, as in standard Hearts.
      const low = Math.min(...g.totals);
      if (Math.max(...g.totals) >= LEVEL[level].to && g.totals.filter((t) => t === low).length === 1) {
        gameOver();
        return;
      }
      showBetween();
      await waitFor("next", token);
      check(token);
      show(null);
      g.handNo++;
    }
  } catch (e) {
    if (e !== CANCEL) throw e;
  }
}

async function playHand(token) {
  h = newHand(g.handNo, Math.random);
  if (soda.is("Luck") && h.hands[0].includes(QS)) {
    // Lucky: somebody else was dealt the Queen.
    const seat = 1 + Math.floor(Math.random() * 3);
    const i = Math.floor(Math.random() * 13);
    h.hands[0][h.hands[0].indexOf(QS)] = h.hands[seat][i];
    h.hands[seat][i] = QS;
    for (const s of [0, seat]) h.hands[s].sort((a, b) => a - b);
  }
  const sips = new Set(); // the sodas that worked during this hand
  selected = new Set();
  received = [];
  focusIdx = 0;
  slotEls.forEach((s) => s.replaceChildren());
  const n = g.handNo + 1;
  const intent = [0, 1, 2, 3].map(
    (s) => s > 0 && level !== "impossible" && moonish(h.hands[s]) && Math.random() < MOON_CHANCE,
  );
  sfx.shuffle();

  if (h.dir !== "hold") {
    state = "passing";
    render();
    setMsg(`Hand ${n}. Pick 3 cards to pass ${dirText(h.dir)}.`, true);
    focusHand();
    const mine = autoplay
      ? aiPass(h.hands[0], false)
      : await waitFor("pass", token);
    check(token);
    const got = exchange(h, [
      mine,
      ...[1, 2, 3].map((s) => aiPass(h.hands[s], intent[s])),
    ]);
    received = got[0];
    h.shoot = intent.map((on, s) => on && moonish(h.hands[s]));
    sfx.pass();
    setNews(
      `${PLAYERS[passFrom(h.dir)].name} passed you ${listCards(received)}.`,
      true,
    );
  } else {
    h.shoot = intent;
    setNews(`Hand ${n}: a hold hand. Nobody passes.`, true);
  }

  state = "playing";
  h.turn = h.hands.findIndex((x) => x.includes(TWO_CLUBS));
  sharpEyes();
  while (h.trickNo < 13) {
    const seat = h.turn;
    sips.add(soda.buff());
    render();
    let card;
    let fromRect = null;
    if (seat === 0 && !autoplay) {
      const mine = waitFor("card", token);
      setMsg(yourTurnText(), true);
      render();
      focusHand();
      ({ card, fromRect } = await mine);
      check(token);
    } else {
      if (seat !== 0 && performance.now() >= newsUntil)
        setMsg(`${PLAYERS[seat].name} is thinking…`);
      await sleep(AI_MS * LEVEL[level].pace, token);
      card = seat === 0 ? aiPlay(0, h) : computerPlay(seat, h);
      fromRect = (
        seat === 0
          ? handEl.querySelector(`[data-card="${card}"]`)
          : seatEls[seat].querySelector(".qh-back")
      )?.getBoundingClientRect();
    }
    const wasBroken = h.heartsBroken;
    const winner = applyPlay(h, seat, card);
    if (seat === 0) received = [];
    render();
    sfx.snap();
    const said = `${seat === 0 ? "You play" : `${PLAYERS[seat].name} plays`} the ${cardName(card)}.`;
    if (!wasBroken && h.heartsBroken) {
      sfx.heartbreak();
      announce(`${said} Hearts are broken!`);
      setNews("💔 Hearts are broken!");
    } else announce(said);
    await showPlay(seat, card, fromRect);
    check(token);
    if (winner >= 0) {
      await sleep(VIEW_MS * LEVEL[level].pace, token);
      const cards = h.trick.map((p) => p.card);
      const pts = handPts(cards);
      finishTrick(h, winner);
      sfx.collect();
      if (cards.includes(QS)) {
        sfx.queen();
        if (winner > 0) quip(winner, PLAYERS[winner].queen);
        else if (handPts(h.taken[0]) < 21 && soda.once("Big Burp", "The Queen of spades flies across the table.")) {
          // To whoever has no chance of getting all 26 with her, if there is one.
          const others = [1, 2, 3];
          const to = others.find((s) => h.taken.some((t, i) => i !== s && t.some((c) => suitOf(c) === HEARTS))) ?? 1;
          h.taken[0].splice(h.taken[0].indexOf(QS), 1);
          h.taken[to].push(QS);
          quip(to, PLAYERS[to].queen);
        }
      }
      await collect(winner);
      await sleep(0, token); // also waits out a pause
      announce(
        `${winner === 0 ? "You take" : `${PLAYERS[winner].name} takes`} the trick${pts ? `, with ${pts} point${pts === 1 ? "" : "s"}` : ""}.`,
      );
      render();
      if (level === "impossible" && winner === 0 && pts > 0) {
        caught(`You took ${pts} point${pts === 1 ? "" : "s"}.`, pts);
        throw CANCEL;
      }
    }
  }

  const r = scoreHand(h.taken, deusActive(), LEVEL[level]);
  if (r.moon < 0 && r.pts[0] > 0) {
    if (sips.has("Toughness")) r.pts[0] = Math.max(0, r.pts[0] - 5);
    if (sips.has("Refresh")) r.pts[0] = Math.floor(r.pts[0] * 0.9);
    if (sips.has(COLA_BUFF)) r.pts[0] = Math.ceil(r.pts[0] * 1.1);
  }
  // The shield: no points against you, whatever you took.
  if (shieldActive()) r.pts[0] = 0;
  // This hand would lose you the game: the helicopter takes your points along.
  if (losesWith(r.pts) && !losesWith([0, ...r.pts.slice(1)]) && bailOut()) r.pts[0] = 0;
  // Any hand played under Zeus marks the whole game (⚡ in the best list).
  if (invulnerable()) g.deus = true;
  g.history.push({
    dir: h.dir,
    pts: r.pts,
    moon: r.moon,
    zeusSaved: r.zeusSaved,
  });
  g.totals = g.totals.map((t, s) => t + r.pts[s]);
  g.lastResult = r;
  if (r.moon >= 0) {
    sfx.moon();
    if (r.moon > 0) quip(r.moon, PLAYERS[r.moon].moon);
  }
  state = "between";
  render();
  renderBoard();
}

function yourTurnText() {
  if (h.trick.length === 0) {
    if (h.trickNo === 0) return "Your lead: the 2 of clubs starts.";
    return `Your lead.${h.heartsBroken ? "" : " Hearts aren't broken yet."}`;
  }
  const led = suitOf(h.trick[0].card);
  if (h.hands[0].some((c) => suitOf(c) === led))
    return `Your turn. Follow ${SUITS[led]} ${SUIT_SYM[led]}.`;
  return `Your turn. No ${SUITS[led]}: play anything${h.trickNo === 0 ? " except points" : ""}.`;
}

function listCards(cards) {
  const names = [...cards].sort((a, b) => a - b).map(cardName);
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
    : (names[0] ?? "nothing");
}

function showBetween() {
  const r = g.lastResult;
  const n = g.history.length;
  $("qh-between-title").textContent = `Hand ${n} done`;
  let line;
  if (r.moon === 0) line = "You shot the moon! Everyone else takes 26.";
  else if (r.moon > 0)
    line = `${PLAYERS[r.moon].name} shot the moon. Everyone else takes 26. Ouch.`;
  else if (handPts(h.taken[0]) === 0 || r.pts[0] === 0)
    line = r.zeusSaved
      ? "Zeus zapped the Queen: 0 points for you."
      : "Clean hand: 0 points for you!";
  else
    line = `That is ${r.pts[0]} point${r.pts[0] === 1 ? "" : "s"} for you${r.zeusSaved ? " (Zeus zapped the Queen)" : ""}.`;
  const who = (card) => {
    const s = h.taken.findIndex((t) => t.includes(card));
    return s ? PLAYERS[s].name : "You";
  };
  if (r.moon < 0 && LEVEL[level].jack)
    line += ` ${who(JD)} got the Jack of diamonds: 10 points off.`;
  if (r.moon < 0 && LEVEL[level].ten)
    line += ` ${who(TEN)} got the 10 of clubs: double points.`;
  $("qh-between-body").textContent = line;
  const next = passDir(g.handNo + 1);
  nextBtn.textContent =
    next === "hold" ? "Next hand (hold)" : `Next hand (pass ${next})`;
  setMsg(`Hand ${n} done.`);
  show(betweenOverlay);
  nextBtn.focus({ preventScroll: true });
  announce(
    `Hand ${n} done. ${line} Totals: ${g.totals.map((t, s) => `${s ? PLAYERS[s].name : "you"} ${t}`).join(", ")}.`,
  );
}

function gameOver() {
  state = "over";
  busy(false);
  const best = Math.min(...g.totals);
  youWon = !g.caught && g.totals[0] === best;
  const leader = g.totals.indexOf(best);
  const you = g.totals[0];
  let prevBest = null;
  if (youWon) {
    prevBest =
      bestOn(
        loadScores().filter((e) => !e.lost),
        level,
      )?.score ?? null;
    recordScore(you, { deus: Boolean(g.deus) });
    // The Goat may come 4.5 s later; Zeus (if this unlocks him) waits for it.
    noteGameWon("queen-spade-heartbreak", { zeusAfter: 5500 });
  }
  if (!youWon) recordScore(you, { deus: Boolean(g.deus), lost: true });
  runEnded(level, clock.ms(), youWon);
  const title = $("qh-over-title");
  const result = $("qh-result");
  if (youWon) {
    title.textContent = "YOU WIN!";
    const isBest = prevBest === null || you < prevBest;
    result.textContent = `${you} point${you === 1 ? "" : "s"}, the lowest at the table.${isBest ? " New best!" : ""}`;
    sfx.win();
    celebrate();
    announce(
      `You win with ${you} points! Lower is better, and nobody went lower.`,
    );
  } else if (g.caught) {
    title.textContent = "Game over";
    result.textContent = `${g.caught} You lasted ${g.tricks} trick${g.tricks === 1 ? "" : "s"}.`;
    sfx.lose();
    announce(`Game over. ${result.textContent}`);
  } else {
    title.textContent = `${PLAYERS[leader].name} wins`;
    result.textContent = `${PLAYERS[leader].name} ${best}, you ${you}. ${PLAYERS[leader].gloat}`;
    sfx.lose();
    announce(
      `Game over. ${PLAYERS[leader].name} wins with ${best} points. You have ${you}.`,
    );
  }
  setMsg(youWon ? "You win!" : "Game over.");
  show(overOverlay);
  againBtn.focus({ preventScroll: true });
  render();
  // The Goat only comes for a win on hard.
  if (!goatComes(level, youWon)) return;
  goatTimer = setTimeout(
    () => {
      if (state !== "over") return;
      summonGoat({
        from: "queen-spade-heartbreak",
        caption: youWon ? "The Goat respects a clean sheet." : undefined,
        onClose: () => againBtn.focus({ preventScroll: true }),
      });
    },
    youWon ? 4500 : 2200,
  );
}

function celebrate() {
  const colors = [
    "#00FFFF",
    "#FF3CF0",
    "#FFF700",
    "#39FF14",
    "#FF9500",
    "#7A8CFF",
  ];
  const still = motionIsOff();
  confettiEl.replaceChildren(
    ...Array.from({ length: 90 }, () => {
      const p = document.createElement("span");
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      if (still) p.style.top = `${Math.random() * 100}%`;
      else {
        p.style.animationDelay = `${Math.random() * 1.6}s`;
        p.style.animationDuration = `${2.2 + Math.random() * 1.6}s`;
      }
      return p;
    }),
  );
  confettiEl.classList.toggle("still", still);
}

// ---------- animation ----------

const center = (r) => [r.left + r.width / 2, r.top + r.height / 2];

async function showPlay(seat, card, fromRect) {
  const slot = slotEls[seat];
  const wrap = document.createElement("div");
  wrap.className = "qh-played";
  wrap.setAttribute("role", "img");
  wrap.setAttribute(
    "aria-label",
    `${seat === 0 ? "You" : PLAYERS[seat].name}: ${cardName(card)}`,
  );
  wrap.innerHTML = faceHtml(card);
  slot.replaceChildren(wrap);
  if (motionIsOff() || speed === 0 || !fromRect || !wrap.animate) return;
  const [fx, fy] = center(fromRect);
  const [tx, ty] = center(wrap.getBoundingClientRect());
  const tilt = [0, -14, 8, 14][seat];
  const anim = wrap.animate(
    [
      {
        transform: `translate(${fx - tx}px, ${fy - ty}px) rotate(${tilt}deg) scale(0.8)`,
        opacity: 0.5,
      },
      { transform: "none", opacity: 1 },
    ],
    { duration: 200, easing: "cubic-bezier(.2,.8,.3,1)" },
  );
  await anim.finished.catch(() => {});
}

async function collect(winner) {
  const cards = slotEls.map((s) => s.firstElementChild).filter(Boolean);
  if (!motionIsOff() && speed > 0 && cards[0]?.animate) {
    const [wx, wy] = center(
      (
        seatEls[winner].querySelector(".qh-avatar") ?? seatEls[winner]
      ).getBoundingClientRect(),
    );
    await Promise.all(
      cards.map((el) => {
        const [cx, cy] = center(el.getBoundingClientRect());
        return el
          .animate(
            [
              { transform: "none", opacity: 1 },
              {
                transform: `translate(${wx - cx}px, ${wy - cy}px) scale(0.35) rotate(20deg)`,
                opacity: 0,
              },
            ],
            { duration: 280, easing: "ease-in", fill: "forwards" },
          )
          .finished.catch(() => {});
      }),
    );
  }
  slotEls.forEach((s) => s.replaceChildren());
}

let quipTimers = [];
function quip(seat, text) {
  const el = seatEls[seat].querySelector(".qh-quip");
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
  clearTimeout(quipTimers[seat]);
  quipTimers[seat] = setTimeout(() => (el.hidden = true), 2600);
}

// ---------- rendering ----------

// News stays readable: "… is thinking" doesn't replace it right away.
const NEWS_MS = 1500;
let newsUntil = 0;
function setNews(text, say = false) {
  setMsg(text, say);
  newsUntil = performance.now() + NEWS_MS;
}
function setMsg(text, say = false) {
  newsUntil = 0;
  msgEl.textContent = text;
  if (say) announce(text);
}

// Messages said within a moment of each other go out together, so "Gruff plays…"
// isn't wiped by "Your turn" a millisecond later.
let sayBuffer = [];
let sayTimer = 0;
function announce(text) {
  sayBuffer.push(text);
  if (sayTimer) return;
  liveEl.textContent = "";
  sayTimer = setTimeout(() => {
    liveEl.textContent = sayBuffer.join(" ");
    sayBuffer = [];
    sayTimer = 0;
  }, 60);
}

function render() {
  renderSeats();
  renderHand();
  renderPass();
  renderZeus();
  pauseBtn.hidden = !playing();
}

function renderSeats() {
  for (let s = 0; s < 4; s++) {
    const el = seatEls[s];
    const left = h ? h.hands[s].length : 13;
    const pts = h ? handPts(h.taken[s]) : 0;
    const cnt = el.querySelector(".qh-count");
    if (cnt) cnt.textContent = `${left} card${left === 1 ? "" : "s"}`;
    const back = el.querySelector(".qh-back");
    if (back) back.classList.toggle("empty", left === 0);
    el.querySelector(".qh-pts").textContent =
      `♥ ${pts} pt${pts === 1 ? "" : "s"} this hand`;
    el.querySelector(".qh-total").textContent = `${g.totals[s]} total`;
    el.classList.toggle(
      "turn",
      state === "playing" && h?.turn === s && h.trick.length < 4,
    );
  }
}

function renderHand() {
  const hand = h ? h.hands[0] : [];
  const myTurn = state === "playing" && pending?.kind === "card";
  const active = document.activeElement;
  const hadFocus = handEl.contains(active);
  const focusedCard = hadFocus ? Number(active.dataset.card) : null;

  const existing = [...handEl.children].map((b) => Number(b.dataset.card));
  const same =
    existing.length === hand.length && existing.every((c, i) => c === hand[i]);
  if (!same) {
    const byCard = new Map(
      [...handEl.children].map((b) => [Number(b.dataset.card), b]),
    );
    handEl.replaceChildren(
      ...hand.map((c) => {
        let b = byCard.get(c);
        if (!b) {
          b = document.createElement("button");
          b.type = "button";
          b.className = "qh-cardbtn";
          b.dataset.card = String(c);
          b.innerHTML = faceHtml(c);
        }
        return b;
      }),
    );
  }
  const buttons = [...handEl.children];
  buttons.forEach((b) => {
    const c = Number(b.dataset.card);
    let label = cardName(c);
    let why = "";
    b.removeAttribute("aria-pressed");
    b.classList.remove("ok", "no", "wait", "sel", "new");
    if (state === "passing") {
      const on = selected.has(c);
      b.setAttribute("aria-pressed", String(on));
      b.classList.toggle("sel", on);
      b.classList.add("ok");
    } else if (myTurn) {
      why = whyIllegal(hand, h, c);
      b.classList.add(why ? "no" : "ok");
      if (why) label += `, can't play: ${why}`;
    } else {
      b.classList.add("wait");
      why = "wait";
    }
    if (received.includes(c)) {
      b.classList.add("new");
      label += ", just passed to you";
    }
    if (why) b.setAttribute("aria-disabled", "true");
    else b.removeAttribute("aria-disabled");
    b.setAttribute("aria-label", label);
    b.tabIndex = -1;
  });
  if (!buttons.length) return;
  let idx = focusedCard !== null ? hand.indexOf(focusedCard) : -1;
  if (idx < 0) idx = Math.min(focusIdx, buttons.length - 1);
  if (myTurn && !hadFocus && buttons[idx].classList.contains("no")) {
    const firstOk = buttons.findIndex((b) => b.classList.contains("ok"));
    if (firstOk >= 0) idx = firstOk;
  }
  focusIdx = idx;
  buttons[idx].tabIndex = 0;
  if (hadFocus && document.activeElement !== buttons[idx])
    buttons[idx].focus({ preventScroll: true });
}

function renderPass() {
  const on = state === "passing";
  passBtn.hidden = !on;
  if (!on) return;
  const ready = selected.size === 3;
  passBtn.setAttribute("aria-disabled", String(!ready));
  passBtn.textContent = ready
    ? `Pass these 3 ${dirText(h.dir)}`
    : `Pick ${3 - selected.size} more to pass (${selected.size}/3)`;
}

function renderZeus() {
  zeusEl.hidden = !deusActive();
}

function renderBoard() {
  const DIR_ARROW = { left: "←", right: "→", across: "↑", hold: "·" };
  boardBody.replaceChildren(
    ...g.history.map((row, i) => {
      const tr = document.createElement("tr");
      const th = document.createElement("th");
      th.scope = "row";
      th.innerHTML = `${i + 1} <span aria-hidden="true">${DIR_ARROW[row.dir]}</span><span class="roll-sr-only"> (${row.dir === "hold" ? "hold" : `pass ${row.dir}`})</span>`;
      tr.append(th);
      row.pts.forEach((p, s) => {
        const td = document.createElement("td");
        td.textContent = String(p);
        if (row.moon === s) {
          td.textContent += " 🌙";
          td.title = "Shot the moon";
        }
        if (s === 0 && row.zeusSaved) td.textContent += " ⚡";
        tr.append(td);
      });
      return tr;
    }),
  );
  g.totals.forEach((t, s) => ($(`qh-total-${s}`).textContent = String(t)));
  $("qh-board-empty").hidden = g.history.length > 0;
}

function focusHand() {
  const a = document.activeElement;
  if (a && a !== document.body && !main.contains(a)) return; // don't yank focus from the rest of the page
  if (a && a.closest?.(".qh-scores, .qh-board, .qh-controls, details")) return;
  const b = handEl.querySelector('[tabindex="0"]');
  b?.focus({ preventScroll: true });
}

// ---------- input ----------

handEl.addEventListener("click", (e) => {
  const b = e.target.closest(".qh-cardbtn");
  if (!b) return;
  ensureAudio();
  const c = Number(b.dataset.card);
  focusIdx = [...handEl.children].indexOf(b);
  if (state === "passing") {
    if (selected.has(c)) selected.delete(c);
    else if (selected.size < 3) selected.add(c);
    else {
      sfx.nope();
      setMsg("You can only pass 3. Unpick one first.", true);
      return;
    }
    sfx.snap();
    render();
    return;
  }
  if (state !== "playing") return;
  if (pending?.kind !== "card") {
    setMsg(
      `Hold on: it's ${PLAYERS[h.turn]?.name ?? "someone else"}'s turn.`,
      true,
    );
    return;
  }
  const why = whyIllegal(h.hands[0], h, c);
  if (why) {
    sfx.nope();
    setMsg(`Can't play the ${cardName(c)}: ${why}.`, true);
    return;
  }
  resolvePending("card", { card: c, fromRect: b.getBoundingClientRect() });
});

handEl.addEventListener("keydown", (e) => {
  const buttons = [...handEl.children];
  const i = buttons.indexOf(document.activeElement);
  if (i < 0) return;
  let j = i;
  if (e.key === "ArrowRight" || e.key === "ArrowDown")
    j = Math.min(buttons.length - 1, i + 1);
  else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = Math.max(0, i - 1);
  else if (e.key === "Home") j = 0;
  else if (e.key === "End") j = buttons.length - 1;
  else return;
  e.preventDefault();
  buttons[i].tabIndex = -1;
  buttons[j].tabIndex = 0;
  buttons[j].focus();
  focusIdx = j;
});

passBtn.addEventListener("click", () => {
  if (state !== "passing") return;
  if (selected.size !== 3) {
    sfx.nope();
    setMsg(
      `Pick ${3 - selected.size} more card${3 - selected.size === 1 ? "" : "s"} first.`,
      true,
    );
    return;
  }
  const cards = [...selected];
  selected = new Set();
  if (
    handEl.contains(document.activeElement) ||
    document.activeElement === passBtn
  )
    handEl.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
  resolvePending("pass", cards);
});

startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", pause);
resumeBtn.addEventListener("click", resume);
restartBtn.addEventListener("click", restart);
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !playing() || e.defaultPrevented) return;
  if (e.target.closest?.("input, textarea") || document.querySelector(".goat-layer")) return;
  if (paused) resume();
  else pause();
});
againBtn.addEventListener("click", start);
nextBtn.addEventListener("click", () => resolvePending("next"));
shareBtn.addEventListener("click", () => {
  const you = g.totals[0];
  const best = Math.min(...g.totals);
  const leader = g.totals.indexOf(best);
  const text = g.caught
    ? `I lasted ${g.tricks} trick${g.tricks === 1 ? "" : "s"} in Hearts on impossible ♠ Can you do better?`
    : youWon
    ? `I won at Hearts on ${level} with just ${you} point${you === 1 ? "" : "s"} ♥ (lower is better). The Queen of spades never stood a chance.`
    : `I lost at Hearts on ${level} to ${PLAYERS[leader].name}, ${PLAYERS[leader].what}, ${best} to my ${you} ♠ Can you do better?`;
  shareScore(shareBtn, text);
});

onDeusChange(() => renderZeus());

// ---------- best scores (lower is better; wins first, then the other games) ----------
// { score, at, id, level, tricks?, deus?, lost?, quit? }: tricks = how many you
// lasted on impossible; lost = somebody else won; quit = left
// after at least one hand (lost is set too). id: one entry per game.
const byRank = (a, b) => Number(Boolean(a.lost)) - Number(Boolean(b.lost)) || Number(Boolean(a.quit)) - Number(Boolean(b.quit)) || (b.tricks ?? 0) - (a.tricks ?? 0) || a.score - b.score;

let scores = loadScores();

function loadScores() {
  let list = [];
  let raw = null;
  try {
    raw = vault.getItem(SCORE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) list = parsed;
  } catch {
    list = [];
  }
  const now = Date.now();
  const fresh = keepPerLevel(
    list
      .filter(
        (e) =>
          e &&
          typeof e.score === "number" &&
          typeof e.at === "number" &&
          e.at <= now + 60000,
      )
      .sort(byRank),
    SCORES_KEPT,
  );
  if (raw !== null && JSON.stringify(fresh) !== raw) save(fresh);
  return fresh;
}

function save(list) {
  try {
    if (list.length) vault.setItem(SCORE_KEY, JSON.stringify(list));
    else vault.removeItem(SCORE_KEY);
  } catch {
    // storage blocked: scores just won't stick around
  }
}

function recordScore(score, { deus = false, lost = false, quit = false } = {}) {
  scores = loadScores().filter((e) => !g.id || e.id !== g.id);
  const e = { score, at: Date.now(), id: g.id, level };
  if (g.caught) e.tricks = g.tricks;
  if (deus) e.deus = true;
  Object.assign(e, soda.mark());
  if (lost) e.lost = true;
  if (quit) e.quit = true;
  scores.push(e);
  scores.sort(byRank);
  scores = keepPerLevel(scores, SCORES_KEPT);
  save(scores);
  renderScores();
}

/** Leaving in the middle of a game: it still counts as played, with the score so far. */
function recordUnfinished() {
  if (!g.id || state === "over" || !g.history.length) return;
  recordScore(g.totals[0], { deus: Boolean(g.deus), lost: true, quit: true });
}
addEventListener("pagehide", recordUnfinished);

function when(at) {
  const days = Math.floor((Date.now() - at) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

function renderScores() {
  scoreList.replaceChildren(
    ...toShow(scores, SCORES_SHOWN).map((e) => {
      const li = document.createElement("li");
      if (e.tricks !== undefined) li.textContent = `Lasted ${e.tricks} trick${e.tricks === 1 ? "" : "s"}, ${when(e.at)}`;
      else li.textContent = `${e.quit ? "Stopped at" : e.lost ? "Lost with" : "Won with"} ${e.score} point${e.score === 1 ? "" : "s"}, ${when(e.at)}`;
      li.append(levelMark(e));
      if (e.deus) {
        const mark = document.createElement("span");
        mark.textContent = " ⚡";
        mark.title = "Played in Deus Mode";
        const sr = document.createElement("span");
        sr.className = "roll-sr-only";
        sr.textContent = " (Deus Mode)";
        mark.setAttribute("aria-hidden", "true");
        li.append(mark, sr);
      }
      if (e.can) li.append(canMark());
      return li;
    }),
  );
  scoreEmpty.hidden = scores.length > 0;
}

// ---------- boot ----------

renderScores();
renderBoard();
render();

if (import.meta.env.DEV && new URLSearchParams(location.search).has("debug")) {
  // Test hook, only with ?debug in the URL.
  window.heartsDebug = {
    get state() {
      return state;
    },
    get level() {
      return level;
    },
    set level(l) {
      level = l;
    },
    LEVEL,
    computerPlay,
    handPts,
    get hand() {
      return h;
    },
    get game() {
      return g;
    },
    get pending() {
      return pending?.kind ?? null;
    },
    set speed(v) {
      speed = v;
    },
    set autoplay(v) {
      autoplay = Boolean(v);
    },
    /** Fast-forward: set the running totals (e.g. to end the game on the next hand). */
    setTotals(t) {
      g.totals = [...t];
      renderBoard();
      render();
    },
    QS,
    TWO_CLUBS,
    cardName,
    cardShort,
    whyIllegal,
    legalCards,
    winningPlay,
    applyPlay,
    finishTrick,
    scoreHand,
    passDir,
    passTarget,
    exchange,
    newHand,
    deal,
    aiPass,
    aiPlay,
    mulberry32,
    /*
			Plays n hands headless with the computer in every seat, refereeing every
			play against independently written checks. Returns stats and any errors.
		*/
    simulate(n = 200, seed = 46) {
      const rng = mulberry32(seed);
      const stats = {
        hands: 0,
        plays: 0,
        illegal: 0,
        errors: [],
        moons: 0,
        moonTries: 0,
        firstTrickPoints: 0,
        avgPoints: [0, 0, 0, 0],
      };
      const err = (m) => stats.errors.length < 20 && stats.errors.push(m);
      const checkDeal = (hh, when) => {
        const all = hh.hands.flat();
        if (
          all.length !== 52 ||
          new Set(all).size !== 52 ||
          hh.hands.some((x) => x.length !== 13)
        )
          err(`hand ${stats.hands}: bad deal ${when}`);
      };
      for (let i = 0; i < n; i++) {
        const hh = newHand(i, rng);
        checkDeal(hh, "before pass");
        const intent = [0, 1, 2, 3].map(
          (s) => moonish(hh.hands[s]) && rng() < MOON_CHANCE,
        );
        if (hh.dir !== "hold") {
          const passes = [0, 1, 2, 3].map((s) =>
            aiPass(hh.hands[s], intent[s]),
          );
          passes.forEach((p, s) => {
            if (
              p.length !== 3 ||
              new Set(p).size !== 3 ||
              p.some((c) => !hh.hands[s].includes(c))
            )
              err(`hand ${i}: seat ${s} passed ${p}`);
          });
          const before = hh.hands.map((x) => [...x]);
          const got = exchange(hh, passes);
          passes.forEach((p, s) => {
            const to = passTarget(s, hh.dir);
            if (
              got[to].join() !== p.join() ||
              p.some((c) => !hh.hands[to].includes(c) || before[to].includes(c))
            )
              err(`hand ${i}: pass ${s}→${to} went astray`);
          });
          checkDeal(hh, "after pass");
        }
        hh.shoot = intent.map((on, s) => on && moonish(hh.hands[s]));
        stats.moonTries += hh.shoot.filter(Boolean).length;
        hh.turn = hh.hands.findIndex((x) => x.includes(TWO_CLUBS));
        while (hh.trickNo < 13) {
          const seat = hh.turn;
          const hand = [...hh.hands[seat]];
          const card = aiPlay(seat, hh);
          stats.plays++;
          // Referee, written separately from whyIllegal.
          let bad = "";
          if (!hand.includes(card)) bad = "not in hand";
          else if (hh.trick.length === 0) {
            if (hh.trickNo === 0 && card !== TWO_CLUBS)
              bad = "first lead not 2♣";
            else if (
              suitOf(card) === HEARTS &&
              !hh.heartsBroken &&
              !hand.every((c) => suitOf(c) === HEARTS)
            )
              bad = "led unbroken hearts";
          } else {
            const led = suitOf(hh.trick[0].card);
            const canFollow = hand.filter((c) => suitOf(c) === led);
            if (canFollow.length && suitOf(card) !== led) bad = "revoked";
            if (
              !canFollow.length &&
              hh.trickNo === 0 &&
              (suitOf(card) === HEARTS || card === QS) &&
              hand.some((c) => suitOf(c) !== HEARTS && c !== QS)
            )
              bad = "points on trick one";
          }
          if (bad || !legalCards(hand, { ...hh, hands: [] }).includes(card)) {
            stats.illegal++;
            err(
              `hand ${i} trick ${hh.trickNo}: seat ${seat} played ${cardShort(card)} (${bad || "legalCards disagrees"})`,
            );
          }
          const w = applyPlay(hh, seat, card);
          if (w >= 0) {
            if (hh.trickNo === 0 && handPts(hh.trick.map((p) => p.card)) > 0)
              stats.firstTrickPoints++;
            const best = hh.trick
              .filter((p) => suitOf(p.card) === suitOf(hh.trick[0].card))
              .sort((a, b) => rankOf(b.card) - rankOf(a.card))[0];
            if (best.seat !== w) err(`hand ${i}: wrong trick winner`);
            finishTrick(hh, w);
          }
        }
        if (hh.hands.some((x) => x.length) || hh.taken.flat().length !== 52)
          err(`hand ${i}: cards left over`);
        const r = scoreHand(hh.taken);
        const sum = r.pts.reduce((a, b) => a + b, 0);
        if (r.moon >= 0) {
          stats.moons++;
          if (sum !== 78) err(`hand ${i}: moon scored ${sum}`);
        } else if (sum !== 26) err(`hand ${i}: points add to ${sum}`);
        r.pts.forEach((p, s) => (stats.avgPoints[s] += p / n));
        stats.hands++;
      }
      stats.avgPoints = stats.avgPoints.map((x) => Math.round(x * 10) / 10);
      return stats;
    },
  };
}
