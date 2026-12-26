// The egg and its animation are only needed once somebody has answered.
const loadAnimations = () => import('./animations');

const emailLink = document.getElementById('email-link');
const submitBtn = document.getElementById('submit-answer');
const formEl = document.querySelector('form');
const eggHatcherContainer = document.querySelector('#container--egg-hatcher');
const eggSvg = eggHatcherContainer.querySelector('svg');

// Scroll so the bottom of the egg drawing sits at the bottom of the screen,
// wherever it ends up on the page.
function scrollEggIntoView() {
    const margin = 16;
    const bottom = eggSvg.getBoundingClientRect().bottom + window.scrollY;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
        top: Math.max(0, bottom - window.innerHeight + margin),
        behavior: smooth ? 'smooth' : 'auto',
    });
}

formEl.addEventListener('change', () => loadAnimations().catch(() => {}), { once: true });

submitBtn.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();

    const selected = document.querySelector('input[name="answer"]:checked');

    formEl.classList.add('hidden');
    eggHatcherContainer.classList.add('shown');

    // Wait a frame so the egg's container has its final layout before measuring.
    requestAnimationFrame(scrollEggIntoView);
    loadAnimations().then(
        ({ animateEgg }) => animateEgg(),
        () => emailLink.classList.add('shown'), // no egg, but still the way to write
    );

    emailLink.href = `mailto:dmai.developer@gmail.com?subject=i-chose-${selected.value}`;
});
