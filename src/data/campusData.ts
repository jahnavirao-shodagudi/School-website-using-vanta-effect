export type AtmosphereId = 'vanta' | 'eclipse' | 'aurora';

export interface AtmospherePreset {
  id: AtmosphereId;
  label: string;
  skyTop: string;
  skyHorizon: string;
  riftPrimary: string;
  riftSecondary: string;
  riftAccent: string;
  fogColor: string;
  keyLightColor: string;
  hemiSkyColor: string;
  hemiGroundColor: string;
  accentHex: string;
}

export interface CampusBuilding {
  id: string;
  index: string;
  name: string;
  shortName: string;
  wing: string;
  summary: string;
  departments: string[];
  capacity: string;
  area: string;
  floors: string;
  architecturalNote: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  lookAtOffset: [number, number, number];
  accentColor: string;
}

export const ATMOSPHERE_PRESETS: Record<AtmosphereId, AtmospherePreset> = {
  vanta: {
    id: 'vanta',
    label: 'Vanta Rift',
    skyTop: '#03050c',
    skyHorizon: '#0b1428',
    riftPrimary: '#38bdf8',
    riftSecondary: '#6366f1',
    riftAccent: '#f59e0b',
    fogColor: '#070c18',
    keyLightColor: '#fff1dc',
    hemiSkyColor: '#5078c8',
    hemiGroundColor: '#131722',
    accentHex: '#38bdf8',
  },
  eclipse: {
    id: 'eclipse',
    label: 'Solar Eclipse',
    skyTop: '#060309',
    skyHorizon: '#1c0f16',
    riftPrimary: '#f59e0b',
    riftSecondary: '#ef4444',
    riftAccent: '#fde68a',
    fogColor: '#110a12',
    keyLightColor: '#ffd9b3',
    hemiSkyColor: '#9c5252',
    hemiGroundColor: '#161115',
    accentHex: '#f59e0b',
  },
  aurora: {
    id: 'aurora',
    label: 'Aurora Quad',
    skyTop: '#02080a',
    skyHorizon: '#092229',
    riftPrimary: '#2dd4bf',
    riftSecondary: '#38bdf8',
    riftAccent: '#a7f3d0',
    fogColor: '#06151c',
    keyLightColor: '#e6f9ff',
    hemiSkyColor: '#3f969e',
    hemiGroundColor: '#0f1c1e',
    accentHex: '#2dd4bf',
  },
};

export const OVERVIEW_CAMERA = {
  position: [0, 34, 56] as [number, number, number],
  target: [0, 2.5, 0] as [number, number, number],
};

export const HERO_CAMERA = {
  position: [26, 20, 48] as [number, number, number],
  target: [0, 6.5, -4] as [number, number, number],
};

export const CAMPUS_BUILDINGS: CampusBuilding[] = [
  {
    id: 'academic-hall',
    index: '01',
    name: 'Founders Academic Hall',
    shortName: 'Academic Hall',
    wing: 'North Quad',
    summary:
      'Tiered flagship humanities and lecture complex anchored by a grand stone colonnade and cantilevered glass clerestory.',
    departments: ['Mathematics', 'Literature', 'World History', 'Civic Studies'],
    capacity: '840 Students',
    area: '6,400 m²',
    floors: '4 Levels',
    architecturalNote:
      'Double-height skylight atrium channels natural zenith light while acoustic limestone fins frame the central courtyard.',
    position: [0, 0, -24],
    cameraOffset: [15, 11, 21],
    lookAtOffset: [0, 3.6, 0],
    accentColor: '#f59e0b',
  },
  {
    id: 'stem-lab',
    index: '02',
    name: 'Vanta STEM & Robotics Wing',
    shortName: 'STEM Lab',
    wing: 'East Precinct',
    summary:
      'High-bay fabrication, physics, and clean-room laboratory crowned with a geodesic botanical research dome and solar array.',
    departments: ['Robotics', 'Applied Physics', 'Computer Science', 'Bio-Design'],
    capacity: '520 Students',
    area: '4,850 m²',
    floors: '3 Levels',
    architecturalNote:
      'Modular aluminum louvers track solar azimuth automatically, paired with a pressurized robotics test bay on level two.',
    position: [25, 0, -7],
    cameraOffset: [-17, 10, 17],
    lookAtOffset: [0, 3.2, 0],
    accentColor: '#38bdf8',
  },
  {
    id: 'arts-pavilion',
    index: '03',
    name: 'Lyric Arts & Amphitheater',
    shortName: 'Arts Pavilion',
    wing: 'West Precinct',
    summary:
      'Sweeping acoustic shell performance hall opening onto a sunken terraced amphitheater and visual studio galleries.',
    departments: ['Studio Art', 'Orchestral Music', 'Spatial Design', 'Theater'],
    capacity: '610 Seats',
    area: '4,100 m²',
    floors: '2 Levels',
    architecturalNote:
      'Curved timber-lined soffits project unamplified acoustic resonance across the stepped sandstone outdoor amphitheater.',
    position: [-25, 0, -7],
    cameraOffset: [17, 10, 17],
    lookAtOffset: [0, 2.8, 0],
    accentColor: '#fb7185',
  },
  {
    id: 'rift-observatory',
    index: '04',
    name: 'Central Library & Rift Observatory',
    shortName: 'Observatory',
    wing: 'Central Nexus',
    summary:
      'Cylindrical glass reading rotunda and orbital research spire aligned directly beneath the overhead Vanta Rift anomaly.',
    departments: ['Astronomy', 'Digital Archives', 'Astrophysics', 'Media Lab'],
    capacity: '460 Readers',
    area: '3,900 m²',
    floors: '5 Levels',
    architecturalNote:
      'Suspended bronze orbital rings surround a rotating observatory dome overlooking the reflecting pool at the campus heart.',
    position: [0, 0, 1.5],
    cameraOffset: [16, 11, 18],
    lookAtOffset: [0, 4.5, 0],
    accentColor: '#38bdf8',
  },
  {
    id: 'athletics-arena',
    index: '05',
    name: 'Horizon Athletics & Aquatic Center',
    shortName: 'Athletics',
    wing: 'South-East Lawn',
    summary:
      'Ribbed tension-arch indoor arena housing an Olympic lap pool, hardwood court deck, and track mezzanine.',
    departments: ['Kinesiology', 'Aquatics', 'Indoor Track', 'Sports Medicine'],
    capacity: '1,100 Spectators',
    area: '7,200 m²',
    floors: '2 Levels',
    architecturalNote:
      'Long-span steel truss arches eliminate interior columns while translucent polycarbonate clerestories glow after dusk.',
    position: [22, 0, 20],
    cameraOffset: [-16, 11, 16],
    lookAtOffset: [0, 2.8, 0],
    accentColor: '#2dd4bf',
  },
  {
    id: 'student-commons',
    index: '06',
    name: 'Commons & Culinary Courtyard',
    shortName: 'Commons',
    wing: 'South-West Quad',
    summary:
      'Multi-terrace student union featuring shaded outdoor pergolas, collaborative study lounges, and a sunlit dining hall.',
    departments: ['Student Union', 'Culinary Arts', 'Advisory Hubs', 'Study Commons'],
    capacity: '700 Guests',
    area: '3,600 m²',
    floors: '2 Levels',
    architecturalNote:
      'Stepped garden roofs connect ground-level dining courts with upper open-air study decks overlooking the central water basin.',
    position: [-22, 0, 20],
    cameraOffset: [16, 10, 16],
    lookAtOffset: [0, 2.4, 0],
    accentColor: '#a78bfa',
  },
];
