export const DEFAULT_API_BASE_URL = import.meta.env['VITE_API_BASE_URL'] || 'http://127.0.0.1:5000/api/v1';
export class ApiError extends Error {
  constructor(message: string, public status?: number) { super(message); this.name = 'ApiError'; }
}
export async function apiRequest<T>(base: string, path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${base.replace(/\/$/, '')}${path}`, {
      ...options, signal: controller.signal,
      headers: { Accept: 'application/json', ...(options?.body ? { 'Content-Type': 'application/json' } : {}), ...options?.headers },
    });
    if (!response.ok) throw new ApiError(`The service returned an error (${response.status}).`, response.status);
    if (response.status === 204) return undefined as T;
    return await response.json() as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Python backend unavailable. Check its address, connection and CORS settings.');
  } finally { clearTimeout(timeout); }
}
export function safeImageUrl(url?: string): string | undefined {
  if (!url) return undefined;
  try { const parsed = new URL(url); return ['https:', 'http:'].includes(parsed.protocol) ? parsed.href : undefined; } catch { return undefined; }
}
