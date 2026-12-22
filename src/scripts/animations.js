import { gsap } from 'gsap';
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(MotionPathPlugin);

// Animate Dennis Mai on start, fade in to color\
export function animateLogo() {
    gsap.from('#logo path', {
        duration: 1.5,
        attr: {
            fill: '#222222'
        },
        ease: "back.inOut(1.7)"
    });
}

// Animations for star on cat dialogue

// Paused until Cat Facts opens; hero.js restarts it on every open so the star
// bursts each time (it used to play once, at page load, while the box was hidden).
const starTL = gsap.timeline({ paused: true });
const star = document.getElementById('pink-star');
const starSpin = document.getElementById('pink-star-spin');

// The star grows with a CSS scale and turns 45° inside its own SVG. Its path is
// drawn already turned by 45° (see star-background.svg), so the turn runs from
// -45° to 0° around the viewBox center and the star comes to rest with no
// rotation at all. Same picture as rotating the whole <svg> by 45°, but a big
// rotated star makes Firefox re-render it every frame while anything else in
// the box moves.
// Only the home page has the star; every other page that loads this file gets an
// empty timeline (GSAP warns in the console about missing targets).
if (star && starSpin) {
    starTL.to(star, {
        duration: .5,
        scale: 3,
        ease: 'none',
    }).fromTo(starSpin, {
        rotation: -45,
        svgOrigin: '52.1 52.95',
    }, {
        duration: .5,
        rotation: 0,
        svgOrigin: '52.1 52.95',
        ease: 'none',
    }, 0);
}
export const starAnimation = starTL;


// Animations for cats -- export function to apply to a random cat on each click
// Cat swirls in, then dialog box opens, and then text displays;

const talkBox = document.querySelector('#cat-dialog');
const talkDialog = document.querySelector('.container--talk-box-text');

let catTL;

export const animateCat = function (cat) {
    // A fresh timeline per open, instead of appending to one shared timeline
    // that grows by three tweens on every open and every "No?".
    catTL?.kill();
    catTL = gsap.timeline().fromTo(cat, {
        scale: 0,
        rotate: -360,
    }, {
        duration: .75,
        scale: .4,
        rotate: 360,
        ease: 'power4.out',
        delay: .5,
    }).to(talkBox, {
        duration: .25,
        scale: 1,
        ease: 'none',
    },
        ">-.25"
    ).to(talkDialog, {
        duration: .25,
        scale: 1,
        ease: 'none',
    });
    return catTL;
}

const bunnyCatTL = gsap.timeline({ repeat: -1 });
const bunnyCat = document.querySelector('#cat-bunny');
const foot4 = document.querySelector('#foot4');
const foot3 = document.querySelector('#foot3');
const foot2 = document.querySelector('#foot2');
const foot1 = document.querySelector('#foot1');
const tail = document.querySelector('#tail');

export const animateBunny = function () {
    return bunnyCatTL
        .addLabel('theWalk')
        .fromTo(bunnyCat, {
            translateX: '-5rem',
        }, {
            translateX: '10rem',
            translateY: '-5rem',
            ease: 'none',
            duration: 1,
        })
        .to(bunnyCat, {
            rotateY: '180deg',
            duration: .1,
        })
        .to(bunnyCat, {
            translateX: '-5rem',
            duration: 2,
        })
        .to(bunnyCat, {
            translateY: '0rem',
            duration: 1,
        })
        .to(bunnyCat, {
            rotateY: '0deg',
            duration: .1,
        })
        .to(bunnyCat, {
            translateX: '5rem',
            duration: 1,
        })
        .to(bunnyCat, {
            rotateY: '180deg',
            duration: .1,
        })
        .to(bunnyCat, {
            translateX: '-5rem',
            duration: .5,
        })
        .to(bunnyCat, {
            rotateY: '0deg',
            duration: .2,
        })
        .to(foot4, {
            motionPath: {
                path: '#traj4',
                align: "self"
            },
            duration: .5,
            ease: "power1.out",
            repeat: 11
        }, 'theWalk')
        .to(foot3, {
            motionPath: {
                path: '#traj3',
                align: "self"
            },
            duration: .5,
            ease: "power1.out",
            repeat: 11,
            delay: .1
        }, 'theWalk')
        .to(foot2, {
            motionPath: {
                path: '#traj2',
                align: "self"
            },
            duration: .5,
            ease: "power1.out",
            repeat: 11,
            delay: .2
        }, 'theWalk')
        .to(foot1, {
            motionPath: {
                path: '#traj1',
                align: "self",
            },
            duration: .5,
            ease: "power1.out",
            repeat: 11,
            delay: .3
        }, 'theWalk')
        .to(tail, {
            motionPath: {
                path: '#trajTail',
                align: 'self'
            },
            duration: 1,
            repeat: 6,
            ease: "none",
        }, 'theWalk')
}

