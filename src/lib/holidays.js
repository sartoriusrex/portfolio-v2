// The big US holidays, for the sale at Ye Olde Shoppe. By the visitor's own calendar.

/** The nth (or, with -1, the last) given weekday of a month. month: 1-12, weekday: 0 = Sunday. */
function nth(year, month, weekday, n) {
	if (n < 0) {
		const last = new Date(year, month, 0);
		return last.getDate() - ((last.getDay() - weekday + 7) % 7);
	}
	return 1 + ((weekday - new Date(year, month - 1, 1).getDay() + 7) % 7) + (n - 1) * 7;
}

/** The holiday on this date, or ''. @param {Date} [date] */
export function holiday(date = new Date()) {
	const [y, m, d] = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
	const thanks = nth(y, 11, 4, 4);
	/** @type {[string, number, number][]} */
	const days = [
		['New Year’s', 1, 1],
		['Martin Luther King Jr. Day', 1, nth(y, 1, 1, 3)],
		['Presidents’ Day', 2, nth(y, 2, 1, 3)],
		['Memorial Day', 5, nth(y, 5, 1, -1)],
		['Juneteenth', 6, 19],
		['the Fourth of July', 7, 4],
		['Labor Day', 9, nth(y, 9, 1, 1)],
		['Halloween', 10, 31],
		['Veterans Day', 11, 11],
		['Thanksgiving', 11, thanks],
		['Black Friday', 11, thanks + 1],
		['Christmas', 12, 24],
		['Christmas', 12, 25],
		['New Year’s', 12, 31],
	];
	return days.find(([, month, day]) => month === m && day === d)?.[0] ?? '';
}
