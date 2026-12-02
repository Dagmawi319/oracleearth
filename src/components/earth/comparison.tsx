import { useRef, useState } from 'react';
import { Slider } from '@/components/ui/slider';
import { EmptyState } from '@/components/workspace/common';
import { safeImageUrl } from '@/lib/api/client';
export function ObservationComparison({ before, after, beforeLabel = 'BEFORE', afterLabel = 'AFTER' }: { before?: string | undefined; after?: string | undefined; beforeLabel?: string; afterLabel?: string }) {
  const [split, setSplit] = useState(50);
  const [failed, setFailed] = useState(false);
  const comparison = useRef<HTMLDivElement>(null);
  const beforeUrl = safeImageUrl(before); const afterUrl = safeImageUrl(after);
  const available = beforeUrl && afterUrl && !failed;
  function change(value: number[]) { const next = value[0]; if (next === undefined) return; setSplit(next); comparison.current?.style.setProperty('--comparison-split', `${next}%`); }
  return <><div className="comparison" ref={comparison}><span className="comparison-tag">{beforeLabel}</span><span className="comparison-tag after">{afterLabel}</span>{available ? <><img className="comparison-before" src={beforeUrl} alt="Before observation from the backend" onError={() => setFailed(true)} /><img className="comparison-after" src={afterUrl} alt="After observation from the backend" onError={() => setFailed(true)} /><div className="comparison-line" /></> : <div className="comparison-empty"><div><EmptyState title="Before observation" description={failed ? 'Observation imagery could not be loaded.' : 'No acquired scene available.'} /></div><div><EmptyState title="After observation" description={failed ? 'Observation imagery could not be loaded.' : 'No acquired scene available.'} /></div></div>}</div><div className="comparison-controls"><span>{beforeLabel}</span><Slider aria-label="Observation comparison position" value={[split]} onValueChange={change} min={0} max={100} step={1} disabled={!available} /><span>{afterLabel}</span></div></>;
}
