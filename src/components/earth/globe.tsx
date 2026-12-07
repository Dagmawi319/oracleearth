import { useEffect, useRef, useState } from 'react';
import type { Viewer } from 'cesium';
import { Plus, Minus, LocateFixed, Maximize, Loader2, Globe2, Map as MapIcon, MapPin, MapPinOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWorkspace, type BasemapId } from '@/components/workspace/context';
interface Props {
  overview?: boolean;
  showMarkers?: boolean;
  onToggleMarkers?: () => void;
  showBasemap?: boolean;
  basemap?: BasemapId;
}
const ETHIOPIA_CENTER = { lon: 38.6, lat: 9.2 };
export function EarthGlobe({ overview = false, showMarkers = true, onToggleMarkers, showBasemap = true, basemap = 'osm' }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const initializedSelection = useRef(false);
  const previousSelection = useRef<string | null>(null);
  const { regions, selected, selectRegion } = useWorkspace();
  const regionRef = useRef({ regions, selected, selectRegion });
  regionRef.current = { regions, selected, selectRegion };
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [mode2D, setMode2D] = useState(false);
  const [localMarkers, setLocalMarkers] = useState(true);
  const markersVisible = onToggleMarkers ? showMarkers : localMarkers;
  const handleToggleMarkers = onToggleMarkers ?? (() => setLocalMarkers(prev => !prev));
  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    async function initialize() {
      try {
        (window as unknown as { CESIUM_BASE_URL?: string }).CESIUM_BASE_URL = '/cesium';
        const C = await import('cesium');
        if (cancelled || !mount.current) return;
        function tokenColor(name: string) {
          const canvas = document.createElement('canvas'); canvas.width = 1; canvas.height = 1;
          const ctx = canvas.getContext('2d');
          if (!ctx) return C.Color.CYAN;
          ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
          ctx.fillRect(0, 0, 1, 1);
          const [r = 0, g = 0, b = 0, a = 255] = ctx.getImageData(0, 0, 1, 1).data;
          return C.Color.fromBytes(r, g, b, a);
        }
        const viewer = new C.Viewer(mount.current, {
          animation: false, timeline: false, baseLayerPicker: false, baseLayer: false,
          geocoder: false, homeButton: false, sceneModePicker: false, navigationHelpButton: false,
          fullscreenButton: false, infoBox: false, selectionIndicator: false,
          skyBox: false, requestRenderMode: true, maximumRenderTimeChange: Number.POSITIVE_INFINITY,
          contextOptions: { webgl: { alpha: true } },
        });
        viewerRef.current = viewer;
        viewer.scene.backgroundColor = tokenColor('--earth-background');
        viewer.scene.globe.baseColor = tokenColor('--earth-background');
        viewer.scene.globe.enableLighting = false;
        viewer.scene.globe.showGroundAtmosphere = true;
        viewer.scene.screenSpaceCameraController.minimumZoomDistance = 500;
        viewer.scene.screenSpaceCameraController.maximumZoomDistance = 40000000;
        viewer.camera.setView({ destination: C.Cartesian3.fromDegrees(ETHIOPIA_CENTER.lon, ETHIOPIA_CENTER.lat, overview ? 17500000 : 2800000) });
        for (const region of regionRef.current.regions) {
          const isSelected = region.id === regionRef.current.selected.id;
          const markerToken = region.category === 'Vegetation' ? '--success' : region.category === 'Urban' ? '--warning' : '--earth-marker';
          viewer.entities.add({ id: region.id, position: C.Cartesian3.fromDegrees(region.longitude, region.latitude, 2000),
            point: { pixelSize: isSelected ? 12 : 8, color: tokenColor(markerToken), outlineColor: tokenColor('--earth-outline'), outlineWidth: 3, disableDepthTestDistance: Number.POSITIVE_INFINITY },
            label: { text: region.name.toUpperCase(), font: '11px IBM Plex Mono', fillColor: tokenColor('--earth-label'), outlineColor: tokenColor('--earth-outline'), outlineWidth: 5, style: C.LabelStyle.FILL_AND_OUTLINE, pixelOffset: new C.Cartesian2(14, region.category === 'Water' ? -30 : region.category === 'Vegetation' ? 24 : -2), horizontalOrigin: C.HorizontalOrigin.LEFT, show: true, disableDepthTestDistance: Number.POSITIVE_INFINITY },
          });
        }
        const handler = new C.ScreenSpaceEventHandler(viewer.scene.canvas);
        handler.setInputAction((event: { position: import('cesium').Cartesian2 }) => {
          const picked = viewer.scene.pick(event.position);
          if (picked?.id instanceof C.Entity) {
            const region = regionRef.current.regions.find(item => item.id === picked.id.id);
            if (region) regionRef.current.selectRegion(region);
          }
        }, C.ScreenSpaceEventType.LEFT_CLICK);
        cleanup = () => { handler.destroy(); if (!viewer.isDestroyed()) viewer.destroy(); viewerRef.current = null; };
        try {
          const naturalEarth = await C.TileMapServiceImageryProvider.fromUrl('/cesium/Assets/Textures/NaturalEarthII');
          if (!cancelled && !viewer.isDestroyed()) {
            const fallbackLayer = viewer.imageryLayers.addImageryProvider(naturalEarth);
            fallbackLayer.brightness = 0.9;
          }
        } catch { /* bundled fallback optional */ }
        if (cancelled || viewer.isDestroyed()) return;
        const osm = new C.OpenStreetMapImageryProvider({ url: 'https://tile.openstreetmap.org/' });
        const osmLayer = viewer.imageryLayers.addImageryProvider(osm);
        osmLayer.brightness = 0.85;
        osmLayer.contrast = 1.08;
        osmLayer.saturation = 0.82;
        viewer.scene.requestRender();
        setLoaded(true);
      } catch (err) { if (!cancelled) setError('The 3D globe could not start. A browser with WebGL support is required.'); }
    }
    void initialize();
    return () => { cancelled = true; cleanup(); };
  }, [overview]);
  useEffect(() => {
    async function update() {
      const viewer = viewerRef.current;
      if (!viewer || !loaded || viewer.isDestroyed()) return;
      const C = await import('cesium');
      if (viewer.isDestroyed()) return;
      for (const entity of viewer.entities.values) {
        entity.show = markersVisible;
        if (entity.label) entity.label.show = new C.ConstantProperty(markersVisible);
        if (entity.point) entity.point.pixelSize = new C.ConstantProperty(entity.id === selected.id ? 12 : 8);
      }
      for (let i = 0; i < viewer.imageryLayers.length; i++) viewer.imageryLayers.get(i).show = showBasemap && (basemap === 'osm' || i === 0);
      if (initializedSelection.current && previousSelection.current !== selected.id) {
        viewer.camera.flyTo({ destination: C.Cartesian3.fromDegrees(selected.longitude, selected.latitude, overview ? 17500000 : 950000), duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.9 });
      } else {
        initializedSelection.current = true;
      }
      previousSelection.current = selected.id;
      viewer.scene.requestRender();
    }
    void update();
  }, [selected, loaded, markersVisible, showBasemap, basemap, overview]);
  function zoom(direction: number) { const viewer = viewerRef.current; if (!viewer || viewer.isDestroyed()) return; const distance = viewer.camera.positionCartographic.height * .28; if (direction > 0) viewer.camera.zoomIn(distance); else viewer.camera.zoomOut(distance); viewer.scene.requestRender(); }
  async function returnToEthiopia() {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    const C = await import('cesium');
    if (viewer.isDestroyed()) return;
    viewer.camera.flyTo({ destination: C.Cartesian3.fromDegrees(ETHIOPIA_CENTER.lon, ETHIOPIA_CENTER.lat, overview ? 17500000 : 2800000), duration: 0.9 });
  }
  function toggleSceneMode() {
    const viewer = viewerRef.current;
    if (!viewer || viewer.isDestroyed()) return;
    if (mode2D) {
      viewer.scene.morphTo3D(0.7);
      setMode2D(false);
    } else {
      viewer.scene.morphTo2D(0.7);
      setMode2D(true);
    }
    viewer.scene.requestRender();
  }
  return <div className="earth-view" ref={wrapper} data-globe-loaded={loaded} data-scene-mode={mode2D ? '2d' : '3d'} data-selected-region={selected.id}>
    <div ref={mount} className="cesium-container" aria-label="Interactive 3D Earth, Ethiopia monitoring locations" />
    {!loaded && <div className="earth-loading">{error ? <Globe2 size={35} /> : <Loader2 size={26} className="animate-spin" />}<span>{error || 'Initializing Earth…'}</span></div>}
    <div className="earth-controls">
      <Button variant="ghost" size="icon" title="Zoom in" aria-label="Zoom in" onClick={() => zoom(1)} disabled={!loaded}><Plus /></Button>
      <Button variant="ghost" size="icon" title="Zoom out" aria-label="Zoom out" onClick={() => zoom(-1)} disabled={!loaded}><Minus /></Button>
      <Button variant="ghost" size="icon" title="Return to Ethiopia" aria-label="Return to Ethiopia" onClick={() => void returnToEthiopia()} disabled={!loaded}><LocateFixed /></Button>
      <Button variant="ghost" size="icon" title={mode2D ? 'Switch to 3D globe' : 'Switch to 2D map'} aria-label={mode2D ? 'Switch to 3D globe' : 'Switch to 2D map'} onClick={toggleSceneMode} disabled={!loaded}>{mode2D ? <Globe2 /> : <MapIcon />}</Button>
      <Button variant="ghost" size="icon" title={markersVisible ? 'Hide monitoring markers' : 'Show monitoring markers'} aria-label={markersVisible ? 'Hide monitoring markers' : 'Show monitoring markers'} onClick={handleToggleMarkers} disabled={!loaded}>{markersVisible ? <MapPin /> : <MapPinOff />}</Button>
      <Button variant="ghost" size="icon" title="Fullscreen Earth" aria-label="Fullscreen Earth" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void wrapper.current?.requestFullscreen(); }} disabled={!loaded}><Maximize /></Button>
    </div>
  </div>;
}
