import {
  AlertTriangle,
  BarChart3,
  BookMarked,
  BookOpen,
  ClipboardList,
  Database,
  Download,
  FileCheck2,
  Flame,
  GraduationCap,
  History,
  Home,
  Info,
  Menu,
  RefreshCw,
  Share2,
  ShieldAlert,
  Sliders,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { AppRoute } from '../types/exam';

interface AppShellProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  isOnline: boolean;
  offlineCached?: boolean;
  canInstall?: boolean;
  onInstallClick?: () => void;
  updateAvailable?: boolean;
  onApplyUpdate?: () => void;
  onShareClick?: () => void;
  hideChrome?: boolean;
  pageTitle: string;
  children: ReactNode;
}

interface NavItem {
  route: AppRoute;
  label: string;
  icon: ReactNode;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: 'Overview',
    items: [
      { route: 'home', label: 'Home Dashboard', icon: <Home size={17} /> },
      { route: 'daily-practice', label: 'Daily Practice Quiz', icon: <Flame size={17} /> },
      { route: 'test-series', label: 'Test Series', icon: <ClipboardList size={17} /> },
    ],
  },
  {
    title: 'Exam Categories',
    items: [
      { route: 'class-6-8', label: 'Class 6–8 Prep', icon: <GraduationCap size={17} /> },
      { route: 'class-9-10', label: 'Class 9–10 Prep', icon: <BookOpen size={17} /> },
      {
        route: 'pending-pyqs',
        label: 'Pending Class PYQs',
        icon: <ShieldAlert size={17} />,
      },
    ],
  },
  {
    title: 'Practice & Revision',
    items: [
      { route: 'question-bank', label: 'Question Bank', icon: <Database size={17} /> },
      { route: 'bookmarks', label: 'Bookmarks', icon: <BookMarked size={17} /> },
      { route: 'mistakes', label: 'My Mistakes', icon: <AlertTriangle size={17} /> },
      { route: 'history', label: 'Test History', icon: <History size={17} /> },
      { route: 'analytics', label: 'Performance Analysis', icon: <BarChart3 size={17} /> },
    ],
  },
  {
    title: 'Reference & Tools',
    items: [
      { route: 'resources', label: 'Study Resources', icon: <FileCheck2 size={17} /> },
      { route: 'admin', label: 'Admin & Backups', icon: <Sliders size={17} /> },
      { route: 'about', label: 'About the App', icon: <Info size={17} /> },
    ],
  },
];

const MOBILE_BOTTOM_ITEMS: Array<{ route: AppRoute; label: string; icon: ReactNode }> = [
  { route: 'home', label: 'Home', icon: <Home size={18} /> },
  { route: 'class-6-8', label: '6–8', icon: <GraduationCap size={18} /> },
  { route: 'class-9-10', label: '9–10', icon: <BookOpen size={18} /> },
  { route: 'test-series', label: 'Tests', icon: <ClipboardList size={18} /> },
  { route: 'analytics', label: 'Stats', icon: <BarChart3 size={18} /> },
];

export function AppShell({
  currentRoute,
  onNavigate,
  isOnline,
  offlineCached = false,
  canInstall = false,
  onInstallClick,
  updateAvailable = false,
  onApplyUpdate,
  onShareClick,
  hideChrome = false,
  pageTitle,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (hideChrome) {
    return <main style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>{children}</main>;
  }

  const handleSelect = (route: AppRoute) => {
    onNavigate(route);
    setDrawerOpen(false);
  };

  return (
    <div className="app-shell">
      {drawerOpen && <div className="sidebar-backdrop" onClick={() => setDrawerOpen(false)} />}

      <aside className={`sidebar ${drawerOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="sidebar-brand">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div className="sidebar-brand-title">BPSC TRE-4 English Prep</div>
            <button
              type="button"
              className="mobile-menu-btn"
              style={{ background: 'transparent', borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }}
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
            >
              <X size={18} />
            </button>
          </div>
          <div className="sidebar-brand-tagline">Prepare Smart. Practice More. Improve Every Day.</div>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              <div className="sidebar-group-label">{group.title}</div>
              {group.items.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  className={`nav-item-btn ${currentRoute === item.route ? 'active' : ''}`}
                  onClick={() => handleSelect(item.route)}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <div className="topbar-title">{pageTitle}</div>
          </div>

          <div className="topbar-right">
            {updateAvailable && onApplyUpdate && (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={onApplyUpdate}
              >
                <RefreshCw size={13} /> Reload Update
              </button>
            )}
            {canInstall && onInstallClick && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onInstallClick}
              >
                <Download size={13} /> Install App
              </button>
            )}
            {onShareClick && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onShareClick}
                aria-label="Share app link"
              >
                <Share2 size={13} /> Share
              </button>
            )}
            <span className="badge badge-primary hide-mobile-badge">No Login</span>
            {offlineCached && (
              <span className="badge badge-neutral hide-mobile-badge">Cached Offline</span>
            )}
            <span className={`badge ${isOnline ? 'badge-success' : 'badge-warning'}`}>
              {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
              {isOnline ? 'Online' : 'Offline'}
            </span>
          </div>
        </header>

        <div className="content-container">
          {children}
        </div>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Quick mobile navigation">
        {MOBILE_BOTTOM_ITEMS.map((item) => (
          <button
            key={item.route}
            type="button"
            className={`bottom-nav-btn ${currentRoute === item.route ? 'active' : ''}`}
            onClick={() => handleSelect(item.route)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
