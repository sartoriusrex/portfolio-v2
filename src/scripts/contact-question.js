import { animateEgg } from './animations';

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

submitBtn.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();

    const selected = document.querySelector('input[name="answer"]:checked');

    formEl.classList.add('hidden');
    eggHatcherContainer.classList.add('shown');

    // Wait a frame so the egg's container has its final layout before measuring.
    requestAnimationFrame(scrollEggIntoView);
    animateEgg();

    emailLink.href = `mailto:dmai.developer@gmail.com?subject=i-chose-${selected.value}`;
});
