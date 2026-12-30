// Cheat codes and Clipford: every page. The random surprises (ambient.js)
// are Roll-pages only and are imported by the Roll layout.
// Site-wide secrets, loaded on every page (main site and Roll pages).
import { testing } from '../../lib/testing.js';
import './pad-codes.js';
import './paperclip.js';
import './cheats.js';
import './deus-hud.js';
import './olympus.js';
import './caught.js';
import './hints.js';
import './mushroom.js';
import './type-box.js';
import { hasD20 } from '../../lib/d20.js';
import { allBalls, dragonWaits } from '../../lib/balls.js';
import { carries } from '../../lib/inventory.js';
import { sparkLeft } from '../../lib/shop.js';
import { gotLost } from './fx.js';

// The golden d20: only fetched for those who have won it.
if (hasD20()) import('./smart-roll.js').catch(gotLost);
// All seven dragon balls, and no wish yet: he comes back on every page until there is one.
// ?dragon in the address, for testing: he comes right away, whatever was wished for before.
if (testing('dragon') !== null) allBalls();
// The Walk-person from Ye Olde Shoppe: plays a tape now and then.
if (carries('walk')) import('./walk-person.js').then(({ walkPerson }) => walkPerson(), gotLost);
// The sparkler from the Fourth of July goes on burning on the next page.
if (sparkLeft()) import('./sparkler.js').then(({ sparkler }) => sparkler(), gotLost);
if (dragonWaits()) import('./scenes/dragon.js').then(({ dragon }) => dragon(1500), gotLost);
