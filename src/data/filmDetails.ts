export type FilmDetail = {
  x: number
  y: number
  title: string
  description: string
}

function detail(x: number, y: number, title: string, description: string): FilmDetail {
  return { x, y, title, description }
}

// Positions are measured from the top-left of each uncropped photograph.
export const filmDetails: Partial<Record<number, FilmDetail[]>> = {
  2: [
    detail(90, 39, 'Rubble-stone pier', 'Irregular stone faces give the garden dining room a deep, textured frame.'),
    detail(40, 27, 'Exposed rafters', 'The timber rafters follow the slope of the pitched roof down toward the garden.'),
    detail(68, 43, 'Woven pendants', 'Open woven shades are hung at different heights above the long table.'),
    detail(31, 58, 'Glazed opening', 'The opening behind the table brings daylight between the stone piers.'),
    detail(55, 68, 'Dining table', 'The long table sits parallel to the edge of the raised dining platform.'),
    detail(50, 87, 'Stone platform edge', 'Large smooth slabs mark the step up from the gravel to the dining room.'),
  ],
  3: [
    detail(26, 15, 'Ceiling rafters', 'Painted timber rafters draw the eye toward the dining table.'),
    detail(33, 50, 'Timber joinery', 'Tall wood panels run continuously along the wall beside the dining area.'),
    detail(63, 53, 'Pendant cluster', 'Rounded pale shades hang low over the tabletop.'),
    detail(81, 47, 'Wall artwork', 'Dark bands in the artwork provide a strong contrast with the pale timber.'),
    detail(69, 71, 'Dining surface', 'The long figured tabletop is framed by upholstered chairs.'),
    detail(53, 91, 'Dining rug', 'A tightly woven rug defines the dining area over the timber floor.'),
  ],
  4: [
    detail(49, 22, 'Central roof ridge', 'The paired roof slopes meet above the axis of the dining table.'),
    detail(20, 42, 'Concealed light', 'Warm perimeter light follows the underside of the timber roof.'),
    detail(55, 59, 'Pendant grouping', 'Five suspended woven lamps bring light close to the dining surface.'),
    detail(10, 68, 'Garden opening', 'The open side frames a view over the hedge toward the hills.'),
    detail(77, 84, 'Outdoor dining chairs', 'Blue woven backs provide a cool accent against the warm stone and timber.'),
    detail(92, 66, 'Serving hatch', 'A wide lit recess opens through the stone wall beside the dining table.'),
  ],
  5: [
    detail(59, 53, 'Samsung Bespoke Smart Refrigerator', 'Integrated matte finish with dual cooling & custom cabinetry alignment.'),
    detail(39, 52, 'Built-in ovens', 'The stacked ovens sit flush with the tall cabinet wall.'),
    detail(45, 20, 'Rectangular skylight', 'A broad ceiling opening directs daylight across the island.'),
    detail(29, 38, 'Linear pendant', 'A narrow suspended light spans the length of the worktop.'),
    detail(47, 65, 'Island cooktop', 'The hob faces the room from the center of the stone island.'),
    detail(76, 82, 'Island joinery', 'Flat timber fronts continue along the base of the work surface.'),
  ],
  6: [
    detail(49, 83, 'Handcrafted Solid Oak Furniture', 'Custom European white oak lounge seating & monolithic dining table.'),
    detail(24, 21, 'Timber ceiling bays', 'Deep, evenly spaced beams define the width of the lounge.'),
    detail(20, 75, 'Low lounge sofa', 'A deep upholstered seat anchors one side of the conversation area.'),
    detail(50, 54, 'Open terrace axis', 'The wide opening keeps the terrace and distant landscape in view from the sofa.'),
    detail(82, 48, 'Draw-back drapery', 'Full-height curtains gather beside the wide terrace opening.'),
    detail(94, 65, 'Media wall', 'The dark media panel and low recess sit within the pale timber wall.'),
  ],
  7: [
    detail(77, 78, 'Handcrafted Solid Oak Furniture', 'Custom European white oak lounge seating & monolithic dining table.'),
    detail(73, 16, 'Exposed timber roof', 'Parallel timber beams continue from the lounge toward the covered terrace.'),
    detail(44, 36, 'Sliding-door track', 'The recessed track spans the wide opening between the lounge and terrace.'),
    detail(60, 52, 'Stone garden wall', 'The rough stone wall gives the outdoor seating area a sheltered edge.'),
    detail(27, 69, 'Terrace seating', 'A cluster of chairs is arranged just beyond the opening to the living room.'),
    detail(34, 91, 'Flush threshold', 'The slim floor track creates a clear seam between the interior and terrace finishes.'),
  ],
  8: [
    detail(12, 58, 'Acoustic Floor-to-Ceiling Glazing', 'Motorized solar shading and natural travertine flooring.'),
    detail(45, 23, 'Exposed ceiling beams', 'Light timber rafters leave the roof structure visible above the bed.'),
    detail(32, 71, 'Window lounge chair', 'A low chair and ottoman face the garden from the side of the room.'),
    detail(76, 62, 'Continuous headboard', 'A timber lining runs along the wall behind the bed and chair.'),
    detail(86, 48, 'Framed artwork', 'Two dark works create a focal point above the pale bedding.'),
    detail(63, 90, 'Inset rug', 'The darker rug emphasizes the shape of the bed against the lighter floor.'),
  ],
  9: [
    detail(24, 49, 'Timber headboard', 'A single timber plane links the bed and the adjoining bedside surface.'),
    detail(46, 35, 'Pendant reading light', 'A small spotlight hangs above the bedside surface on a fine cable.'),
    detail(36, 68, 'Floating nightstand', 'The shallow drawer lines up with the lower rail of the headboard.'),
    detail(76, 62, 'Built-in writing desk', 'The timber counter extends from the wall to form a compact work surface.'),
    detail(67, 79, 'Desk chair', 'The curved seat and slender base tuck beneath the desk.'),
    detail(19, 79, 'Woven bed throw', 'A textured blanket supplies a warm layer over the pale bedding.'),
  ],
  10: [
    detail(15, 46, 'Oversized mirror', 'A dark, slender outline frames the long mirror over the vanity.'),
    detail(27, 80, 'Stone washbasin', 'The rectangular basin is formed directly within the pale stone surface.'),
    detail(13, 71, 'Wall-mounted tap', 'The dark spout projects above the basin without interrupting the worktop.'),
    detail(37, 88, 'Vanity towel rail', 'The rail follows the front edge of the timber vanity.'),
    detail(58, 29, 'Framed suite opening', 'A timber doorway gives the bathroom a direct sightline into the suite.'),
    detail(87, 61, 'Full-height timber door', 'The tall wood surface adds warmth to the stone-lined bathroom.'),
  ],
  11: [
    detail(13, 60, 'Full-height timber lining', 'A timber wall continues from the floor to the ceiling along the left side.'),
    detail(19, 15, 'Recessed spotlights', 'Small dark fittings keep the ceiling plane visually quiet.'),
    detail(63, 30, 'Overhead lightwell', 'Daylight grazes the pale wall from a broad opening above.'),
    detail(82, 51, 'Thin-framed mirror', 'The dark perimeter makes a deliberate line against the light wall.'),
    detail(87, 75, 'Floating stone counter', 'The pale countertop projects from the wall above warm timber joinery.'),
    detail(70, 91, 'Timber vanity fronts', 'Long wood fronts carry the grain horizontally beneath the basin.'),
  ],
  13: [
    detail(64, 68, 'Sculptural Marble & Natural Stone', 'Honed Calacatta marble staircase & continuous stone surfaces with concealed warm LED lighting.'),
    detail(28, 55, 'Light seam', 'The concealed light follows the wall before turning upward with the stair.'),
    detail(24, 75, 'Timber wainscot', 'Vertical wood boards meet pale plaster at the light seam.'),
    detail(72, 23, 'Open stairwell', 'The opening above draws soft daylight onto the upper stair wall.'),
    detail(40, 18, 'Ceiling downlights', 'Recessed points provide light over the otherwise uninterrupted ceiling.'),
    detail(58, 91, 'Stone landing', 'Large slabs bring subtle veining across the foot of the staircase.'),
  ],
  17: [
    detail(94, 53, 'Stone threshold pier', 'A deep stone-clad pier frames the passage into the open terrace.'),
    detail(59, 17, 'Continuous canopy', 'The soffit cools the threshold while leaving the terrace open to the garden.'),
    detail(29, 36, 'Sky opening', 'Offset rooflines leave a sliver of sky over the covered walkway.'),
    detail(56, 39, 'Timber pergola', 'The beam grid shades the poolside seating at the far edge of the terrace.'),
    detail(47, 61, 'Poolside loungers', 'Low recliners sit beyond the threshold beside the garden.'),
    detail(58, 83, 'Stone pavers', 'Large paving slabs carry the same plane from the shaded passage into the sun.'),
  ],
  19: [
    detail(15, 18, 'Pergola lattice', 'The exposed overhead structure filters sun across the pool terrace.'),
    detail(27, 66, 'Pool edge', 'A slim coping traces the line between water and terrace.'),
    detail(45, 84, 'Planted seam', 'A low hedge divides the pool area from the covered dining terrace.'),
    detail(58, 49, 'Structural stone pier', 'The deep pier marks the point where the two outdoor rooms meet.'),
    detail(86, 44, 'Woven lighting', 'Pendant shades gather under the sheltered dining-room roof.'),
    detail(86, 81, 'Shaded dining area', 'The table is set deep enough under the canopy to catch filtered light.'),
  ],
  20: [
    detail(16, 45, 'Stone frame', 'The deep stone pier provides a solid edge to the outdoor kitchen.'),
    detail(59, 28, 'Covered work area', 'The broad overhead canopy shades the full length of the island.'),
    detail(58, 59, 'Integrated sink', 'A slender tap aligns with the long work surface and the open landscape beyond.'),
    detail(42, 73, 'Timber island front', 'Vertical timber boards clad the visible front of the kitchen island.'),
    detail(77, 71, 'Counter seating', 'High stools tuck beneath the far end of the stone surface.'),
    detail(80, 88, 'Terrace tile', 'Wide tile joints follow the length of the kitchen into the adjoining patio.'),
  ],
  21: [
    detail(21, 68, 'Timber stair guard', 'The wood-clad landing guard conceals the stair edge and the light source beneath it.'),
    detail(78, 63, 'Illuminated handrail', 'A continuous strip of warm light follows the diagonal of the stair.'),
    detail(49, 31, 'Ceiling light rhythm', 'Small recessed fittings lead toward the window at the end of the hall.'),
    detail(55, 50, 'End window', 'The window frames the garden from the top of the stairs.'),
    detail(68, 88, 'Continuous stone floor', 'Pale, broad slabs run across the landing between the timber stair walls.'),
    detail(36, 50, 'Recessed artwork', 'A framed work is set just beyond the wall return along the stair edge.'),
  ],
  22: [
    detail(13, 36, 'Stone passage pier', 'The deeply textured pier marks the beginning of the covered terrace.'),
    detail(62, 19, 'Covered ceiling plane', 'A smooth overhang links the stone piers above the seating.'),
    detail(47, 46, 'Pool pavilion view', 'The far pavilion aligns with the opening under the terrace canopy.'),
    detail(47, 66, 'Woven terrace chair', 'A low corded chair faces the pool from beneath the canopy.'),
    detail(79, 59, 'Reflective waterline', 'The water surface sits just beyond the nearest terrace furniture.'),
    detail(51, 83, 'Terrace paving', 'The laid paving grid extends from the lawn edge to the outdoor chair.'),
  ],
  23: [
    detail(25, 31, 'Tinted pendant glass', 'Two glass shades hang beside the mirror and offer a warmer tone than the daylight.'),
    detail(69, 36, 'Suspended mirror', 'The slender dark frame hangs in front of the window line.'),
    detail(81, 46, 'Window wall', 'Large panes admit daylight and garden views behind the vanity.'),
    detail(46, 59, 'Dark wall tap', 'The tap projects directly from the wall above the stone counter.'),
    detail(69, 71, 'Double stone basins', 'Two rectangular bowls are set into the long stone surface.'),
    detail(72, 88, 'Floating timber drawers', 'The suspended wood cabinet leaves a shadow line over the floor.'),
  ],
  24: [
    detail(59, 25, 'Skylit ceiling opening', 'A broad slot brings overhead light onto the face of the shower wall.'),
    detail(50, 36, 'Rainfall fittings', 'Two broad dark showerheads are set against the pale wall.'),
    detail(65, 51, 'Backlit shower niche', 'A concealed light follows the shelf for bath products beneath the fittings.'),
    detail(42, 64, 'Hand-shower fitting', 'A slender hose gives a second spray position beneath the rainfall head.'),
    detail(29, 76, 'Continuous shower bench', 'The pale seat extends along one side of the shower enclosure.'),
    detail(16, 59, 'Glazed shower screen', 'A clear screen separates the wet room while preserving the view of the stone wall.'),
  ],
  25: [
    detail(13, 45, 'Rubble-stone columns', 'Regular structural bays are defined by the irregular faces of the stone.'),
    detail(28, 24, 'Smooth soffit', 'The broad flat underside of the overhang provides a quiet surface above the masonry.'),
    detail(30, 54, 'Climbing foliage', 'Vines soften the stone along the shelter of the walkway.'),
    detail(34, 79, 'Wide walkway slabs', 'Even paving continues through the shaded corridor beside the garden.'),
    detail(73, 52, 'Garden tree canopy', 'Silver-green foliage rises just beyond the low garden wall.'),
    detail(80, 68, 'Low retaining wall', 'The dry-looking stone edge separates two levels of planting and gravel.'),
  ],
}
