import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { CommandPalette } from "./components/CommandPalette";
import { AuthModal } from "./components/AuthModal";
import { CreateProjectModal } from "./components/CreateProjectModal";
import { ProjectDetailModal } from "./components/ProjectDetailModal";
import { ProfileDetailModal } from "./components/ProfileDetailModal";
import { EditProfileModal } from "./components/EditProfileModal";
import { LogoutConfirmModal } from "./components/LogoutConfirmModal";
import { ToastContainer } from "./components/ToastContainer";
import { HomePage } from "./pages/HomePage";
import { DiscoverPage } from "./pages/DiscoverPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { WorkspacePage } from "./pages/WorkspacePage";
import { useAppStore } from "./store/useAppStore";

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, search]);
  return null;
}

function ThemeSync() {
  const theme = useAppStore((s) => s.theme);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#0a0a0b" : "#f5f4f0");
    }
  }, [theme]);
  return null;
}

function SupabaseBootstrap() {
  const initSupabase = useAppStore((s) => s.initSupabase);
  useEffect(() => {
    return initSupabase();
  }, [initSupabase]);
  return null;
}

function SchemaBanner() {
  const dbStatus = useAppStore((s) => s.dbStatus);
  const dbError = useAppStore((s) => s.dbError);
  if (dbStatus !== "needs_schema" && dbStatus !== "error") return null;

  return (
    <div className="border-b border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-center text-xs text-amber-300">
      <strong>Database setup required:</strong>{" "}
      {dbError ??
        "Run supabase/schema.sql in your Supabase SQL Editor to enable live projects and profiles."}
    </div>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#0a0a0b] text-zinc-100 transition-colors duration-200">
      <SupabaseBootstrap />
      <ThemeSync />
      <ScrollToTop />
      <Navbar />
      <SchemaBanner />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<DiscoverPage />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/workspace" element={<WorkspacePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />

      {/* Global Overlays */}
      <CommandPalette />
      <AuthModal />
      <CreateProjectModal />
      <ProjectDetailModal />
      <ProfileDetailModal />
      <EditProfileModal />
      <LogoutConfirmModal />
      <ToastContainer />
    </div>
  );
}
