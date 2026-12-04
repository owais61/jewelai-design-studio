import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, Navigate, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Gem } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import necklaceAsset from "@/assets/necklace.jpg.asset.json";
import {
  authenticateDemoUser,
  DEMO_PASSWORD,
  DEMO_USERS,
  endDemoSession,
  getCurrentDemoUser,
  startDemoSession,
  type DemoUser,
} from "@/lib/jewelai";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in | JewelAI" },
      { name: "description", content: "Sign in to your private JewelAI jewellery design studio." },
      { property: "og:title", content: "Sign in | JewelAI" },
      { property: "og:description", content: "Sign in to your private JewelAI jewellery design studio." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [activeUser, setActiveUser] = useState<DemoUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const user = getCurrentDemoUser();
    setActiveUser(user);
    setReady(true);
  }, []);

  if (!ready) {
    return <div className="loading-screen"><span className="loading-spinner" /></div>;
  }

  if (activeUser) {
    return <Navigate to="/design" replace />;
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const user = authenticateDemoUser(email, password);
    if (!user) {
      setError("Those demo credentials don’t match. Choose an account below to fill them in.");
      toast.error("Check your demo sign-in details");
      return;
    }

    endDemoSession();
    startDemoSession(user);
    setActiveUser(user);
    toast.success(`Welcome, ${user.name}`);
    void navigate({ to: "/design" });
  };

  const selectDemoUser = (user: DemoUser) => {
    setEmail(user.email);
    setPassword(DEMO_PASSWORD);
    setError("");
  };

  return (
    <main className="login-layout">
      <section className="login-visual" aria-label="JewelAI jewellery studio">
        <img src={necklaceAsset.url} alt="A handcrafted gold necklace with a dark gemstone pendant" />
        <div className="login-visual-copy">
          <Link to="/" className="brand-link" aria-label="JewelAI home">
            <span className="brand-mark"><Gem size={18} strokeWidth={1.5} /></span>
            <span className="brand-name">JewelAI</span>
          </Link>
          <h1>Made to be yours.</h1>
          <p>A private design studio for independent jewellers.</p>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-wrap">
          <p className="eyebrow">PRIVATE STUDIO</p>
          <h2>Welcome back.</h2>
          <p className="login-lead">Sign in to your jeweller workspace.</p>

          <form onSubmit={handleSubmit} className="login-fields">
            <div>
              <label className="field-label" htmlFor="login-email">Email address</label>
              <Input
                id="login-email"
                className="login-input"
                type="email"
                autoComplete="username"
                placeholder="name@jewelai.demo"
                value={email}
                onChange={(event) => setEmail(event.currentTarget.value)}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="login-password">Password</label>
              <Input
                id="login-password"
                className="login-input"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.currentTarget.value)}
                required
              />
            </div>
            {error ? <p className="login-error" role="alert">{error}</p> : null}
            <Button className="login-submit" type="submit">
              Enter studio <ArrowRight aria-hidden="true" />
            </Button>
          </form>

          <div className="demo-divider">Demo accounts</div>
          <div className="demo-user-list" aria-label="Choose a demo jeweller">
            {DEMO_USERS.map((user) => (
              <Button
                key={user.id}
                className="demo-user-button"
                type="button"
                variant="outline"
                onClick={() => selectDemoUser(user)}
              >
                <span>
                  <span className="demo-user-name">{user.name}</span>
                  <span className="demo-user-email">{user.email}</span>
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </Button>
            ))}
          </div>
          <p className="demo-password-note">Demo password for all accounts: {DEMO_PASSWORD}</p>
        </div>
      </section>
    </main>
  );
}