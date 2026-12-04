import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "@tanstack/react-router";
import { ClipboardList, Gem, Images, LogOut, PenLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import { endDemoSession, getCurrentDemoUser, type DemoUser } from "@/lib/jewelai";

const ActiveDemoUserContext = createContext<DemoUser | null>(null);

const navigationItems = [
  { to: "/design", label: "Create design", Icon: PenLine },
  { to: "/gallery", label: "My designs", Icon: Images },
  { to: "/records", label: "Design record", Icon: ClipboardList },
] as const;

export function useActiveDemoUser(): DemoUser {
  const user = useContext(ActiveDemoUserContext);
  if (!user) throw new Error("An active demo jeweller is required.");
  return user;
}

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<DemoUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(getCurrentDemoUser());
    setReady(true);
  }, []);

  if (!ready) {
    return <div className="loading-screen"><span className="loading-spinner" /></div>;
  }

  if (!user) return <Navigate to="/" replace />;

  const handleSignOut = () => {
    endDemoSession();
    setUser(null);
    void navigate({ to: "/" });
  };

  return (
    <ActiveDemoUserContext.Provider value={user}>
      <div className="studio-layout">
        <aside className="studio-sidebar">
          <Link to="/design" className="brand-link" aria-label="JewelAI studio">
            <span className="brand-mark"><Gem size={17} strokeWidth={1.5} /></span>
            <span>
              <span className="brand-name">JewelAI</span>
              <span className="brand-caption">Design studio</span>
            </span>
          </Link>
          <nav className="studio-navigation" aria-label="Studio pages">
            {navigationItems.map(({ to, label, Icon }) => {
              const active = location.pathname === to;
              return (
                <Link
                  key={to}
                  to={to}
                  className={`navigation-link ${active ? "navigation-link-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="sidebar-private-note">
            <span className="private-indicator" aria-hidden="true" />
            Private jeweller workspace
          </div>
        </aside>

        <div className="studio-main">
          <header className="studio-topbar">
            <div className="studio-identity">
              <span>Studio</span><span aria-hidden="true">/</span><strong>{user.name}</strong>
            </div>
            <div className="account-chip">
              <span className="account-monogram" aria-hidden="true">{user.name.slice(-1)}</span>
              <span>{user.name}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Sign out"
                aria-label="Sign out"
                onClick={handleSignOut}
              >
                <LogOut aria-hidden="true" />
              </Button>
            </div>
          </header>
          <main className="studio-content">{children}</main>
        </div>
      </div>
    </ActiveDemoUserContext.Provider>
  );
}