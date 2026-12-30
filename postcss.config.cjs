module.exports = {
	plugins: [
		require('postcss-preset-env'),
		require('postcss-pxtorem'),
		require('./scripts/postcss-font-fallback.cjs'),
	],
};
