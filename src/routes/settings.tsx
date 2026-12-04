import { useState, useEffect } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Link2, RefreshCw, ExternalLink, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pageHead } from '@/lib/head';
import { useWorkspace } from '@/components/workspace/context';
import { PageHeader } from '@/components/workspace/common';
import { DEFAULT_API_BASE_URL } from '@/lib/api/client';
export const Route = createFileRoute('/settings')({ head: () => pageHead('Settings', 'Configure the independent Python geospatial backend and inspect planned API contracts.'), component: Settings });
const contracts = [['GET', '/health'], ['GET', '/regions'], ['GET', '/satellite/scenes'], ['POST', '/analysis/jobs'], ['GET', '/analysis/jobs/:id'], ['GET', '/events'], ['GET', '/events/:id'], ['GET', '/timeline'], ['POST', '/copilot/ask'], ['POST', '/reports']];
function Settings() {
  const { apiBase, setApiBase, connected, checking, recheck } = useWorkspace(); const [url, setUrl] = useState(apiBase); const [error, setError] = useState(''); const [saved, setSaved] = useState(false);
  useEffect(() => { setUrl(apiBase); }, [apiBase]);
  function apply() { try { const parsed = new URL(url); if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) throw new Error(); setApiBase(url.replace(/\/$/, '')); setSaved(true); setError(''); } catch { setError('Enter a valid HTTP or HTTPS address without credentials.'); } }
  return (
    <div className="page">
      <PageHeader eyebrow="WORKSPACE CONFIGURATION" title="Settings" description="Ethiopia Pilot · Independent geospatial backend" />
      <div className="settings-layout">
        <section className="settings-section pt-0">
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
        <section className="settings-section">
          <h2>Deployment & access</h2>
          <p>The default loopback address refers to the computer running your browser. For shared access, configure a reachable HTTPS backend and allow this app’s origin in Flask CORS. This foundation does not include user authentication; restrict access before exposing private research data.</p>
          <div className="result-strip"><strong>Workspace</strong><span>ETHIOPIA PILOT · LOCAL RESEARCH</span></div>
          <div className="result-strip"><strong>Reference map</strong><span>OPENSTREETMAP · NOT SATELLITE OBSERVATIONS</span></div>
        </section>
        <section className="settings-section">
          <h2>Planned API contracts</h2>
          <p>These are integration contracts, not a claim that the endpoints already exist. Responses use the typed structures documented in the source.</p>
          {contracts.map(([method, path]) => <div className="contract-row" key={path}><span>{method}</span><code>{path}</code></div>)}
        </section>
        <section className="settings-section">
          <h2>Scientific data integrity</h2>
          <p>Acquisition dates, source scene IDs, processing provenance and uncertainty are shown only when supplied by the backend. Unreviewed analysis is never displayed as a verified result.</p>
          <Button asChild variant="outline" size="sm"><a href="https://dataspace.copernicus.eu/" target="_blank" rel="noreferrer">Copernicus Data Space<ExternalLink /></a></Button>
        </section>
      </div>
    </div>
  );
}
