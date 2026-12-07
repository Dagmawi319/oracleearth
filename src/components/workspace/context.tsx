import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DEFAULT_API_BASE_URL } from '@/lib/api/client';
import { healthService, regionService } from '@/lib/api/services';
import { pilotRegions, type CoordinateFormat, type Region } from '@/lib/regions';
export type BasemapId = 'osm' | 'natural-earth';
export interface WorkspacePreferences {
  coordFormat: CoordinateFormat;
  defaultBasemap: BasemapId;
  tableDensity: 'standard' | 'compact';
  autoPollHealth: boolean;
}
const PREF_KEY = 'oracle-earth.preferences.v1';
const DEFAULT_PREFERENCES: WorkspacePreferences = {
  coordFormat: 'decimal',
  defaultBasemap: 'osm',
  tableDensity: 'standard',
  autoPollHealth: true,
};
interface WorkspaceState {
  regions: Region[]; selected: Region; selectRegion: (region: Region) => void;
  apiBase: string; setApiBase: (url: string) => void;
  connected: boolean; checking: boolean; recheck: () => void; health: ReturnType<typeof useHealth>['data'];
  lastCheckedAt: string | null;
  preferences: WorkspacePreferences;
  updatePreferences: (patch: Partial<WorkspacePreferences>) => void;
}
const WorkspaceContext = createContext<WorkspaceState | null>(null);
function useHealth(base: string, enabled: boolean, autoPoll: boolean) {
  return useQuery({ queryKey: ['health', base], queryFn: () => healthService.get(base), enabled, retry: false, refetchInterval: autoPoll ? 60000 : false });
}
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE_URL);
  const [selected, selectRegion] = useState<Region>(pilotRegions[0] as Region);
  const [preferences, setPreferences] = useState<WorkspacePreferences>(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(PREF_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<WorkspacePreferences>;
        setPreferences(prev => ({
          ...prev,
          coordFormat: parsed.coordFormat === 'dms' ? 'dms' : 'decimal',
          defaultBasemap: parsed.defaultBasemap === 'natural-earth' ? 'natural-earth' : 'osm',
          tableDensity: parsed.tableDensity === 'compact' ? 'compact' : 'standard',
          autoPollHealth: typeof parsed.autoPollHealth === 'boolean' ? parsed.autoPollHealth : true,
        }));
      }
    } catch { /* ignore invalid local preferences */ }
    setReady(true);
  }, []);
  function updatePreferences(patch: Partial<WorkspacePreferences>) {
    setPreferences(prev => {
      const next = { ...prev, ...patch };
      try { window.localStorage.setItem(PREF_KEY, JSON.stringify(next)); } catch { /* ignore storage errors */ }
      return next;
    });
  }
  const health = useHealth(apiBase, ready, preferences.autoPollHealth);
  const connected = health.isSuccess && ['ok', 'healthy', 'connected'].includes(health.data.status.toLowerCase());
  const lastTimestamp = Math.max(health.dataUpdatedAt, health.errorUpdatedAt);
  const lastCheckedAt = ready && lastTimestamp > 0 ? new Date(lastTimestamp).toISOString().slice(11, 19) + ' UTC' : null;
  const regionsQuery = useQuery({ queryKey: ['regions', apiBase], queryFn: () => regionService.list(apiBase), enabled: connected, retry: false });
  const regions = [...pilotRegions, ...(regionsQuery.data ?? []).filter(region => !pilotRegions.some(pilot => pilot.id === region.id))];
  return <WorkspaceContext.Provider value={{ regions, selected, selectRegion, apiBase, setApiBase, connected, checking: health.isFetching, recheck: () => { void health.refetch(); }, health: health.data, lastCheckedAt, preferences, updatePreferences }}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace() { const context = useContext(WorkspaceContext); if (!context) throw new Error('Workspace provider missing'); return context; }
