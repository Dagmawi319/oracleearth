import { useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Globe2 } from 'lucide-react';
import { pageHead } from '@/lib/head';
import { EarthGlobe } from '@/components/earth/globe';
import { PageHeader, RegionList, RegionDetails } from '@/components/workspace/common';
import { useWorkspace } from '@/components/workspace/context';
import { coordinates } from '@/lib/regions';
export const Route = createFileRoute('/explorer')({ head: () => pageHead('Earth Explorer', 'Interactive Cesium Earth and Ethiopia pilot monitoring locations.'), component: Explorer });
function Explorer() {
  const { selected } = useWorkspace(); const [markers, setMarkers] = useState(true); const [basemap, setBasemap] = useState(true);
  return <><div className="page pb-0"><PageHeader eyebrow="GEOSPATIAL WORKSPACE" title="Earth Explorer" description="Ethiopia · Pilot monitoring region"><span className="reference-tag text-muted-foreground flex items-center gap-2 text-xs"><Globe2 size={15} />3D EARTH</span></PageHeader></div><div className="explorer-layout"><div className="explorer-globe"><EarthGlobe showMarkers={markers} onToggleMarkers={() => setMarkers(prev => !prev)} showBasemap={basemap} /><div className="explorer-location"><strong>{selected.name}</strong>{coordinates(selected)}</div><div className="earth-bottom"><div><span>WGS 84 · GEOGRAPHIC COORDINATES</span></div><span className="reference-tag">OPENSTREETMAP · REFERENCE BASEMAP</span></div></div><aside className="explorer-panel"><div className="panel-section"><h2>Monitoring locations</h2><RegionList compact /></div><div className="panel-section"><RegionDetails region={selected} /></div><div className="panel-section"><h2>Map layers</h2><label className="layer-row">OpenStreetMap reference<input type="checkbox" checked={basemap} onChange={e => setBasemap(e.target.checked)} /></label><label className="layer-row">Monitoring markers<input type="checkbox" checked={markers} onChange={e => setMarkers(e.target.checked)} /></label><div className="layer-row">Satellite observations<span>Unavailable</span></div></div><div className="panel-section"><label className="field">Satellite source<select className="field-select" aria-label="Explorer satellite source" disabled><option>Awaiting data source</option></select></label><label className="field">Observation date<input className="field-input" aria-label="Explorer observation date" type="date" disabled /></label></div></aside></div></>;
}
