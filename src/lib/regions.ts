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
export type CoordinateFormat = 'decimal' | 'dms';
function toDms(value: number, positive: string, negative: string) {
  const dir = value >= 0 ? positive : negative;
  const totalSeconds = Math.round(Math.abs(value) * 3600);
  const deg = Math.floor(totalSeconds / 3600);
  const min = Math.floor((totalSeconds % 3600) / 60);
  const sec = totalSeconds % 60;
  return `${deg}° ${String(min).padStart(2, '0')}′ ${String(sec).padStart(2, '0')}″ ${dir}`;
}
export function formatCoordinates(region: Region, format: CoordinateFormat = 'decimal') {
  if (format === 'dms') return `${toDms(region.latitude, 'N', 'S')} · ${toDms(region.longitude, 'E', 'W')}`;
  return coordinates(region);
}
