// The site-wide "Turn off sound" choice (components/Switches.astro). The switch itself lives in
// components/AudioUnlock.astro, which every sound on the site goes through.

/** @returns {{ off: () => boolean, set: (off: boolean) => void, here: () => void } | undefined} */
const master = () => /** @type {any} */ (window).siteSound;

/** Did the visitor turn the site's sound off? */
export const siteSoundOff = () => Boolean(master()?.off());
/** Turns the sound off or on for the whole site, and remembers it. @param {boolean} off */
export const setSiteSound = (off) => master()?.set(off);
/** A game's own sound button was switched on: let this page be heard, the rest of the site stays quiet. */
export const hearThisPage = () => master()?.here();
