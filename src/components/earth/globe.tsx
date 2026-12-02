import { useEffect, useRef, useState } from 'react';
import type { Viewer } from 'cesium';
import { Plus, Minus, LocateFixed, Maximize, Loader2, Globe2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWorkspace } from '@/components/workspace/context';
interface Props { overview?: boolean; showMarkers?: boolean; showBasemap?: boolean; }
export function EarthGlobe({ overview = false, showMarkers = true, showBasemap = true }: Props) {
  const mount = useRef<HTMLDivElement>(null);
  const wrapper = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const { regions, selected, selectRegion } = useWorkspace();
  const regionRef = useRef({ regions, selected, selectRegion });
  regionRef.current = { regions, selected, selectRegion };
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    let cancelled = false;
    let cleanup = () => {};
    async function initialize() {
      try {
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
          skyBox: false, requestRenderMode: true, contextOptions: { webgl: { alpha: true } },
        });
        viewerRef.current = viewer;
        viewer.scene.backgroundColor = tokenColor('--earth-background');
        viewer.scene.globe.baseColor = tokenColor('--earth-background');
        viewer.scene.globe.enableLighting = false;
        viewer.scene.screenSpaceCameraController.minimumZoomDistance = 500;
        viewer.scene.screenSpaceCameraController.maximumZoomDistance = 40000000;
        viewer.camera.setView({ destination: C.Cartesian3.fromDegrees(34, 9, overview ? 21500000 : 11000000) });
        for (const region of regionRef.current.regions) {
          const selected = region.id === regionRef.current.selected.id;
          viewer.entities.add({ id: region.id, position: C.Cartesian3.fromDegrees(region.longitude, region.latitude, 2000),
            point: { pixelSize: selected ? 9 : 6, color: tokenColor('--earth-marker'), outlineColor: tokenColor('--earth-outline'), outlineWidth: 3, disableDepthTestDistance: Number.POSITIVE_INFINITY },
            label: { text: region.name.toUpperCase(), font: '10px IBM Plex Mono', fillColor: tokenColor('--earth-label'), outlineColor: tokenColor('--earth-outline'), outlineWidth: 3, style: C.LabelStyle.FILL_AND_OUTLINE, pixelOffset: new C.Cartesian2(12, -12), horizontalOrigin: C.HorizontalOrigin.LEFT, show: selected, disableDepthTestDistance: Number.POSITIVE_INFINITY },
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
        const imagery = await C.TileMapServiceImageryProvider.fromUrl('/cesium/Assets/Textures/NaturalEarthII');
        if (cancelled || viewer.isDestroyed()) return;
        const layer = viewer.imageryLayers.addImageryProvider(imagery);
        layer.brightness = .9;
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
        entity.show = showMarkers;
        if (entity.label) entity.label.show = new C.ConstantProperty(entity.id === selected.id);
        if (entity.point) entity.point.pixelSize = new C.ConstantProperty(entity.id === selected.id ? 10 : 6);
      }
      for (let i = 0; i < viewer.imageryLayers.length; i++) viewer.imageryLayers.get(i).show = showBasemap;
      viewer.camera.flyTo({ destination: C.Cartesian3.fromDegrees(selected.longitude, selected.latitude, overview ? 21500000 : 1800000), duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1.4 });
      viewer.scene.requestRender();
    }
    void update();
  }, [selected, loaded, showMarkers, showBasemap, overview]);
  function zoom(direction: number) { const viewer = viewerRef.current; if (!viewer || viewer.isDestroyed()) return; const distance = viewer.camera.positionCartographic.height * .28; if (direction > 0) viewer.camera.zoomIn(distance); else viewer.camera.zoomOut(distance); viewer.scene.requestRender(); }
  async function reset() { const viewer = viewerRef.current; if (!viewer || viewer.isDestroyed()) return; const C = await import('cesium'); if (viewer.isDestroyed()) return; viewer.camera.flyTo({ destination: C.Cartesian3.fromDegrees(34, 9, 21500000), duration: .9 }); }
  return <div className="earth-view" ref={wrapper} data-globe-loaded={loaded}>
    <div ref={mount} className="cesium-container" aria-label="Interactive 3D Earth, Ethiopia monitoring locations" />
    {!loaded && <div className="earth-loading">{error ? <Globe2 size={35} /> : <Loader2 size={26} className="animate-spin" />}<span>{error || 'Initializing Earth…'}</span></div>}
    <div className="earth-controls"><Button variant="ghost" size="icon" title="Zoom in" aria-label="Zoom in" onClick={() => zoom(1)} disabled={!loaded}><Plus /></Button><Button variant="ghost" size="icon" title="Zoom out" aria-label="Zoom out" onClick={() => zoom(-1)} disabled={!loaded}><Minus /></Button><Button variant="ghost" size="icon" title="Global view" aria-label="Global view" onClick={() => void reset()} disabled={!loaded}><LocateFixed /></Button><Button variant="ghost" size="icon" title="Fullscreen Earth" aria-label="Fullscreen Earth" onClick={() => { if (document.fullscreenElement) void document.exitFullscreen(); else void wrapper.current?.requestFullscreen(); }} disabled={!loaded}><Maximize /></Button></div>
  </div>;
}
