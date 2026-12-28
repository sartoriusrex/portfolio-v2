// Test addresses (?dragon, ?token, ?alien...) only work in development: on the live site they'd be
// a way to cheat (issue #98). The games' ?debug checks import.meta.env.DEV itself, so that it isn't even in the build.
import { tabVault } from './vault.js';

const query = () => new URLSearchParams(typeof location === 'undefined' ? '' : location.search);

/** What the address says after ?name=, '' for only ?name, null if it isn't there (or on the live site). @param {string} name */
export const testing = (name) => (import.meta.env?.DEV ? query().get(name) : null);

const PEEK = 'site.peek';
/** The admin pages: from now on, ?peek works in this tab. */
export function allowPeeking() {
	try {
		tabVault.setItem(PEEK, '1');
	} catch {}
}
/** ?peek shows pages that have to be earned: in development, and for who comes from an admin page. */
export function peeking() {
	if (!query().has('peek')) return false;
	try {
		return Boolean(import.meta.env?.DEV) || tabVault.getItem(PEEK) === '1';
	} catch {
		return false;
	}
}
