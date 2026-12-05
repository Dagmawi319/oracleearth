import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { Orbit, LayoutDashboard, Globe2, ScanLine, History, Sparkles, Fingerprint, Files, Settings2, ChevronLeft, PanelLeft, ArrowUpRight, Satellite, CircleHelp, X, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWorkspace } from './context';
const navigation = [
  { name: 'Overview', to: '/', icon: LayoutDashboard, group: 'observe' },
  { name: 'Earth Explorer', to: '/explorer', icon: Globe2, group: 'observe' },
  { name: 'Change Intelligence', to: '/intelligence', icon: ScanLine, group: 'observe' },
  { name: 'Earth Time Machine', to: '/time-machine', icon: History, group: 'observe' },
  { name: 'AI Copilot', to: '/copilot', icon: Sparkles, group: 'verify' },
  { name: 'Change Evidence Explorer', to: '/evidence', icon: Fingerprint, group: 'verify' },
  { name: 'Reports', to: '/reports', icon: Files, group: 'verify' },
  { name: 'Settings', to: '/settings', icon: Settings2, group: 'verify' },
] as const;
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const { connected, checking, health, selected, preferences } = useWorkspace();
  const pathname = useRouterState({ select: state => state.location.pathname });
  const currentNav = navigation.find(item => item.to === pathname) ?? navigation[0];
  const connectedSources = health?.sources?.filter(source => source.connected).length ?? 0;
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') { setMobileOpen(false); setProfileOpen(false); }
    }
    function onPointerDown(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('mousedown', onPointerDown); };
  }, []);
  return (
    <div className={`workspace ${collapsed ? 'sidebar-mini' : ''} ${mobileOpen ? 'mobile-nav-open' : ''} ${preferences.tableDensity === 'compact' ? 'density-compact' : ''}`}>
      {mobileOpen && <div className="mobile-scrim" onClick={() => setMobileOpen(false)} aria-hidden="true" />}
      <aside className="workspace-sidebar" aria-label="Workspace sidebar">
        <div className="brand-row">
          <Link to="/" className="brand" aria-label="ORACLE EARTH home" onClick={() => setMobileOpen(false)}>
            <span className="brand-symbol"><Orbit size={18} strokeWidth={1.7} /></span>
            <span className="sidebar-label brand-name">ORACLE<span>EARTH · ECI</span></span>
          </Link>
          <Button variant="ghost" size="icon" className="mobile-close-btn" aria-label="Close navigation" onClick={() => setMobileOpen(false)}><X size={16} /></Button>
        </div>
        <div className="workspace-selector">
          <span className="workspace-avatar">ET</span>
          <div className="sidebar-label"><strong>Ethiopia Pilot</strong><span>East Africa research</span></div>
        </div>
        <div className="sidebar-label nav-heading">OBSERVATION</div>
        <nav aria-label="Main navigation">
          {navigation.map(({ name, to, icon: Icon }, index) => (
            <div key={to} className={index === 4 ? 'nav-group-gap' : undefined}>
              {index === 4 && <div className="sidebar-label nav-heading">INTELLIGENCE & SYSTEM</div>}
              <Link to={to} onClick={() => setMobileOpen(false)} title={name} aria-current={pathname === to ? 'page' : undefined} className={`nav-item ${pathname === to ? 'active' : ''}`}>
                <Icon size={17} strokeWidth={1.65} />
                <span className="sidebar-label">{name}</span>
                {name === 'AI Copilot' && <span aria-hidden="true" className="sidebar-label beta-tag">BETA</span>}
              </Link>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-label pilot-label">
            <span className="status-dot success mr-2" />ETHIOPIA PILOT PROGRAM
            <span>Earth Change Intelligence</span>
          </div>
          <Button variant="ghost" className="collapse-control" onClick={() => { setCollapsed(!collapsed); setMobileOpen(false); }} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>
            <ChevronLeft size={16} className={collapsed ? 'rotate-180' : ''} />
            <span className="sidebar-label">Collapse sidebar</span>
          </Button>
          <div className="sidebar-label sidebar-version"><Orbit size={12} /> ORACLE EARTH <span>v0.2</span></div>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-workspace">
            <Button variant="ghost" size="icon" title="Toggle navigation" aria-label="Toggle navigation" onClick={() => { if (window.innerWidth <= 900) setMobileOpen(!mobileOpen); else setCollapsed(!collapsed); }}>
              <PanelLeft size={17} />
            </Button>
            <span className="topbar-brand">Ethiopia Pilot</span>
            <span className="topbar-slash">/</span>
            <span className="topbar-current">{currentNav.name}</span>
          </div>
          <div className="topbar-right">
            <Link to="/explorer" className="status-pill source-pill-desktop" title="Active monitoring region">
              <MapPin size={12} className="text-primary" />
              <span>{selected.name}</span>
            </Link>
            <Link to="/settings" className="status-pill source-pill-desktop" title="Satellite data source status">
              <Satellite size={12} />
              <span>{connected ? `${connectedSources} sources` : 'Sources offline'}</span>
              <span className={`status-dot ${connected && connectedSources > 0 ? 'success' : 'warning'}`} />
            </Link>
            <Link to="/settings" className={`status-pill ${connected ? 'connected' : 'offline'}`} title="Backend connection status">
              <span className={`status-dot ${connected ? 'success' : 'warning'}`} />
              <span>{checking ? 'Connecting' : connected ? 'Backend live' : 'Backend offline'}</span>
            </Link>
            <div className="topbar-divider" />
            <div className="profile-wrap" ref={profileRef}>
              <Button variant="ghost" size="icon" className="profile-button" title="Workspace controls" aria-label="Workspace controls" aria-expanded={profileOpen} onClick={() => setProfileOpen(prev => !prev)}>ER</Button>
              {profileOpen && (
                <div className="profile-menu" role="menu">
                  <strong>Ethiopia Research</strong>
                  <small>Local research workspace · Independent Flask backend integration</small>
                  <div className="flex flex-col gap-1">
                    <Button asChild variant="outline" size="sm" className="w-full justify-between">
                      <Link to="/settings" onClick={() => setProfileOpen(false)}>System status & settings <ArrowUpRight size={13} /></Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>
        <main>{children}</main>
        <footer className="workspace-footer">
          <span><span className="status-dot success" /> ORACLE EARTH · EVIDENCE-FIRST EARTH CHANGE INTELLIGENCE</span>
          <span><CircleHelp size={12} /> Reference cartography is not a satellite observation</span>
        </footer>
      </div>
    </div>
  );
}
