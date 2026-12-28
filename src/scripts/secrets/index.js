// Cheat codes and Clipford: every page. The random surprises (ambient.js)
// are Roll-pages only and are imported by the Roll layout.
// Site-wide secrets, loaded on every page (main site and Roll pages).
import './pad-codes.js';
import './paperclip.js';
import './cheats.js';
import './deus-hud.js';
import './olympus.js';
import './hints.js';
import './mushroom.js';
import './type-box.js';
import { hasD20 } from '../../lib/d20.js';
import { allBalls, dragonWaits } from '../../lib/balls.js';
import { carries } from '../../lib/inventory.js';
import { gotLost } from './fx.js';

// The golden d20: only fetched for those who have won it.
if (hasD20()) import('./smart-roll.js').catch(gotLost);
// All seven dragon balls, and no wish yet: he comes back on every page until there is one.
// ?dragon in the address, for testing: he comes right away, whatever was wished for before.
if (new URLSearchParams(location.search).has('dragon')) allBalls();
// The Walk-person from Ye Olde Shoppe: plays a tape now and then.
if (carries('walk')) import('./walk-person.js').then(({ walkPerson }) => walkPerson(), gotLost);
if (dragonWaits()) import('./scenes/dragon.js').then(({ dragon }) => dragon(1500), gotLost);
