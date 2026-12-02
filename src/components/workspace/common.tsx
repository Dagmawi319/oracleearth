import type { ReactNode } from 'react';
import { ArrowUpRight, Database, Loader2, WifiOff, Satellite, MapPin, CircleDashed } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { useWorkspace } from './context';
import { coordinates, type Region } from '@/lib/regions';
export function PageHeader({ eyebrow, title, description, children }: { eyebrow: string; title: string; description?: string; children?: ReactNode }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div><div className="page-header-actions">{children}</div></div>;
}
export function BackendNotice() {
  const { connected, checking, recheck } = useWorkspace();
  if (connected) return null;
  return <div className="backend-notice"><WifiOff size={16} /><div><strong>{checking ? 'Checking backend connection' : 'Awaiting backend connection'}</strong><span>Satellite observations and analysis results are unavailable.</span></div><Button variant="ghost" size="sm" onClick={recheck} disabled={checking}>{checking ? <Loader2 className="animate-spin" /> : 'Retry connection'}<ArrowUpRight /></Button></div>;
}
export function EmptyState({ title = 'No observations available', description = 'Awaiting verified data from the geospatial backend.', icon = 'satellite', children }: { title?: string; description?: string; icon?: 'satellite' | 'data' | 'circle'; children?: ReactNode }) {
  const Icon = icon === 'data' ? Database : icon === 'circle' ? CircleDashed : Satellite;
  return <div className="empty-state"><span className="empty-state-icon"><Icon size={25} strokeWidth={1.2} /></span><h3>{title}</h3><p>{description}</p>{children}</div>;
}
export function RegionSelect({ value, onChange }: { value?: string; onChange?: (id: string) => void }) {
  const { regions, selected, selectRegion } = useWorkspace();
  return <select aria-label="Monitoring region" className="field-select" value={value ?? selected.id} onChange={e => { const region = regions.find(item => item.id === e.target.value); if (region) selectRegion(region); onChange?.(e.target.value); }}>{regions.map(region => <option key={region.id} value={region.id}>{region.name}</option>)}</select>;
}
export function RegionList({ compact = false }: { compact?: boolean }) {
  const { regions, selected, selectRegion } = useWorkspace();
  return <div className={`region-list ${compact ? 'compact' : ''}`}>{regions.map(region => <Button variant="ghost" key={region.id} onClick={() => selectRegion(region)} className={`region-row ${selected.id === region.id ? 'selected' : ''}`}><span className={`region-icon category-${region.category.toLowerCase()}`}><MapPin size={17} /></span><span className="region-row-text"><strong>{region.name}<span className={`category-label category-${region.category.toLowerCase()}`}>{region.category}</span></strong><span>{coordinates(region)}</span>{!compact && <small>{region.focus}</small>}</span><ArrowUpRight size={14} /></Button>)}</div>;
}
export function RegionDetails({ region }: { region: Region }) {
  return <div className="region-details"><div className="eyebrow">SELECTED MONITORING LOCATION</div><h2>{region.name}</h2><span className={`category-label category-${region.category.toLowerCase()}`}>{region.category}</span><p>{region.focus}</p><dl><div><dt>Latitude</dt><dd>{region.latitude.toFixed(4)}° N</dd></div><div><dt>Longitude</dt><dd>{region.longitude.toFixed(4)}° E</dd></div><div><dt>Latest acquisition</dt><dd>Unavailable</dd></div></dl><Button asChild size="sm" className="w-full"><Link to="/intelligence">Open analysis workspace <ArrowUpRight /></Link></Button></div>;
}
export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) { return <div className="section-title"><h2>{children}</h2>{aside}</div>; }
