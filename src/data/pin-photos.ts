// Real photos of trail problems from Wikimedia Commons, standing in for what volunteers photographed at
// their pins on the demo surveys (src/data/submissions.ts). They aren't of the Bay Area trails themselves.
// Most licenses (CC BY / CC BY-SA) require crediting the photographer wherever the photo is shown full size.
import type { ImageRequireSource } from 'react-native';

import type { PhotoCredit } from './trail-photos';

export const PIN_PHOTOS = {
  narrowMakiki: {
    image: require('../../assets/images/pins/narrow-makiki.jpg'),
    credit: { author: 'Daniel Ramirez', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Makiki_Valley_Trail_Hike_-_Narrow_Trail_(6202397477).jpg' },
  },
  narrowChampoeg: {
    image: require('../../assets/images/pins/narrow-champoeg.jpg'),
    credit: { author: 'Rick Obst', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Narrow_trail_in_Champoeg_State_Heritage_Area.jpg' },
  },
  roots: {
    image: require('../../assets/images/pins/roots-donard.jpg'),
    credit: { author: 'Eric Jones', license: 'CC BY-SA 2.0', source: 'https://commons.wikimedia.org/wiki/File:Exposed_tree_roots_on_the_Donard_Trail_-_geograph.org.uk_-_3867181.jpg' },
  },
  uphill: {
    image: require('../../assets/images/pins/uphill-path.jpg'),
    credit: { author: 'Stephen Craven', license: 'CC BY-SA 2.0', source: 'https://commons.wikimedia.org/wiki/File:Really,_it_is_uphill%5E_-_geograph.org.uk_-_1334197.jpg' },
  },
  steepTrack: {
    image: require('../../assets/images/pins/steep-track-penveny.jpg'),
    credit: { author: 'Jim Barton', license: 'CC BY-SA 2.0', source: 'https://commons.wikimedia.org/wiki/File:Steep_track_on_Penveny_-_geograph.org.uk_-_4567710.jpg' },
  },
  hillside: {
    image: require('../../assets/images/pins/hillside-harley-hill.jpg'),
    credit: { author: 'Richard Law', license: 'CC BY-SA 2.0', source: 'https://commons.wikimedia.org/wiki/File:A_steep_track_on_Harley_Hill_-_geograph.org.uk_-_1929247.jpg' },
  },
  looseGravel: {
    image: require('../../assets/images/pins/loose-gravel.jpg'),
    credit: { author: 'Mnalis', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:Fine_(loose)_gravel_path.jpg' },
  },
  gate: {
    image: require('../../assets/images/pins/gate.jpg'),
    credit: { author: 'Michael Patterson', license: 'CC BY-SA 2.0', source: 'https://commons.wikimedia.org/wiki/File:Steep_Track_-_geograph.org.uk_-_190782.jpg' },
  },
} satisfies Record<string, { image: ImageRequireSource; credit: PhotoCredit }>;
