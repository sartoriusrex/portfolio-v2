// The holidays of Ye Olde Shoppe, by the visitor's own calendar: the big US ones (everything is
// 15% off) and the Swiss ones (issue #123). Each of them has something special on the shelf
// (SPECIALS in shop.js), from two days before until it is over.

/** The nth (or, with -1, the last) given weekday of a month. month: 1-12, weekday: 0 = Sunday. */
function nth(year, month, weekday, n) {
	if (n < 0) {
		const last = new Date(year, month, 0);
		return last.getDate() - ((last.getDay() - weekday + 7) % 7);
	}
	return 1 + ((weekday - new Date(year, month - 1, 1).getDay() + 7) % 7) + (n - 1) * 7;
}

/** Easter Sunday: the Sunday after the first full moon of spring (the "anonymous" algorithm). @returns {[number, number]} month (1-12), day */
export function easter(/** @type {number} */ y) {
	const a = y % 19, b = Math.floor(y / 100), c = y % 100;
	const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
	const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
	const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
	return [Math.floor(n / 31), (n % 31) + 1];
}

/** @typedef {{ id: string, name: string, country: 'us' | 'ch', year: number, from: Date, to: Date }} Holiday */
/** All holidays of a year, first and last day included. New Year's Eve belongs to the year that is about to start. @returns {Holiday[]} */
export function holidays(/** @type {number} */ y) {
	const [em, ed] = easter(y);
	const thanks = nth(y, 11, 4, 4);
	const day = (m, d) => new Date(y, m - 1, d);
	const spring = (/** @type {number} */ n) => day(em, ed + n);
	/** @type {[string, string, 'us' | 'ch', Date, Date?][]} */
	const list = [
		['newyear', 'New Year’s', 'us', day(1, 0), day(1, 1)],
		['berchtold', 'Berchtold’s Day', 'ch', day(1, 1), day(1, 2)],
		['mlk', 'Martin Luther King Jr. Day', 'us', day(1, nth(y, 1, 1, 3))],
		['presidents', 'Presidents’ Day', 'us', day(2, nth(y, 2, 1, 3))],
		['easter', 'Easter', 'ch', spring(-2), spring(1)],
		['ascension', 'Ascension Day', 'ch', spring(39)],
		['whit', 'Whit Monday', 'ch', spring(50)],
		['memorial', 'Memorial Day', 'us', day(5, nth(y, 5, 1, -1))],
		['juneteenth', 'Juneteenth', 'us', day(6, 19)],
		['july4', 'the Fourth of July', 'us', day(7, 4)],
		['national', 'Swiss National Day', 'ch', day(8, 1)],
		['labor', 'Labor Day', 'us', day(9, nth(y, 9, 1, 1))],
		['halloween', 'Halloween', 'us', day(10, 31)],
		['veterans', 'Veterans Day', 'us', day(11, 11)],
		['thanksgiving', 'Thanksgiving', 'us', day(11, thanks)],
		['blackfriday', 'Black Friday', 'us', day(11, thanks + 1)],
		['nicholas', 'St. Nicholas Day', 'ch', day(12, 6)],
		['christmas', 'Christmas', 'us', day(12, 24), day(12, 25)],
		['stephen', 'St. Stephen’s Day', 'ch', day(12, 25), day(12, 26)],
	];
	return list.map(([id, name, country, from, to = from]) => ({ id, name, country, year: y, from, to }));
}

/** Holidays on this date, or up to `before` days ahead of it. @returns {Holiday[]} */
export function holidaysAt(date = new Date(), before = 0) {
	const [y, m, d] = [date.getFullYear(), date.getMonth(), date.getDate()];
	const day = new Date(y, m, d).getTime();
	const soon = new Date(y, m, d + before).getTime();
	return [...holidays(y), ...holidays(y + 1)].filter((h) => h.from.getTime() <= soon && h.to.getTime() >= day);
}

/** The US holiday on this date (the sale), or ''. @param {Date} [date] */
export const holiday = (date) => holidaysAt(date).find((h) => h.country === 'us')?.name ?? '';
