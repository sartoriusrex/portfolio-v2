import { ballButton } from './secrets/ball.js';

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

/** The seven-star dragon ball comes out of the egg too, and rolls slowly away. */
function rollBall() {
    const ball = ballButton(7);
    if (!ball) return;
    const spot = document.createElement('span');
    spot.className = 'ball-spot';
    spot.append(ball);
    eggHatcherContainer.append(spot);
    const far = Math.min(300, eggHatcherContainer.clientWidth / 2 - 34);
    spot.style.transform = `translateX(${far}px)`;
    if (document.documentElement.classList.contains('motion-off')) return;
    const roll = { duration: 9000, delay: 600, easing: 'cubic-bezier(0.3, 0.1, 0.4, 1)', fill: 'backwards' };
    spot.animate([{ transform: 'none', opacity: 0 }, { opacity: 1, offset: 0.04 }, { transform: `translateX(${far}px)`, opacity: 1 }], roll);
    // As many turns as a ball of 12 px needs for that way.
    ball.querySelector('.d-ball__ball').animate([{ rotate: '0deg' }, { rotate: `${Math.round((far / (12 * Math.PI)) * 360)}deg` }], roll);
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
        ({ animateEgg }) => animateEgg(), // done when the egg has hatched
        () => emailLink.classList.add('shown'), // no egg, but still the way to write
    ).then(rollBall);

    emailLink.href = `mailto:dmai.developer@gmail.com?subject=i-chose-${selected.value}`;
});
