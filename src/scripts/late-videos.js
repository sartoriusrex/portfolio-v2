// Videos with data-late are fetched when the visitor scrolls near them. From then
// on they are normal looping videos, which site.js stops when motion is off.
const near = new IntersectionObserver(
	(entries) => {
		for (const { isIntersecting, target } of entries) {
			if (!isIntersecting || !(target instanceof HTMLVideoElement)) continue;
			near.unobserve(target);
			target.autoplay = true;
			// Stopped, it still shows its first picture.
			if (document.documentElement.classList.contains('motion-off')) target.pause();
			else target.play().catch(() => {});
		}
	},
	{ rootMargin: '400px' },
);
document.querySelectorAll('video[data-late]').forEach((video) => near.observe(video));
