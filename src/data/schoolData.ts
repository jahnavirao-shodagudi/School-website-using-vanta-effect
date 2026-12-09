export type DaylightMode = 'morning' | 'afternoon' | 'sunset';

export interface DaylightPreset {
  id: DaylightMode;
  label: string;
  skyTop: string;
  skyHorizon: string;
  riftPrimary: string;
  riftSecondary: string;
  riftAccent: string;
  fogColor: string;
  keyLightColor: string;
  keyLightIntensity: number;
  sunPosition: [number, number, number];
  hemiSkyColor: string;
  hemiGroundColor: string;
  accentHex: string;
  isDarkSky?: boolean;
}

export interface SlideNavMeta {
  id: string;
  index: string;
  label: string;
}

export interface CampusWing {
  id: string;
  index: string;
  name: string;
  shortName: string;
  zone: string;
  summary: string;
  facilities: string[];
  capacity: string;
  area: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
  lookAtOffset: [number, number, number];
  accentColor: string;
}

export const SLIDE_SECTIONS: SlideNavMeta[] = [
  { id: 'slide-hero', index: '01', label: 'Hero' },
  { id: 'slide-arrival', index: '02', label: 'Welcome' },
  { id: 'slide-classroom', index: '03', label: 'Learning' },
  { id: 'slide-playground', index: '04', label: 'Play' },
  { id: 'slide-facilities', index: '05', label: 'Campus' },
  { id: 'slide-student-life', index: '06', label: 'Talents' },
  { id: 'slide-final', index: '07', label: 'Admissions' },
];

export const DAYLIGHT_PRESETS: Record<DaylightMode, DaylightPreset> = {
  morning: {
    id: 'morning',
    label: 'Morning',
    skyTop: '#0ea5e9',
    skyHorizon: '#e0f2fe',
    riftPrimary: '#38bdf8',
    riftSecondary: '#a855f7',
    riftAccent: '#fbbf24',
    fogColor: '#e0f2fe',
    keyLightColor: '#fffbeb',
    keyLightIntensity: 2.35,
    sunPosition: [42, 54, 34],
    hemiSkyColor: '#bae6fd',
    hemiGroundColor: '#76b56e',
    accentHex: '#0284c7',
  },
  afternoon: {
    id: 'afternoon',
    label: 'Afternoon',
    skyTop: '#0284c7',
    skyHorizon: '#ecfeff',
    riftPrimary: '#14b8a6',
    riftSecondary: '#60a5fa',
    riftAccent: '#fde047',
    fogColor: '#e6f7ff',
    keyLightColor: '#ffffff',
    keyLightIntensity: 2.55,
    sunPosition: [14, 68, 22],
    hemiSkyColor: '#e0f2fe',
    hemiGroundColor: '#66aa68',
    accentHex: '#16a34a',
  },
  sunset: {
    id: 'sunset',
    label: 'Golden Hour',
    skyTop: '#4f46e5',
    skyHorizon: '#fde68a',
    riftPrimary: '#f59e0b',
    riftSecondary: '#ec4899',
    riftAccent: '#38bdf8',
    fogColor: '#fde8be',
    keyLightColor: '#ffd28a',
    keyLightIntensity: 2.15,
    sunPosition: [-46, 26, -24],
    hemiSkyColor: '#fed7aa',
    hemiGroundColor: '#6d8a5c',
    accentHex: '#d97706',
  },
};

export const BRIGHT_HERO_PRESET: DaylightPreset = {
  id: 'morning',
  label: 'Sunny Sky',
  skyTop: '#0284c7',
  skyHorizon: '#dff4ff',
  riftPrimary: '#38bdf8',
  riftSecondary: '#ec4899',
  riftAccent: '#fbbf24',
  fogColor: '#dff4ff',
  keyLightColor: '#fff9e6',
  keyLightIntensity: 2.45,
  sunPosition: [36, 48, 28],
  hemiSkyColor: '#bae6fd',
  hemiGroundColor: '#7bc16c',
  accentHex: '#0284c7',
};