// Animating the about this place paragraph drop bounces
const pDrop1 = gsap.timeline();
const pDrop2 = gsap.timeline();
const pDrop3 = gsap.timeline();

const aboutP1 = document.querySelector('#my-corner');
const aboutP2 = document.querySelector('#explore');
const aboutP3 = document.querySelector('#hope');

export const animatePDrop = function () {
    pDrop1.fromTo(aboutP1, {
        rotate: 10,
        translateX: '1rem',
    }, {
        rotate: -1,
        translateX: '.5rem',
        ease: "bounce.out",
        duration: 1.1,
    });

    pDrop2.fromTo(aboutP2, {
        rotate: -7,
        translateX: '1rem',
    }, {
        rotate: 1.3,
        translateX: '-.1rem',
        ease: "bounce.out",
        duration: 1,
    });

    pDrop3.fromTo(aboutP3, {
        rotate: 8,
        translateX: '1rem',
    }, {
        rotate: -1.1,
        translateX: '.2rem',
        ease: "bounce.out",
        duration: 1.2,
    });
}

export const fallingParagraphs = function () {
    return (
        document.addEventListener("DOMContentLoaded", function () {
            /*
                If there's the intersection observer (all browsers except ie) then we use that to check the window.
            */
            if (aboutP1) {

                if ("IntersectionObserver" in window) {
                    // Callback just calls animateDrop and unobserves after it's called.
                    let cb = function (entries) {
                        entries.forEach(function (entry) {
                            if (entry.isIntersecting) {
                                animatePDrop();
                                observer.unobserve(entry.target);
                            }
                        })
                    }

                    // Make sure we're about 150px into the window to animate
                    let opts = {
                        rootMargin: '0px 0px 0px 0px',
                    }

                    let observer = new IntersectionObserver(cb, opts);
                    observer.observe(aboutP3);
                } else {
                    /*
                        Polyfill for intersection Observer.
                        We have to listen and remove events using setTimeout and measure the top of the object to the window.
                        We also have to listen to orientation changes and resize events.
                    */

                    let ieTimout;

                    function ieIOanimation() {
                        if (ieTimout) clearTimeout(ieTimout);

                        ieTimout = setTimeout(function () {
                            let animated = false;
                            if (aboutP3.offsetTop < (window.innerHeight + window.pageYOffset)) {
                                animatePDrop();
                                animated = true;
                            }

                            if (animated) {
                                document.removeEventListener("scroll", ieIOanimation);
                                window.removeEventListener("resize", ieIOanimation);
                                window.removeEventListener("orientationChange", ieIOanimation);
                            }
                        }, 20);
                    }

                    document.addEventListener("scroll", ieIOanimation);
                    window.addEventListener("resize", ieIOanimation);
                    window.addEventListener("orientationChange", ieIOanimation);
                }
            }
        })
    )
}

// whole egg
const eggHatcher = document.querySelector('#egg-hatcher');

