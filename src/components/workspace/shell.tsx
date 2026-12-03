import { useState, type ReactNode } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { Orbit, LayoutDashboard, Globe2, ScanLine, History, Sparkles, Fingerprint, Files, Settings2, ChevronsUpDown, ChevronLeft, PanelLeft, ArrowUpRight, ChevronDown, Satellite, CircleHelp, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWorkspace } from './context';
const navigation = [
  { name: 'Overview', to: '/', icon: LayoutDashboard },
  { name: 'Earth Explorer', to: '/explorer', icon: Globe2 },
  { name: 'Change Intelligence', to: '/intelligence', icon: ScanLine },
  { name: 'Earth Time Machine', to: '/time-machine', icon: History },
  { name: 'AI Copilot', to: '/copilot', icon: Sparkles },
  { name: 'Evidence Explorer', to: '/evidence', icon: Fingerprint },
  { name: 'Reports', to: '/reports', icon: Files },
  { name: 'Settings', to: '/settings', icon: Settings2 },
] as const;
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { connected, checking } = useWorkspace();
  const pathname = useRouterState({ select: state => state.location.pathname });
  return <div className={`workspace ${collapsed ? 'sidebar-mini' : ''} ${mobileOpen ? 'mobile-nav-open' : ''}`}>
    {mobileOpen && <div className="mobile-scrim" onClick={() => setMobileOpen(false)} />}
    <aside className="workspace-sidebar">
      <Link to="/" className="brand" aria-label="ORACLE EARTH home"><span className="brand-symbol"><Orbit size={28} strokeWidth={1.4} /></span><span className="sidebar-label brand-name">ORACLE<span>EARTH</span></span></Link>
      <div className="workspace-selector"><span className="workspace-avatar">E</span><div className="sidebar-label"><strong>Ethiopia Pilot</strong><span>Research workspace</span></div><ChevronsUpDown className="sidebar-label" size={14} /></div>
      <div className="sidebar-label nav-heading">INTELLIGENCE WORKSPACE</div>
      <nav aria-label="Main navigation">{navigation.map(({ name, to, icon: Icon }, index) => <Link key={to} to={to} onClick={() => setMobileOpen(false)} title={name} className={`nav-item ${pathname === to ? 'active' : ''} ${index === 4 ? 'nav-separator' : ''}`}><Icon size={18} strokeWidth={1.6} /><span className="sidebar-label">{name}</span>{name === 'AI Copilot' && <span aria-hidden="true" className="sidebar-label beta-tag">BETA</span>}</Link>)}</nav>
      <div className="sidebar-bottom"><div className="sidebar-label pilot-label"><span className="status-dot success" />ETHIOPIA PILOT PROGRAM<span>Earth Change Intelligence</span></div><Button variant="ghost" className="collapse-control" onClick={() => { setCollapsed(!collapsed); setMobileOpen(false); }} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}><ChevronLeft className={collapsed ? 'rotate-180' : ''} /><span className="sidebar-label">Collapse sidebar</span></Button><div className="sidebar-label sidebar-version"><Orbit size={13} /> ORACLE EARTH <span>v0.1</span></div></div>
    </aside>
    <div className="workspace-main"><header className="topbar"><div className="topbar-workspace"><Button variant="ghost" size="icon" title="Toggle navigation" aria-label="Toggle navigation" onClick={() => { if (window.innerWidth < 900) setMobileOpen(!mobileOpen); else setCollapsed(!collapsed); }}><PanelLeft size={17} /></Button><span className="topbar-brand">Workspace</span><span className="topbar-slash">/</span><span>Ethiopia Pilot</span><ChevronDown size={13} className="text-muted-foreground" /></div><div className="topbar-right"><span className="source-status"><Satellite size={14} />Data sources <span className="status-dot warning" /></span><Link to="/settings" className="connection-status"><span className={`status-dot ${connected ? 'success' : 'warning'}`} />{checking ? 'Connecting' : connected ? 'Backend connected' : 'Backend offline'}</Link><div className="topbar-divider" /><div className="profile-wrap"><Button variant="ghost" size="icon" className="profile-button" title="Workspace profile" aria-label="Workspace profile" onClick={() => setProfileOpen(!profileOpen)}>ER</Button>{profileOpen && <div className="profile-menu"><strong>Ethiopia Research</strong><span>Local workspace · No account connected</span><Button asChild variant="ghost" size="sm"><Link to="/settings" onClick={() => setProfileOpen(false)}>Workspace settings <ArrowUpRight /></Link></Button></div>}</div></div></header>
    <main>{children}</main><footer className="workspace-footer"><span><span className="status-dot" /> EVIDENCE-FIRST EARTH INTELLIGENCE</span><span><CircleHelp size={13} /> Reference cartography is not an observation</span></footer></div>
  </div>;
}
