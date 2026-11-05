// Real photos of each trail from Wikimedia Commons, cropped to 16:10 (354×221pt @3x). Most licenses
// (CC BY / CC BY-SA) require crediting the photographer wherever the photo is shown, e.g. on the trail page.
import type { ImageSourcePropType } from 'react-native';

export type PhotoCredit = { author: string; license: string; source: string };

export const TRAIL_PHOTOS: Record<string, { image: ImageSourcePropType; credit: PhotoCredit }> = {
  'coyote-hills': {
    image: require('../../assets/images/photos/coyote-hills.jpg'),
    credit: { author: "Poshotenk", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Spring_at_Coyote_Hills_Regional_Park.jpg" },
  },
  'crissy-field': {
    image: require('../../assets/images/photos/crissy-field.jpg'),
    credit: { author: "Rhododendrites", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Crissy_Field_Marsh_(16860p).jpg" },
  },
  'jewel-lake': {
    image: require('../../assets/images/photos/jewel-lake.jpg'),
    credit: { author: "Chickmarkley", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Jewel_Lake_Tilden_Park.jpg" },
  },
  'lake-chabot': {
    image: require('../../assets/images/photos/lake-chabot.jpg'),
    credit: { author: "Oleg Alexandrov", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Lake_Chabot_Regional_Park_6.jpg" },
  },
  'lands-end': {
    image: require('../../assets/images/photos/lands-end.jpg'),
    credit: { author: "Another Believer", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Lands_End_Park,_coastal_trail,_SF.jpg" },
  },
  'muir-woods': {
    image: require('../../assets/images/photos/muir-woods.jpg'),
    credit: { author: "Sarbjit Bahga", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Muir_Woods_National_Monument_7.jpg" },
  },
  'nimitz-way': {
    image: require('../../assets/images/photos/nimitz-way.jpg'),
    credit: { author: "Ijon", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Nimitz_Way_trail_69.JPG" },
  },
  'point-pinole': {
    image: require('../../assets/images/photos/point-pinole.jpg'),
    credit: { author: "Aemilianius", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Sunrise-San_Pablo_Bay.jpg" },
  },
  'quarry-lakes': {
    image: require('../../assets/images/photos/quarry-lakes.jpg'),
    credit: { author: "sfbaywalk from Oakland, Cal", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Quarry_Lakes_(5003082542).jpg" },
  },
  'verna-dunshee': {
    image: require('../../assets/images/photos/verna-dunshee.jpg'),
    credit: { author: "Chris Rycroft from Madison, Wisconsin, United States", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Panorama_looking_south_toward_San_Francisco,_from_the_East_Peak_of_Mount_Tamalpais_-_Flickr_-_chris.rycroft.jpg" },
  },
};

/**
 * More real photos of each trail from Wikimedia Commons (4:3, 900×675), shown in the trail page's photo
 * strip after the main photo. Trails without extras show no strip. Credits shown in the photo viewer.
 */
export const TRAIL_GALLERY: Record<string, { image: ImageSourcePropType; credit: PhotoCredit }[]> = {
  'jewel-lake': [
    { image: require('../../assets/images/photos/jewel-lake-2.jpg'), credit: { author: 'John Rusk', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:P20151231-0006%E2%80%94Jewel_Lake%E2%80%94Tilden_Nature_Area_(23812837900).jpg' } },
    { image: require('../../assets/images/photos/jewel-lake-3.jpg'), credit: { author: 'Mxiong3141', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Jewel_Lake.jpg' } },
  ],
  'crissy-field': [
    { image: require('../../assets/images/photos/crissy-field-2.jpg'), credit: { author: 'JKehoe_Photos', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Camissonia_at_CrissyField_SF_2121w_(19514466278).jpg' } },
    { image: require('../../assets/images/photos/crissy-field-3.jpg'), credit: { author: 'Gregory Varnum', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Crissy_Field_-_March_2018_(1436).jpg' } },
    { image: require('../../assets/images/photos/crissy-field-4.jpg'), credit: { author: 'Kritzolina', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Coast_Guard_station_at_Crissy_Field.jpg' } },
    { image: require('../../assets/images/photos/crissy-field-5.jpg'), credit: { author: 'Alex Sirac', license: 'CC BY 4.0', source: 'https://commons.wikimedia.org/wiki/File:California_Coast_Trail_views_in_San_francisco_9.jpg' } },
  ],
  'lands-end': [
    { image: require('../../assets/images/photos/lands-end-2.jpg'), credit: { author: 'Eduardo Manchon', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Camino_del_Mar_-_panoramio.jpg' } },
    { image: require('../../assets/images/photos/lands-end-3.jpg'), credit: { author: 'Sharon Mollerus', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Cypress_Trees,_Land%27s_End,_San_Francisco_(8644466822).jpg' } },
    { image: require('../../assets/images/photos/lands-end-4.jpg'), credit: { author: 'Amy Maloon', license: 'CC BY 3.0', source: 'https://commons.wikimedia.org/wiki/File:Cliff_overlooking_beach_by_Eagle_point_labyrinth_-_panoramio.jpg' } },
    { image: require('../../assets/images/photos/lands-end-5.jpg'), credit: { author: 'Avalon418', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Descriptive_title.JPG' } },
  ],
  'lake-chabot': [
    { image: require('../../assets/images/photos/lake-chabot-2.jpg'), credit: { author: 'Lights and freedom', license: 'CC0', source: 'https://commons.wikimedia.org/wiki/File:Lake_Chabot_Regional_Park_near_marina.jpg' } },
    { image: require('../../assets/images/photos/lake-chabot-3.jpg'), credit: { author: 'EastshoreEmpire', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Anthony_Chabot_Family_Campground_view_of_Lake_Chabot.jpg' } },
    { image: require('../../assets/images/photos/lake-chabot-4.jpg'), credit: { author: 'Mercurywoodrose', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Lakechabotfromsanleandro.jpg' } },
  ],
  'muir-woods': [
    { image: require('../../assets/images/photos/muir-woods-3.jpg'), credit: { author: 'Almondox', license: 'CC BY 3.0', source: 'https://commons.wikimedia.org/wiki/File:Marin_County,_CA,_USA_-_panoramio_(55).jpg' } },
    { image: require('../../assets/images/photos/muir-woods-4.jpg'), credit: { author: 'PeteBobb', license: 'CC BY-SA 3.0', source: 'https://commons.wikimedia.org/wiki/File:Fern_under_Redwood_MG_2640.jpg' } },
  ],
  'coyote-hills': [
    { image: require('../../assets/images/photos/coyote-hills-2.jpg'), credit: { author: 'Suiren2022', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Coyote_Hills_Regional_Park_-_trail_on_slough.jpg' } },
    { image: require('../../assets/images/photos/coyote-hills-3.jpg'), credit: { author: 'Isnapper', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Coyote_hills_park_2.jpg' } },
    { image: require('../../assets/images/photos/coyote-hills-4.jpg'), credit: { author: 'Suiren2022', license: 'CC BY-SA 4.0', source: 'https://commons.wikimedia.org/wiki/File:Coyote_Hills_Regional_Park_-_bulletin.jpg' } },
    { image: require('../../assets/images/photos/coyote-hills-5.jpg'), credit: { author: 'Pussreboots', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Coyote_Hills_(Alameda_County).jpg' } },
  ],
  'quarry-lakes': [
    { image: require('../../assets/images/photos/quarry-lakes-2.jpg'), credit: { author: 'sfbaywalk', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Quarry_Lakes_(5002458451).jpg' } },
    { image: require('../../assets/images/photos/quarry-lakes-3.jpg'), credit: { author: 'sfbaywalk', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:Quarry_Lakes_(5002468391).jpg' } },
    { image: require('../../assets/images/photos/quarry-lakes-4.jpg'), credit: { author: 'bluesbby', license: 'CC BY 2.0', source: 'https://commons.wikimedia.org/wiki/File:A_sun_rising_(24411335287).jpg' } },
  ],
};

/** The main photo first, then the extras. */
export function trailPhotos(trailId: string) {
  return [TRAIL_PHOTOS[trailId], ...(TRAIL_GALLERY[trailId] ?? [])].filter(Boolean);
}
