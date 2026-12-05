import type { ReactNode } from 'react';
import { ArrowUpRight, Database, Loader2, WifiOff, Satellite, MapPin, CircleDashed } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useWorkspace } from './context';
import { formatCoordinates, type Region } from '@/lib/regions';
export function PageHeader({ eyebrow, title, description, children }: { eyebrow: string; title: string; description?: string; children?: ReactNode }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div><div className="page-header-actions">{children}</div></div>;
}
export function BackendNotice() {
  const { connected, checking, recheck } = useWorkspace();
  if (connected) return null;
  return (
    <div className="backend-notice" role="status">
      <WifiOff size={16} />
      <div className="backend-notice-copy">
        <strong>{checking ? 'Checking geospatial backend' : 'Backend offline'}</strong>
        <span>Satellite observations, processing jobs, evidence records, and AI answers are unavailable until the Python service responds.</span>
      </div>
      <Button variant="ghost" size="sm" onClick={recheck} disabled={checking}>
        {checking ? <Loader2 size={13} className="animate-spin" /> : 'Retry'}
        <ArrowUpRight size={13} />
      </Button>
    </div>
  );
}
export function EmptyState({ title = 'No observations available', description = 'Awaiting verified data from the geospatial backend.', icon = 'satellite', children }: { title?: string; description?: string; icon?: 'satellite' | 'data' | 'circle'; children?: ReactNode }) {
  const Icon = icon === 'data' ? Database : icon === 'circle' ? CircleDashed : Satellite;
  return <div className="empty-state"><span className="empty-state-icon"><Icon size={20} strokeWidth={1.4} /></span><h3>{title}</h3><p>{description}</p>{children}</div>;
}
export function RegionSelect({ value, onChange }: { value?: string; onChange?: (id: string) => void }) {
  const { regions, selected, selectRegion } = useWorkspace();
  return <select aria-label="Monitoring region" className="field-select" value={value ?? selected.id} onChange={e => { const region = regions.find(item => item.id === e.target.value); if (region) selectRegion(region); onChange?.(e.target.value); }}>{regions.map(region => <option key={region.id} value={region.id}>{region.name}</option>)}</select>;
}
export function RegionList({ compact = false, items }: { compact?: boolean; items?: Region[] }) {
  const { regions, selected, selectRegion, preferences } = useWorkspace();
  const list = items ?? regions;
  if (!list.length) return <p className="text-xs text-muted-foreground py-3">No monitoring regions match the filter.</p>;
  return (
    <div className={`region-list ${compact ? 'compact' : ''}`}>
      {list.map(region => (
        <Button variant="ghost" key={region.id} onClick={() => selectRegion(region)} className={`region-row ${selected.id === region.id ? 'selected' : ''}`}>
          <span className={`region-icon category-${region.category.toLowerCase()}`}><MapPin size={15} /></span>
          <span className="region-row-text">
            <strong>{region.name}<span className={`category-label category-${region.category.toLowerCase()}`}>{region.category}</span></strong>
            <span>{formatCoordinates(region, preferences.coordFormat)}</span>
            {!compact && <small>{region.focus}</small>}
          </span>
          <ArrowUpRight size={13} className="text-muted-foreground" />
        </Button>
      ))}
    </div>
  );
}
export function RegionDetails({ region, latestAcquisition }: { region: Region; latestAcquisition?: string | undefined }) {
  const { preferences } = useWorkspace();
  return (
    <div className="region-details">
      <div className="eyebrow">SELECTED MONITORING LOCATION</div>
      <div className="flex items-center justify-between gap-2 mt-2">
        <h3 className="text-lg font-semibold">{region.name}</h3>
        <span className={`category-label category-${region.category.toLowerCase()}`}>{region.category}</span>
      </div>
      <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{region.focus}</p>
      <dl>
        <div><dt>Coordinates</dt><dd>{formatCoordinates(region, preferences.coordFormat)}</dd></div>
        <div><dt>Reference datum</dt><dd>WGS 84</dd></div>
        <div><dt>Latest acquisition</dt><dd>{latestAcquisition ?? 'Unavailable'}</dd></div>
      </dl>
      <div className="flex flex-col gap-2">
        <Button asChild size="sm" className="w-full"><Link to="/intelligence">Open Change Intelligence <ArrowUpRight size={13} /></Link></Button>
        <Button asChild variant="outline" size="sm" className="w-full"><Link to="/time-machine">Inspect historical scenes <ArrowUpRight size={13} /></Link></Button>
      </div>
    </div>
  );
}
export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return <div className="section-title"><h2>{children}</h2>{aside && <div className="section-title-aside">{aside}</div>}</div>;
}