export const CAMPUS_WINGS: CampusWing[] = [
  {
    id: 'academic-wing',
    index: '01',
    name: 'Academic Wing',
    shortName: 'Academic Wing',
    zone: 'North Quad',
    summary:
      'Sunlit multi-level humanities and mathematics hall with warm travertine colonnades, smart lecture studios, and a bright central atrium.',
    facilities: ['24 Smart Classrooms', 'Lecture Forum', 'Faculty Mentorship Hubs'],
    capacity: '840 Students',
    area: '6,400 m²',
    position: [0, 0, -24],
    cameraOffset: [15, 11, 21],
    lookAtOffset: [0, 3.6, 0],
    accentColor: '#f59e0b',
  },
  {
    id: 'science-computer-lab',
    index: '02',
    name: 'Science and Computer Laboratory',
    shortName: 'Science & CS Lab',
    zone: 'East Precinct',
    summary:
      'High-bay robotics, physics, and computing wing paired with an iconic glass geodesic botanical greenhouse dome and solar deck.',
    facilities: ['Robotics & AI Lab', 'Geodesic Bio-Dome', 'Physics Cleanroom'],
    capacity: '520 Students',
    area: '4,850 m²',
    position: [26, 0, -8],
    cameraOffset: [-17, 10, 17],
    lookAtOffset: [0, 3.2, 0],
    accentColor: '#0ea5e9',
  },
  {
    id: 'digital-library',
    index: '03',
    name: 'Digital Library',
    shortName: 'Digital Library',
    zone: 'Central Nexus',
    summary:
      'Cylindrical glass reading rotunda crowned by bronze orbital rings and a sunlit observatory dome overlooking the reflecting pool.',
    facilities: ['45,000-Volume Archive', 'VR Research Pods', 'Observatory Dome'],
    capacity: '460 Readers',
    area: '3,900 m²',
    position: [0, 0, -2],
    cameraOffset: [16, 11, 18],
    lookAtOffset: [0, 4.5, 0],
    accentColor: '#7c3aed',
  },
  {
    id: 'arts-creativity-wing',
    index: '04',
    name: 'Arts and Creativity Wing',
    shortName: 'Arts & Creativity',
    zone: 'West Precinct',
    summary:
      'Sweeping acoustic shell performance hall opening onto a stepped limestone outdoor amphitheater and sunlit fine-arts studios.',
    facilities: ['Outdoor Amphitheater', 'Sculpture & Paint Studios', 'Orchestra Stage'],
    capacity: '610 Seats',
    area: '4,100 m²',
    position: [-26, 0, -8],
    cameraOffset: [17, 10, 17],
    lookAtOffset: [0, 2.8, 0],
    accentColor: '#ec4899',
  },
  {
    id: 'sports-recreation-wing',
    index: '05',
    name: 'Sports and Recreation Wing',
    shortName: 'Sports & Recreation',
    zone: 'South-East Lawn',
    summary:
      'Ribbed tension-arch indoor sports arena housing a 25m aquatic lap pool, hardwood courts, and elevated running track.',
    facilities: ['25m Aquatic Pool', 'Hardwood Arena', '200m Indoor Track'],
    capacity: '1,100 Spectators',
    area: '7,200 m²',
    position: [26, 0, 13],
    cameraOffset: [-16, 11, 16],
    lookAtOffset: [0, 2.8, 0],
    accentColor: '#16a34a',
  },
  {
    id: 'admin-student-support',
    index: '06',
    name: 'Administration and Student Support Wing',
    shortName: 'Admin & Support',
    zone: 'South-West Quad',
    summary:
      'Welcoming multi-terrace commons uniting admissions, wellness counseling, shaded garden pergolas, and the culinary courtyard.',
    facilities: ['Admissions Pavilion', 'Wellness & Counseling', 'Culinary Courtyard'],
    capacity: '700 Guests',
    area: '3,600 m²',
    position: [-27, 0, 12],
    cameraOffset: [16, 10, 16],
    lookAtOffset: [0, 2.4, 0],
    accentColor: '#8b5cf6',
  },
];
