import { enableScroll, disableScroll } from './enableDisableScrolling';

const burgerButton = document.getElementsByClassName('button--burger-menu')[0];
const burgerMenu = document.getElementsByClassName('ul--burger-menu')[0];

function toggleBurger() {
    let burgerValue = burgerButton.getAttribute('data-burger');

    if (burgerValue === 'closed') {
        burgerButton.setAttribute('data-burger', 'open');
        burgerButton.setAttribute('aria-expanded', true);
        burgerMenu.setAttribute('data-burger', 'open');
        disableScroll();
    } else {
        burgerButton.setAttribute('data-burger', 'closed');
        burgerButton.setAttribute('aria-expanded', false);
        burgerMenu.setAttribute('data-burger', 'closed');
        enableScroll();
    }

}

const burgerElements = document.querySelectorAll('[data-burger]');

// (The switches at the bottom of the menu leave it open.)
burgerElements.forEach(el => el.addEventListener('click', (e) => e.target.closest('.switches') || toggleBurger()));

// Escape closes the open menu and returns focus to the menu button.
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && burgerButton.getAttribute('data-burger') === 'open') {
        toggleBurger();
        burgerButton.focus();
    }
});
