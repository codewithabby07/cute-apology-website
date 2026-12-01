import React, { useState, useEffect, lazy, Suspense } from "react";
import { platformApi } from "./lib/supabase.js";
import { Lock } from "lucide-react";

// Lazy-load heavy components so the initial JS parse is minimal
const BirthdayWishHome = lazy(() => import("./components/BirthdayWish.jsx"));
const PersonalizedView = lazy(() => import("./components/PersonalizedView.jsx"));
const AdminLogin = lazy(() => import("./components/Admin/AdminLogin.jsx"));
const AdminDashboard = lazy(() => import("./components/Admin/AdminDashboard.jsx"));

// Minimal spinner shown while a lazy chunk is loading
function ChunkLoader({ dark = false }) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: dark ? "#0f1117" : "#FBF5F4"
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: "50%",
          border: "3px solid rgba(238,149,187,0.25)",
          borderTopColor: "#d84b5a",
          animation: "spin 0.7s linear infinite"
        }}
      />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

function parseCurrentRoute() {
  if (typeof window === "undefined") {
    return { type: "home" };
  }

  const path = window.location.pathname || "";
  const hash = window.location.hash || "";
  const search = window.location.search || "";

  // 1. Admin route detection
  if (
    path.startsWith("/admin") ||
    hash.startsWith("#/admin") ||
    hash.startsWith("#admin") ||
    search.includes("admin=true")
  ) {
    return { type: "admin" };
  }

  // 2. Personalized link slug detection (/p/:slug or #/p/:slug)
  if (path.startsWith("/p/")) {
    const slug = path.replace("/p/", "").split("/")[0].split("?")[0];
    if (slug) {
      return { type: "personalized", slug };
    }
  }

  if (hash.startsWith("#/p/")) {
    const slug = hash.replace("#/p/", "").split("/")[0].split("?")[0];
    if (slug) {
      return { type: "personalized", slug };
    }
  }

  // 3. Default to public home (Cute Apology Website with dynamic ?from= & ?to= support)
  return { type: "home" };
}

function getCachedLocalSession() {
  try {
    const raw = localStorage.getItem("cutiepage_admin_auth_session");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.user?.app_metadata?.provider === "quick-dev") {
      localStorage.removeItem("cutiepage_admin_auth_session");
      return null;
    }
    return parsed;
  } catch (e) {
    return null;
  }
}

export default function App() {
  const [route, setRoute] = useState(() => parseCurrentRoute());
  const [session, setSession] = useState(() => getCachedLocalSession());
  const [sessionChecking, setSessionChecking] = useState(() => !getCachedLocalSession());

  // Monitor URL route changes
  useEffect(() => {
    const handleLocationChange = () => {
      setRoute(parseCurrentRoute());
    };

    window.addEventListener("popstate", handleLocationChange);
    window.addEventListener("hashchange", handleLocationChange);
    return () => {
      window.removeEventListener("popstate", handleLocationChange);
      window.removeEventListener("hashchange", handleLocationChange);
    };
  }, []);

  // Check admin session
  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      try {
        const currentSession = await platformApi.getSession();
        if (isMounted) {
          setSession(currentSession);
          setSessionChecking(false);
        }
      } catch (e) {
        if (isMounted) setSessionChecking(false);
      }
    }
    checkAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = async () => {
    await platformApi.signOut();
    setSession(null);
  };

  // Render Admin Route
  if (route.type === "admin") {
    if (sessionChecking) {
      return <ChunkLoader dark />;
    }

    if (!session) {
      return (
        <Suspense fallback={<ChunkLoader dark />}>
          <AdminLogin onLoginSuccess={(newSession) => setSession(newSession)} />
        </Suspense>
      );
    }

    return (
      <Suspense fallback={<ChunkLoader dark />}>
        <AdminDashboard session={session} onLogout={handleLogout} />
      </Suspense>
    );
  }

  // Render Personalized Apology Route (/p/:slug)
  if (route.type === "personalized") {
    return (
      <Suspense fallback={<ChunkLoader />}>
        <PersonalizedView slug={route.slug} />
      </Suspense>
    );
  }

  // Render Home Template (Original Srishti Interactive Birthday Wish Website by default)
  const homeParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const homeReceiver = homeParams?.get("to") || homeParams?.get("name") || homeParams?.get("receiverName") || "";
  const homeSender = homeParams?.get("from") || homeParams?.get("senderName") || "";
  const hasCustomHomeParams = Boolean(homeReceiver || homeSender);

  return (
    <div className="relative">
      {hasCustomHomeParams ? (
        <Suspense fallback={<ChunkLoader />}>
          <BirthdayWishHome senderName={homeSender} receiverName={homeReceiver} customData={{}} />
        </Suspense>
      ) : (
        <div className="relative w-full min-h-screen bg-[#fff4e3] overflow-hidden">
          <iframe
            src="/birthday-wish-template/index.html"
            title="Happy Birthday Srishti"
            className="w-full h-screen border-0 block"
            allow="autoplay; camera; microphone"
          />
        </div>
      )}

      {/* Discreet Admin Quick-Access Shortcut Button in top-left */}
      <a
        href="/admin"
        title="Admin Portal"
        className="fixed top-3 left-3 z-50 p-2 rounded-full bg-white/70 hover:bg-white text-gray-400 hover:text-[#d84b5a] shadow-sm backdrop-blur-sm border border-[#f1dede] transition"
      >
        <Lock className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}
