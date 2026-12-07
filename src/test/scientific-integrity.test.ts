import { describe, expect, it } from 'vitest';
import { pilotRegions } from '@/lib/regions';
import { ndvi, ndwi, mndwi } from '@/lib/indices';
import { DEFAULT_API_BASE_URL, safeImageUrl } from '@/lib/api/client';
describe('Ethiopia pilot monitoring positions', () => {
  it('positions Addis Ababa at the requested urban monitoring point', () => { expect(pilotRegions.find(r => r.id === 'addis-ababa')).toMatchObject({ category: 'Urban', latitude: 8.9806, longitude: 38.7578 }); });
  it('positions Lake Tana at the requested water monitoring point', () => { expect(pilotRegions.find(r => r.id === 'lake-tana')).toMatchObject({ category: 'Water', latitude: 12, longitude: 37.3 }); });
  it('positions Bale Mountains at the requested vegetation monitoring point', () => { expect(pilotRegions.find(r => r.id === 'bale-mountains')).toMatchObject({ category: 'Vegetation', latitude: 6.8, longitude: 39.7 }); });
});
describe('Scientific spectral indices', () => {
  it('computes NDVI from NIR and Red', () => { expect(ndvi(.6, .2)).toBeCloseTo(.5); });
  it('computes McFeeters NDWI from Green and NIR', () => { expect(ndwi(.2, .6)).toBeCloseTo(-.5); });
  it('computes MNDWI from Green and SWIR', () => { expect(mndwi(.2, .1)).toBeCloseTo(1 / 3); });
  it('returns unavailable instead of an invalid measurement for zero denominators', () => { expect(ndvi(0, 0)).toBeNull(); expect(ndwi(0, 0)).toBeNull(); expect(mndwi(0, 0)).toBeNull(); });
});
describe('Backend asset references', () => {
  it('rejects script URLs and accepts real HTTP imagery references', () => { expect(safeImageUrl('javascript:alert(1)')).toBeUndefined(); expect(safeImageUrl('https://example.org/scene.tif')).toBe('https://example.org/scene.tif'); });
});

describe('Independent backend contract', () => {
  it('keeps the researcher loopback API address', () => { expect(DEFAULT_API_BASE_URL).toBe('http://127.0.0.1:5000/api/v1'); });
});
