// OpenFreeMap's stock dark style paints streets almost the same shade as the background.
// These overrides, keyed by its layer ids, separate them. Unknown ids are left alone.
const BACKGROUND = '#1f1f23'
const WATER = '#1b3247'
const GREEN = '#1f3128'
const EDGE = '#18181b'
const SIDE_ROAD = '#3a3a41'
const SUBTLE_ROAD = '#45454d'
const RAIL = '#34343a'

const place = { 'text-color': '#c4c4cc', 'text-halo-color': EDGE }

const OVERRIDES: Record<string, Record<string, string>> = {
  background: { 'background-color': BACKGROUND },
  water: { 'fill-color': WATER },
  waterway: { 'line-color': WATER },
  water_name: { 'text-color': '#7fa3c0', 'text-halo-color': '#12202e' },
  landuse_residential: { 'fill-color': '#232327' },
  landuse_park: { 'fill-color': GREEN },
  landcover_wood: { 'fill-color': GREEN },
  building: { 'fill-color': '#27272b', 'fill-outline-color': '#323238' },
  highway_path: { 'line-color': '#2f2f35' },
  highway_minor: { 'line-color': SIDE_ROAD },
  highway_major_casing: { 'line-color': EDGE },
  highway_major_inner: { 'line-color': '#52525b' },
  highway_major_subtle: { 'line-color': SUBTLE_ROAD },
  highway_motorway_casing: { 'line-color': EDGE },
  highway_motorway_inner: { 'line-color': '#63636d' },
  highway_motorway_subtle: { 'line-color': SUBTLE_ROAD },
  railway: { 'line-color': RAIL },
  railway_transit: { 'line-color': RAIL },
  railway_minor: { 'line-color': RAIL },
  // The stock dash gaps are near-black, which reads as a heavy stripe on the lifted background.
  railway_dashline: { 'line-color': BACKGROUND },
  railway_transit_dashline: { 'line-color': BACKGROUND },
  railway_minor_dashline: { 'line-color': BACKGROUND },
  road_pier: { 'line-color': BACKGROUND },
  road_area_pier: { 'fill-color': BACKGROUND },
  highway_name_other: { 'text-color': '#8b8b94', 'text-halo-color': EDGE },
  highway_name_motorway: { 'text-color': '#a1a1aa' },
  place_other: place,
  place_suburb: place,
  place_village: place,
  place_town: place,
  place_city: place,
  place_city_large: place,
}

interface StyleLike {
  layers: { id: string; paint?: object }[]
}

export function recolourDarkStyle<T extends StyleLike>(style: T): T {
  return {
    ...style,
    layers: style.layers.map((layer) =>
      layer.id in OVERRIDES ? { ...layer, paint: { ...layer.paint, ...OVERRIDES[layer.id] } } : layer,
    ),
  }
}
