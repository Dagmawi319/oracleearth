import { useState } from 'react';
import { createFileRoute, Link } from '@tanstack/react-router';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Building2, Leaf, Droplets, Layers, Play, Loader2, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { pageHead } from '@/lib/head';
import { useWorkspace } from '@/components/workspace/context';
import { PageHeader, BackendNotice, RegionSelect, SectionTitle } from '@/components/workspace/common';
import { ObservationComparison } from '@/components/earth/comparison';
import { AnalysisChart } from '@/components/earth/analysis-chart';
import { analysisService } from '@/lib/api/services';
import type { AnalysisCategory } from '@/lib/api/types';
export const Route = createFileRoute('/intelligence')({ head: () => pageHead('Change Intelligence', 'Evidence-led urban, vegetation, water and land-cover analysis workspace.'), component: Intelligence });
const categories = [
  { id: 'urban', name: 'Urban Expansion', icon: Building2, scope: 'Built-up land changes · Settlement expansion · Land-cover transitions' },
  { id: 'vegetation', name: 'Vegetation Change', icon: Leaf, scope: 'NDVI analysis · Vegetation loss & recovery · Ecosystem monitoring' },
  { id: 'water', name: 'Water Intelligence', icon: Droplets, scope: 'Water extent · Lake & reservoir monitoring · Wetland changes' },
  { id: 'land-cover', name: 'Land-Cover Change', icon: Layers, scope: 'Forest · Grassland · Agricultural · Urban · Bare soil · Water' },
] as const;
function Intelligence() {
  const { selected, connected, apiBase } = useWorkspace(); const [type, setType] = useState<AnalysisCategory>('urban'); const [start, setStart] = useState(''); const [end, setEnd] = useState(''); const [source, setSource] = useState('sentinel-2-l2a');
  const mutation = useMutation({ mutationFn: () => analysisService.create(apiBase, { region_id: selected.id, start_date: start, end_date: end, source, analysis_type: type }) });
  const jobId = mutation.data?.id;
  const jobQuery = useQuery({ queryKey: ['analysis-job', apiBase, jobId], queryFn: () => { if (!jobId) throw new Error('No job selected'); return analysisService.get(apiBase, jobId); }, enabled: !!jobId && connected, retry: false, refetchInterval: query => { const status = query.state.data?.status; return status === 'completed' || status === 'failed' ? false : 3000; } });
  const job = jobQuery.data ?? mutation.data;
  const validDates = !!start && !!end && start < end;
  const activeCategory = categories.find(item => item.id === type) ?? categories[0];
  return (
    <div className="page">
      <PageHeader eyebrow="EARTH CHANGE INTELLIGENCE / ECI" title="Change Intelligence" description="Observation comparison and evidence-led analysis." />
      <BackendNotice />
      <div className="analysis-tabs" role="group" aria-label="Analysis category">
        {categories.map(({ id, name, icon: Icon }) => (
          <Button variant="ghost" className="analysis-tab" key={id} aria-pressed={type === id} onClick={() => { setType(id); mutation.reset(); }}>
            <Icon /><span><strong>{name}</strong><small>{categories.find(item => item.id === id)?.scope.split(' · ')[0]}</small></span>
          </Button>
        ))}
      </div>
      <div className="analysis-layout">
        <form className="analysis-form" onSubmit={e => { e.preventDefault(); if (connected && validDates) mutation.mutate(); }}>
          <h2>Analysis parameters</h2>
          <p className="text-xs text-muted-foreground mb-5 leading-relaxed">{activeCategory.scope}</p>
          <label className="field">Monitoring region<RegionSelect onChange={() => mutation.reset()} /></label>
          <label className="field">Before observation<input aria-label="Before date" className="field-input" type="date" required value={start} onChange={e => { setStart(e.target.value); mutation.reset(); }} /></label>
          <label className="field">After observation<input aria-label="After date" className="field-input" type="date" required min={start} value={end} onChange={e => { setEnd(e.target.value); mutation.reset(); }} /></label>
          <label className="field">Satellite source<select aria-label="Analysis satellite source" className="field-select" value={source} onChange={e => { setSource(e.target.value); mutation.reset(); }}><option value="sentinel-2-l2a">Sentinel-2 Level-2A</option><option value="sentinel-1">Sentinel-1</option><option value="landsat">NASA Landsat</option></select></label>
          {type === 'vegetation' && <div className="formula-box">NDVI = (NIR − Red) / (NIR + Red)</div>}
          {type === 'water' && <div className="formula-box">McFeeters NDWI<br />(Green − NIR) / (Green + NIR)<br />MNDWI<br />(Green − SWIR) / (Green + SWIR)</div>}
          {start && end && !validDates && <p className="inline-error">The after date must be later than the before date.</p>}
          <Button type="submit" className="w-full" disabled={!connected || !validDates || mutation.isPending}>{mutation.isPending ? <Loader2 className="animate-spin" /> : <Play />}{mutation.isPending ? 'Submitting…' : 'Run analysis'}</Button>
          {mutation.error && <p role="alert" className="inline-error">{mutation.error.message}</p>}
          <p className="text-muted-foreground text-xs mt-4 leading-relaxed">{connected ? 'Results are returned by the geospatial processor.' : 'Processing unavailable · Backend offline'}</p>
        </form>
        <section>
          <SectionTitle aside={<span>{selected.name}</span>}>Observation comparison</SectionTitle>
          <ObservationComparison before={job?.before_image_url} after={job?.after_image_url} beforeLabel={start || 'BEFORE'} afterLabel={end || 'AFTER'} />
          <div className="result-strip mt-4"><strong>Processing status</strong><span className={job?.status === 'failed' ? 'text-warning' : ''}>{job ? `${job.status.toUpperCase()} · ${job.id}` : 'NO ANALYSIS SUBMITTED'}</span></div>
          {job?.progress !== undefined && <div className="processing-progress"><label className="text-xs text-muted-foreground" htmlFor="analysis-progress">Backend progress · {job.progress}%</label><progress id="analysis-progress" value={job.progress} max={100} className="w-full" /></div>}
          <div className="meta-grid mt-4"><div className="meta-box"><span>Satellite / processing</span><strong>{job?.source ?? 'Unavailable'}</strong><small className="text-muted-foreground">{job?.processing_level ?? 'Processing level unavailable'}</small></div><div className="meta-box"><span>Confidence</span><strong>{job?.confidence === undefined ? 'Unavailable' : String(job.confidence)}</strong></div><div className="meta-box"><span>Uncertainty</span><strong>{job?.uncertainty ?? 'Unavailable'}</strong></div></div>
          {job?.summary && <p className="text-sm mb-4">{job.summary}</p>}
          {jobQuery.error && <p role="alert" className="inline-error">{jobQuery.error.message}</p>}
          {job?.error && <p className="inline-error">{job.error}</p>}
          <div className="mt-6">
            <SectionTitle>Results visualization</SectionTitle>
            <AnalysisChart series={job?.series} unit={job?.unit} />
          </div>
          <div className="mt-6">
            <SectionTitle aside={<ShieldCheck size={14} />}>Evidence & validation</SectionTitle>
            {job?.evidence_ids?.length ? job.evidence_ids.map(id => <Button asChild variant="outline" size="sm" key={id}><Link to="/evidence" search={{ event: id }}>{id}<ArrowUpRight /></Link></Button>) : <p className="text-muted-foreground text-xs">No evidence references returned. Processing output is not a verified change event until its evidence is validated.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}
