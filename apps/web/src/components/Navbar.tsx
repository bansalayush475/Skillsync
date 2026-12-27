import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import {
  BrandMark,
  GoogleIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SunIcon,
  XIcon,
} from "./Icons";
import { Avatar } from "./Avatar";
import { NotificationBell } from "./NotificationBell";

const NAV_ITEMS = [
  { to: "/discover", label: "Discover" },
  { to: "/projects", label: "Projects" },
  { to: "/workspace", label: "Workspace" },
];

export function Navbar() {
  const user = useAppStore((s) => s.user);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const openAuth = useAppStore((s) => s.openAuth);
  const setProfileModalOpen = useAppStore((s) => s.setProfileModalOpen);
  const setLogoutConfirmOpen = useAppStore((s) => s.setLogoutConfirmOpen);
  const setCommandOpen = useAppStore((s) => s.setCommandOpen);
  const setCreateProjectOpen = useAppStore((s) => s.setCreateProjectOpen);
  const pendingApps = useAppStore(
    (s) => s.applications.filter((a) => a.status === "PENDING").length
  );

  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#09090b]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Nav */}
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-white no-underline transition hover:opacity-90"
          >
            <BrandMark className="h-7 w-7" />
            <span className="text-[15px] font-semibold tracking-tight">SkillSync</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative flex items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                    isActive
                      ? "bg-white/[0.08] text-white"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                  }`
                }
              >
                {item.label}
                {item.to === "/workspace" && pendingApps > 0 && (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-indigo-500/20 px-1 font-mono text-[10px] font-medium text-indigo-300">
                    {pendingApps}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Right: Search + Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="hidden items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-400 transition hover:border-white/15 hover:bg-white/[0.06] hover:text-zinc-200 lg:flex"
          >
            <SearchIcon className="h-3.5 w-3.5" />
            <span>Search anything...</span>
            <kbd className="rounded border border-white/10 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open search"
            className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition hover:text-white lg:hidden"
          >
            <SearchIcon className="h-3.5 w-3.5" />
          </button>

          <NotificationBell />

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to day theme" : "Switch to night theme"}
            title={theme === "dark" ? "Day mode" : "Night mode"}
            className="group grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
          >
            {theme === "dark" ? (
              <SunIcon className="h-4 w-4 transition-transform duration-300 group-hover:rotate-45" />
            ) : (
              <MoonIcon className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-12" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setCreateProjectOpen(true)}
            className="hidden items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-[13px] font-medium text-zinc-200 transition hover:border-white/20 hover:bg-white/[0.08] sm:inline-flex"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            <span>Post project</span>
          </button>

          {user ? (
            <div className="hidden items-center gap-2 border-l border-white/10 pl-2.5 sm:flex">
              <button
                type="button"
                onClick={() => setProfileModalOpen(true)}
                title="Edit your profile"
                className="flex items-center gap-2 rounded-lg px-2 py-1 text-left transition hover:bg-white/[0.06]"
              >
                <div className="relative">
                  <Avatar initials={user.initials} avatarUrl={user.avatarUrl} size="sm" />
                  {user.provider === "google" && (
                    <span
                      title="Signed in with Google"
                      className="google-badge-bg absolute -bottom-0.5 -right-0.5 grid h-3.5 w-3.5 place-items-center rounded-full border border-zinc-200/80 shadow-sm"
                    >
                      <GoogleIcon className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>
                <div className="hidden leading-tight xl:block">
                  <p className="text-xs font-medium text-zinc-100">{user.fullName}</p>
                  <p className="text-[11px] text-zinc-500">Edit profile</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(true)}
                title="Sign out"
                aria-label="Sign out"
                className="grid h-8 w-8 place-items-center rounded-lg text-zinc-400 transition hover:bg-white/[0.06] hover:text-rose-300"
              >
                <LogOutIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => openAuth("signin")}
                className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-zinc-300 transition hover:text-white"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={() => openAuth("signup")}
                className="accent-btn rounded-full px-4 py-1.5 text-[13px] font-semibold"
              >
                Get started
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] text-zinc-300 md:hidden"
          >
            {mobileOpen ? <XIcon className="h-4 w-4" /> : <MenuIcon className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-white/[0.07] bg-[#0c0c10] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                    isActive ? "bg-white/[0.08] text-white" : "text-zinc-400 hover:bg-white/[0.04]"
                  }`
                }
              >
                <span>{item.label}</span>
                {item.to === "/workspace" && pendingApps > 0 && (
                  <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 font-mono text-[10px] text-indigo-300">
                    {pendingApps} pending
                  </span>
                )}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/[0.07] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                setCreateProjectOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-white"
            >
              <PlusIcon className="h-4 w-4" />
              Post project
            </button>
            {user ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setProfileModalOpen(true);
                  }}
                  className="rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-zinc-200"
                >
                  Edit profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setLogoutConfirmOpen(true);
                  }}
                  className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-300"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuth("signin");
                  }}
                  className="rounded-lg border border-white/10 px-3 py-2 text-sm font-medium text-zinc-200"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    openAuth("signup");
                  }}
                  className="rounded-lg bg-white px-3 py-2 text-sm font-semibold text-zinc-950"
                >
                  Get started
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
