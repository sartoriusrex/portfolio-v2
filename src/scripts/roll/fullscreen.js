// Browsers only allow full screen right after a click, tap or key press,
// so call this from inside such a handler. Fails quietly (iPhone Safari
// only supports it for videos; the visitor may also have said no).
export function goFullscreen(el = document.documentElement) {
	if (document.fullscreenElement || document.webkitFullscreenElement) return;
	const request = el.requestFullscreen || el.webkitRequestFullscreen;
	if (!request) return;
	try {
		const p = request.call(el, { navigationUI: 'hide' });
		if (p && p.catch) p.catch((err) => console.debug('fullscreen refused:', err));
	} catch {}
}