// shell pieces (not bottom)
const topShell = document.querySelectorAll('#shell path:not(#shell-bottom');
const shellObject = {};

let topShellPieces = Array.from(topShell).filter(piece => piece.id.slice(0, 1) !== "p");

topShellPieces.forEach((piece, idx) => shellObject[idx] = piece);

// entire chick
const chick = document.querySelector('#chick');

const leftEar = document.querySelector('#leftEar');
const rightEar = document.querySelector('#rightEar');

const eyeLidLeft = document.querySelector('#eyelidLeft');
const eyeLidRight = document.querySelector('#eyelidRight');

const shellOptions = {
    duration: .05,
    ease: 'none',
    attr: {
        stroke: "#DE38C8",
    }
}
const shellOptions2 = { ...shellOptions, ...{ delay: -.5 } };

const emailLink = document.querySelector('#email-link');

function showEmail() {
    emailLink.classList.add('shown');
}

const eggTL = gsap.timeline({
    paused: true,
    onComplete: showEmail
});

function returnPathOption(pathId) {
    let durationLow = Math.floor(Math.random() * .2) + .7;
    let durationMid = Math.floor(Math.random() * .2) + .9;
    let durationHigh = Math.floor(Math.random() * .2) + 1.1;
    let delay = Math.random() * 0.025;
    let duration;

    if (pathId.slice(0, 3) === "low") {
        duration = durationLow;
    } else if (pathId.slice(0, 3) === "mid") {
        duration = durationMid;
    } else {
        duration = durationHigh;
    }

    return {
        motionPath: {
            path: `#p${pathId}`,
            autoRotate: true,
            align: "self",
        },
        scale: 0.9,
        duration: duration,
        ease: "bounce.out",
        delay: delay,
    }
}

const pathOptions = {}
topShellPieces.forEach((piece, idx) => {
    pathOptions[idx] = returnPathOption(piece.id);;
})

export const animateEgg = function () {
    return eggTL
        .addLabel('start')
        .to(chick, {
            scale: 0,
            duration: .001
        }, 'start')
        .to(eyeLidLeft,
            {
                scale: 0,
                duration: .001
            }, 'start')
        .to(eyeLidRight,
            {
                scale: 0,
                duration: .001
            }, 'start')
        .to(eggHatcher, {
            delay: .1,
            translateX: 0,
            duration: 1.2,
            ease: 'bounce.out',
        })
        .addLabel("shake")
        .to(eggHatcher, {
            delay: -1.1,
            scale: 1,
            ease: 'none',
            duration: .2,
        }).fromTo(
            eggHatcher,
            { rotate: "3deg" },
            {
                rotate: "-3deg",
                duration: .1,
                ease: 'none',
                repeat: 3
            },
            "shake"
        )
        .to(eggHatcher, { rotate: "0deg", duration: .1 })
        .to(shellObject[0], shellOptions, "shake+=.5") // we crack the egg
        .to(shellObject[1], shellOptions2)
        .to(shellObject[2], shellOptions2)
        .to(shellObject[3], shellOptions)
        .to(shellObject[4], shellOptions2)
        .to(shellObject[5], shellOptions)
        .to(shellObject[6], shellOptions)
        .to(shellObject[7], shellOptions)
        .to(shellObject[8], shellOptions)
        .to(shellObject[9], shellOptions)
        .to(shellObject[10], shellOptions)
        .to(shellObject[11], shellOptions)
        .to(shellObject[12], shellOptions)
        .to(shellObject[13], shellOptions)
        .to(shellObject[14], shellOptions)
        .addLabel("explode") // the egg explodes
        .to(shellObject[0], pathOptions[0], "explode")
        .to(shellObject[1], pathOptions[1], "explode")
        .to(shellObject[2], pathOptions[2], "explode")
        .to(shellObject[3], pathOptions[3], "explode")
        .to(shellObject[4], pathOptions[4], "explode")
        .to(shellObject[5], pathOptions[5], "explode")
        .to(shellObject[6], pathOptions[6], "explode")
        .to(shellObject[7], pathOptions[7], "explode")
        .to(shellObject[8], pathOptions[8], "explode")
        .to(shellObject[9], pathOptions[9], "explode")
        .to(shellObject[10], pathOptions[10], "explode")
        .to(shellObject[11], pathOptions[11], "explode")
        .to(shellObject[12], pathOptions[12], "explode")
        .to(shellObject[13], pathOptions[13], "explode")
        .to(shellObject[14], pathOptions[14], "explode")
        .addLabel("appear")
        .to(chick, {
            motionPath: {
                path: '#chickPath',
                align: 'self',
                offsetX: 150,
            },
            transformOrigin: "top",
            scale: .23,
            ease: 'power1.in',
            duration: .2,
            delay: -.1
        }, "explode")
        .addLabel('wiggleEars')
        .fromTo(leftEar,
            { skewX: 0 },
            {
                duration: .1,
                ease: 'none',
                skewX: '2deg',
                repeat: 2
            },
            'wiggleEars')
        .to(leftEar,
            {
                skewX: 0,
                duration: .1
            })
        .fromTo(rightEar,
            { skewX: 0 },
            {
                duration: .1,
                ease: 'none',
                skewX: '-2deg',
                repeat: 2
            },
            'wiggleEars')
        .to(rightEar,
            {
                skewX: 0,
                duration: .1,
                delay: -.1
            })
        .to('#eyelashes', {
            scale: 0,
            duration: 0.001
        })
        .fromTo(eyeLidLeft,
            { scale: 1 },
            {
                scale: 0,
                duration: .3,
                transformOrigin: 'top',
                repeat: 1
            }, 'wiggleEars')
        .fromTo(eyeLidRight,
            { scale: 1 },
            {
                scale: 0,
                duration: .3,
                transformOrigin: 'top',
                repeat: 1
            }, 'wiggleEars')
        .to('#eyelashes', {
            scale: 1,
            duration: 0.001,
            delay: -.1
        }).play()
}

