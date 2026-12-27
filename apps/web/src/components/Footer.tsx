import { Link } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import { BrandMark, GithubIcon } from "./Icons";

export function Footer() {
  const dbStatus = useAppStore((s) => s.dbStatus);
  const setCreateProjectOpen = useAppStore((s) => s.setCreateProjectOpen);
  const openAuth = useAppStore((s) => s.openAuth);

  return (
    <footer className="border-t border-white/[0.08] bg-[#0a0a0b]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 text-white no-underline">
              <BrandMark className="h-6 w-6" />
              <span className="font-display text-sm font-semibold tracking-tight">SkillSync</span>
            </Link>
            <p className="mt-4 max-w-xs text-[13px] leading-6 text-zinc-400">
              Built for university engineers, researchers, and designers to form teams and ship
              real projects together.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.02] px-3 py-1.5 text-[11px] text-zinc-400">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  dbStatus === "connected"
                    ? "live-dot bg-emerald-400"
                    : dbStatus === "needs_schema"
                      ? "bg-amber-400"
                      : dbStatus === "loading"
                        ? "bg-zinc-400"
                        : "bg-rose-400"
                }`}
              />
              <span>
                {dbStatus === "connected"
                  ? "Supabase database connected"
                  : dbStatus === "needs_schema"
                    ? "Run schema.sql to finish setup"
                    : dbStatus === "loading"
                      ? "Connecting to Supabase…"
                      : "Database connection issue"}
              </span>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Platform</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-zinc-400">
              <li>
                <Link to="/discover" className="transition hover:text-white">
                  Discover Talent
                </Link>
              </li>
              <li>
                <Link to="/projects" className="transition hover:text-white">
                  Open Projects
                </Link>
              </li>
              <li>
                <Link to="/workspace" className="transition hover:text-white">
                  Team Workspace
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCreateProjectOpen(true)}
                  className="transition hover:text-white"
                >
                  Post a Project
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Tracks</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-zinc-400">
              {[
                { label: "Hackathons", type: "HACKATHON" },
                { label: "Research Labs", type: "RESEARCH" },
                { label: "Student Startups", type: "STARTUP" },
                { label: "Open Source", type: "OPEN_SOURCE" },
                { label: "Personal Projects", type: "PERSONAL" },
              ].map((track) => (
                <li key={track.type}>
                  <Link
                    to={`/projects?type=${track.type}`}
                    onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    className="transition hover:text-white"
                  >
                    {track.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">Account</p>
            <ul className="mt-4 space-y-2.5 text-[13px] text-zinc-400">
              <li>
                <button
                  type="button"
                  onClick={() => openAuth("signin")}
                  className="transition hover:text-white"
                >
                  Sign in
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => openAuth("signup")}
                  className="transition hover:text-white"
                >
                  Create account
                </button>
              </li>
              <li>
                <a
                  href="https://github.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 transition hover:text-white"
                >
                  <GithubIcon className="h-3.5 w-3.5" />
                  <span>GitHub</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SkillSync.</p>
          <div className="flex items-center gap-5">
            <span>Supabase Auth</span>
            <span>PostgreSQL</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
