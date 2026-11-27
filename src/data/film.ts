export type FilmPhoto = {
  number: number
  file: string
  title: string
  width: number
  height: number
}

function photo(number: number, file: string, title: string, width: number, height: number): FilmPhoto {
  return { number, file: `/images/${String(number).padStart(2, '0')}_${file}.jpg`, title, width, height }
}

const photos = {
  1: photo(1, 'exterior_cover', 'Daylight arrival', 2000, 1349),
  2: photo(2, 'dining_room', 'Dining patio framed in stone', 1600, 1958),
  3: photo(3, 'dining_table', 'Dining table beneath the timber ceiling', 1600, 1900),
  4: photo(4, 'dining_garden_patio', 'Under the timber canopy', 1600, 1074),
  5: photo(5, 'kitchen', 'Skylit kitchen', 1600, 1910),
  6: photo(6, 'living_room_sofa', 'Living lounge and garden view', 1600, 1123),
  7: photo(7, 'living_room', 'Open living room', 1600, 1798),
  8: photo(8, 'bedroom_a', 'Garden suite', 1600, 1510),
  9: photo(9, 'bedroom_b', 'Guest bedroom', 1600, 1959),
  10: photo(10, 'bathroom_a', 'Stone bathroom', 1600, 1883),
  11: photo(11, 'bathroom_sink', 'Tall mirror and vanity', 1600, 2158),
  12: photo(12, 'unlabeled_06', 'Hillside profile', 1600, 2409),
  13: photo(13, 'unlabeled_37', 'Light along the stair', 1600, 1954),
  14: photo(14, 'unlabeled_10', 'Olive-tree courtyard', 1600, 1067),
  15: photo(15, 'unlabeled_16', 'Poolside garden steps', 1600, 1695),
  16: photo(16, 'unlabeled_05', 'Stacked stone entry', 1600, 2398),
  17: photo(17, 'unlabeled_17', 'Shaded passage to the pool', 1600, 2022),
  18: photo(18, 'unlabeled_07', 'Terraced garden', 1600, 2405),
  19: photo(19, 'interior_12', 'Pool and covered terrace', 1600, 734),
  20: photo(20, 'interior_26', 'Shaded summer kitchen', 1600, 1879),
  21: photo(21, 'interior_33', 'Garden at the landing', 1600, 1737),
  22: photo(22, 'unlabeled_50', 'Poolside sitting room', 1600, 2033),
  23: photo(23, 'unlabeled_55', 'Window-side double vanity', 1600, 2131),
  24: photo(24, 'unlabeled_56', 'Walk-in stone shower', 1600, 2054),
  25: photo(25, 'unlabeled_67', 'Courtyard colonnade', 1600, 1842),
  26: photo(26, 'unlabeled_71', 'Courtyard at dusk', 1600, 1081),
  27: photo(27, 'unlabeled_75', 'The house at blue hour', 1600, 1321),
  28: photo(28, 'unlabeled_70B', 'Firelight at the pool', 1600, 1802),
  29: photo(29, 'unlabeled_79', 'The illuminated approach', 2000, 1334),
}

export const filmFrames: FilmPhoto[][] = [
  [photos[6]],
  [photos[7], photos[22]],
  [photos[2], photos[3]],
  [photos[4]],
  [photos[20], photos[5]],
  [photos[13], photos[21]],
  [photos[8], photos[9]],
  [photos[10], photos[11]],
  [photos[23], photos[24]],
  [photos[19]],
  [photos[18], photos[25]],
  [photos[17], photos[15]],
  [photos[14]],
  [photos[12], photos[16]],
  [photos[1]],
  [photos[26]],
  [photos[27]],
  [photos[28]],
  [photos[29]],
]

export const pairedFrameTitles: Partial<Record<number, string>> = {
  7: 'Living rooms and terrace',
  2: 'Dining room and patio',
  20: 'Indoor and outdoor kitchens',
  13: 'Stair and upper landing',
  8: 'Garden suite and guest room',
  10: 'Stone bathroom',
  23: 'Vanity and shower',
  18: 'Terraces and colonnade',
  17: 'Passage to the pool',
  12: 'Hillside façade and entry',
}

export const filmChapters = [
  { name: 'Living', frame: 0 },
  { name: 'Dining', frame: 2 },
  { name: 'Kitchen', frame: 4 },
  { name: 'Stair', frame: 5 },
  { name: 'Bedrooms', frame: 6 },
  { name: 'Bath', frame: 7 },
  { name: 'Courtyard', frame: 9 },
  { name: 'Exterior', frame: 11 },
  { name: 'Dusk', frame: 15 },
]
