// The three scenes in play order, easiest first. Each painter draws the
// original when given an empty set and the twin when given every diff id.
import { paintMarket, marketDiffs } from './scene-market.js';
import { paintHarbour, harbourDiffs } from './scene-harbour.js';
import { paintGarden, gardenDiffs } from './scene-garden.js';

export const SCENES = [
  {
    id: 'market',
    name: 'Starlight Night Market',
    blurb: 'Lanterns, jars and one very smug cat.',
    paint: paintMarket,
    diffs: marketDiffs,
    parSeconds: 150,
  },
  {
    id: 'harbour',
    name: 'Coral Harbour at Dusk',
    blurb: 'Sails, gulls and a secretive lighthouse.',
    paint: paintHarbour,
    diffs: harbourDiffs,
    parSeconds: 180,
  },
  {
    id: 'garden',
    name: 'The Observatory Garden',
    blurb: 'Ten small changes among stars and roses.',
    paint: paintGarden,
    diffs: gardenDiffs,
    parSeconds: 240,
  },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs.length, 0);
