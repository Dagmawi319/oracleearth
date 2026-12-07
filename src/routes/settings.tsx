import { useState, useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Link2, RefreshCw, ExternalLink, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pageHead } from '@/lib/head';
import { useWorkspace } from '@/components/workspace/context';
import { PageHeader } from '@/components/workspace/common';
import { Switch } from '@/components/ui/switch';
import { DEFAULT_API_BASE_URL } from '@/lib/api/client';
export const Route = createFileRoute('/settings')({ head: () => pageHead('Settings', 'Configure the independent Python geospatial backend and inspect planned API contracts.'), component: Settings });
const contracts = [['GET', '/health'], ['GET', '/regions'], ['GET', '/satellite/scenes'], ['POST', '/analysis/jobs'], ['GET', '/analysis/jobs/:id'], ['GET', '/events'], ['GET', '/events/:id'], ['GET', '/timeline'], ['POST', '/copilot/ask'], ['POST', '/reports']];
function Settings() {
  const { apiBase, setApiBase, connected, checking, recheck, health, lastCheckedAt, preferences, updatePreferences } = useWorkspace(); const [url, setUrl] = useState(apiBase); const [error, setError] = useState(''); const [saved, setSaved] = useState(false);
  useEffect(() => { setUrl(apiBase); }, [apiBase]);
  function apply() { try { const parsed = new URL(url); if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error(); setApiBase(url.replace(/\/$/, '')); setSaved(true); setError(''); } catch { setError('Enter a valid HTTP or HTTPS address without credentials.'); } }
  return (
    <div className="page">
      <PageHeader eyebrow="WORKSPACE CONFIGURATION" title="Settings" description="Ethiopia Pilot · Independent geospatial backend" />
      <div className="settings-grid">
        <section className="settings-card">
          <h2>Backend connection</h2>
          <p>The independent Python Flask service supplies observations, processing jobs and evidence. No satellite data source is connected by this application.</p>
          <form onSubmit={e => { e.preventDefault(); apply(); }}>
            <label className="field">API base URL
              <div className="settings-address">
                <input aria-label="API base URL" className="field-input font-mono" value={url} onChange={e => { setUrl(e.target.value); setSaved(false); }} required />
                <Button type="submit" variant="outline">{saved ? <Check /> : <Link2 />}{saved ? 'Applied' : 'Apply address'}</Button>
              </div>
              <small>Address changes apply to this session. Use VITE_API_BASE_URL for permanent deployment configuration.</small>
            </label>
          </form>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <div className="flex items-center gap-3 mt-5">
            <span className="text-xs text-muted-foreground"><span className={`status-dot ${connected ? 'success' : 'warning'}`} />{checking ? 'Checking connection…' : connected ? 'Backend connected' : 'Backend offline'}</span>
            <Button variant="ghost" size="sm" disabled={checking} onClick={recheck}><RefreshCw />Test connection</Button>
            <Button variant="ghost" size="sm" onClick={() => { setUrl(DEFAULT_API_BASE_URL); setApiBase(DEFAULT_API_BASE_URL); setSaved(false); }}>Reset address</Button>
          </div>
        </section>
        <section className="settings-card">
          <h2>System diagnostics</h2><p>Current health and satellite connections from the independent geospatial service.</p>
          <dl><div><dt>Backend status</dt><dd>{connected ? health?.status : 'Offline'}</dd></div><div><dt>Last connection check</dt><dd>{lastCheckedAt ?? 'Not yet checked'}</dd></div><div><dt>Processor version</dt><dd>{connected ? health?.version ?? 'Unavailable' : 'Unavailable'}</dd></div><div><dt>Active processing jobs</dt><dd>{connected ? health?.active_jobs ?? 'Unavailable' : 'Unavailable'}</dd></div></dl>
          {['Sentinel-2','Sentinel-1','Landsat'].map(source => {const state=connected ? health?.sources?.find(item=>item.name.toLowerCase().includes(source.toLowerCase()))?.connected : undefined;return <div className="result-strip" key={source}><strong>{source}</strong><span>{state===undefined?'Unavailable':state?'Connected':'Not connected'}</span></div>;})}
        </section>
        <section className="settings-card">
          <h2>Application preferences</h2><p>Display settings for this browser. Research records remain with the geospatial service.</p>
          <div className="pref-row"><label htmlFor="coordinates-pref"><strong>Coordinate display</strong><small>Geographic positions / WGS 84</small></label><select id="coordinates-pref" aria-label="Coordinate display" className="field-select preference-select" value={preferences.coordFormat} onChange={e=>updatePreferences({coordFormat:e.target.value==='dms'?'dms':'decimal'})}><option value="decimal">Decimal degrees</option><option value="dms">Degrees / minutes / seconds</option></select></div>
          <div className="pref-row"><label htmlFor="basemap-pref"><strong>Default reference map</strong><small>New Earth Explorer sessions</small></label><select id="basemap-pref" aria-label="Default reference map" className="field-select preference-select" value={preferences.defaultBasemap} onChange={e=>updatePreferences({defaultBasemap:e.target.value==='osm'?'osm':'natural-earth'})}><option value="osm">OpenStreetMap</option><option value="natural-earth">Natural Earth II</option></select></div>
          <div className="pref-row"><label htmlFor="density-pref"><strong>Compact tables</strong><small>Evidence and change records</small></label><Switch id="density-pref" checked={preferences.tableDensity==='compact'} onCheckedChange={value=>updatePreferences({tableDensity:value?'compact':'standard'})}/></div>
          <div className="pref-row"><label htmlFor="poll-pref"><strong>Automatic health checks</strong><small>Check service status every minute</small></label><Switch id="poll-pref" checked={preferences.autoPollHealth} onCheckedChange={value=>updatePreferences({autoPollHealth:value})}/></div>
        </section>
        <section className="settings-card">
          <h2>Deployment & access</h2>
          <p>The default loopback address refers to the computer running your browser. For shared access, configure a reachable HTTPS backend and allow this app’s origin in Flask CORS. This foundation does not include user authentication; restrict access before exposing private research data.</p>
          <div className="result-strip"><strong>Workspace</strong><span>ETHIOPIA PILOT · LOCAL RESEARCH</span></div>
          <div className="result-strip"><strong>Reference map</strong><span>OPENSTREETMAP · NOT SATELLITE OBSERVATIONS</span></div>
        </section>
        <section className="settings-card">
          <h2>Planned API contracts</h2>
          <p>These are integration contracts, not a claim that the endpoints already exist. Responses use the typed structures documented in the source.</p>
          {contracts.map(([method, path]) => <div className="contract-row" key={path}><span>{method}</span><code>{path}</code></div>)}
        </section>
        <section className="settings-card">
          <h2>Scientific data integrity</h2>
          <p>Acquisition dates, source scene IDs, processing provenance and uncertainty are shown only when supplied by the backend. Unreviewed analysis is never displayed as a verified result.</p>
          <Button asChild variant="outline" size="sm"><a href="https://dataspace.copernicus.eu/" target="_blank" rel="noreferrer">Copernicus Data Space<ExternalLink /></a></Button>
        </section>
      </div>
    </div>
  );
}
