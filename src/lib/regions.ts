export interface Region {
  id: string;
  name: string;
  category: 'Urban' | 'Water' | 'Vegetation';
  latitude: number;
  longitude: number;
  focus: string;
}
export const pilotRegions: Region[] = [
  { id: 'addis-ababa', name: 'Addis Ababa', category: 'Urban', latitude: 8.9806, longitude: 38.7578, focus: 'Urban expansion and land-cover change' },
  { id: 'lake-tana', name: 'Lake Tana', category: 'Water', latitude: 12.0, longitude: 37.3, focus: 'Water extent and wetland monitoring' },
  { id: 'bale-mountains', name: 'Bale Mountains', category: 'Vegetation', latitude: 6.8, longitude: 39.7, focus: 'Ecosystem and vegetation monitoring' },
];
export function coordinates(region: Region) {
  return `${Math.abs(region.latitude).toFixed(4)}° ${region.latitude >= 0 ? 'N' : 'S'} · ${Math.abs(region.longitude).toFixed(4)}° ${region.longitude >= 0 ? 'E' : 'W'}`;
}
