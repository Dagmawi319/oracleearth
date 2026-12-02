import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DEFAULT_API_BASE_URL } from '@/lib/api/client';
import { healthService, regionService } from '@/lib/api/services';
import { pilotRegions, type Region } from '@/lib/regions';
interface WorkspaceState {
  regions: Region[]; selected: Region; selectRegion: (region: Region) => void;
  apiBase: string; setApiBase: (url: string) => void;
  connected: boolean; checking: boolean; recheck: () => void; health: ReturnType<typeof useHealth>['data'];
}
const WorkspaceContext = createContext<WorkspaceState | null>(null);
function useHealth(base: string, enabled: boolean) {
  return useQuery({ queryKey: ['health', base], queryFn: () => healthService.get(base), enabled, retry: false, refetchInterval: 60000 });
}
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [apiBase, setApiBase] = useState(DEFAULT_API_BASE_URL);
  const [selected, selectRegion] = useState<Region>(pilotRegions[0] as Region);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const health = useHealth(apiBase, ready);
  const connected = health.isSuccess && ['ok', 'healthy', 'connected'].includes(health.data.status.toLowerCase());
  const regionsQuery = useQuery({ queryKey: ['regions', apiBase], queryFn: () => regionService.list(apiBase), enabled: connected, retry: false });
  const regions = regionsQuery.data?.length ? regionsQuery.data : pilotRegions;
  return <WorkspaceContext.Provider value={{ regions, selected, selectRegion, apiBase, setApiBase, connected, checking: health.isFetching, recheck: () => { void health.refetch(); }, health: health.data }}>{children}</WorkspaceContext.Provider>;
}
export function useWorkspace() { const context = useContext(WorkspaceContext); if (!context) throw new Error('Workspace provider missing'); return context; }
