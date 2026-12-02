function ratio(a: number, b: number): number | null {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a + b === 0) return null;
  return (a - b) / (a + b);
}
export const ndvi = (nir: number, red: number) => ratio(nir, red);
export const ndwi = (green: number, nir: number) => ratio(green, nir);
export const mndwi = (green: number, swir: number) => ratio(green, swir);