export const fourZeroFour = Array.from(document.querySelectorAll('.container--404svg svg'));

const numbersStart = {
    translateY: '-4rem',
    duration: 2,
    ease: 'power2.out'
}

const numbersEnd = {
    ...numbersStart,
    ...{ translateY: '0' }
}

const fourZeroFourShadow = document.querySelector('.container--404shadow svg');

const fourZeroFourAnimation = gsap.timeline({ repeat: -1 });

export const animate404 = function () {
    return (
        fourZeroFourAnimation
            .addLabel('start')
            .to(fourZeroFourShadow, {
                translateY: '-1rem',
                duration: 2.5,
                ease: 'power2.out',
            })
            .to(fourZeroFourShadow, {
                translateY: '0rem',
                duration: 2.5,
                ease: 'power2.out'
            })
            .to(fourZeroFour[0], numbersStart, 'start')
            .to(fourZeroFour[0], numbersEnd, 'start+=2')
            .to(fourZeroFour[1], numbersStart, 'start+=.5')
            .to(fourZeroFour[1], numbersEnd, 'start+=2.5')
            .to(fourZeroFour[2], numbersStart, 'start+=1')
            .to(fourZeroFour[2], numbersEnd, 'start+=3')

    )
}

const numbersAnimations = fourZeroFour.map(num =>
    gsap.timeline().to(num, {
        rotateY: 1080,
        duration: 1
    })
)

export const playNum = function (i) {
    numbersAnimations[i].progress(0)
}

// Endless loops (the walking bunny, the bouncing 404) stop when motion is off.
const loops = [bunnyCatTL, fourZeroFourAnimation];
function syncLoops() {
    const off = document.documentElement.classList.contains('motion-off');
    loops.forEach((timeline) => (off ? timeline.pause() : timeline.resume()));
}
syncLoops();
document.addEventListener('motionchange', syncLoops);
