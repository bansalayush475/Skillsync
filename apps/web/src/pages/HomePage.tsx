import { Link } from "react-router-dom";
import { TRACK_MARQUEE } from "../data/catalog";
import { useAppStore } from "../store/useAppStore";
import { useCountUp, useScrollReveal } from "../hooks/useScrollReveal";
import { SpotlightCard } from "../components/SpotlightCard";
import { Avatar } from "../components/Avatar";
import { TypeBadge } from "../components/Badge";
import { ArrowRightIcon, ArrowUpRightIcon, PlusIcon } from "../components/Icons";

function LiveMetric({ value, label, started }: { value: number; label: string; started: boolean }) {
  const count = useCountUp(value, started, 900);
  return (
    <div className="border-t border-white/[0.08] pt-5">
      <p className="font-display text-4xl font-bold tracking-tight text-white tabular-nums sm:text-5xl">
        {count}
      </p>
      <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-500">
        {label}
      </p>
    </div>
  );
}

export function HomePage() {
  const builders = useAppStore((s) => s.builders);
  const projects = useAppStore((s) => s.projects);
  const dbStatus = useAppStore((s) => s.dbStatus);
  const setCreateProjectOpen = useAppStore((s) => s.setCreateProjectOpen);
  const setSelectedProjectId = useAppStore((s) => s.setSelectedProjectId);
  const setSelectedBuilderId = useAppStore((s) => s.setSelectedBuilderId);
  const openAuth = useAppStore((s) => s.openAuth);

  const statsReveal = useScrollReveal<HTMLDivElement>(0.15);
  const projectsReveal = useScrollReveal<HTMLElement>(0.1);
  const buildersReveal = useScrollReveal<HTMLElement>(0.1);
  const ctaReveal = useScrollReveal<HTMLElement>(0.15);

  const openSeats = projects.reduce(
    (sum, p) => sum + p.roles.reduce((rs, r) => rs + Math.max(0, r.openings - r.filled), 0),
    0
  );
  const campusCount = new Set(
    [...builders.map((b) => b.university), ...projects.map((p) => p.university)].filter(Boolean)
  ).size;

  const liveProjects = projects.slice(0, 3);
  const liveBuilders = builders.slice(0, 3);

  return (
    <div className="relative overflow-x-clip">
      {/* Ambient kinetic backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[760px] bg-grid-pattern mask-radial-fade opacity-90" />
      <div className="aurora-orb-a pointer-events-none absolute left-1/2 top-[-160px] h-[460px] w-[760px] rounded-full bg-[#c8ff3e]/[0.07] blur-[130px]" />
      <div className="aurora-orb-b pointer-events-none absolute right-[-60px] top-[200px] h-[340px] w-[420px] rounded-full bg-sky-500/[0.08] blur-[120px]" />

      {/* Editorial Hero */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 sm:pt-28 lg:px-8 lg:pb-24">
        <div className="grid items-end gap-12 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <h1 className="animate-fade-up font-display text-5xl font-bold leading-[0.98] tracking-[-0.04em] text-white sm:text-7xl lg:text-[80px]">
              Find the people
              <br />
              who <span className="editorial-gradient">ship with you.</span>
            </h1>
          </div>

          <div className="animate-fade-up stagger-2 lg:pb-2">
            <p className="max-w-md text-base leading-7 text-zinc-400">
              A live collaboration directory for university engineers, researchers, and designers.
              Publish real projects, apply to open roles, and track work in one workspace backed by
              PostgreSQL.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/projects"
                className="accent-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <span>Browse projects</span>
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <button
                type="button"
                onClick={() => setCreateProjectOpen(true)}
                className="btn-magnetic inline-flex items-center gap-2 rounded-full border border-white/[0.16] bg-white/[0.03] px-5 py-3 text-sm font-medium text-zinc-100 hover:border-white/30 hover:bg-white/[0.07]"
              >
                <PlusIcon className="h-4 w-4" />
                <span>Post a project</span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Database Metrics Row */}
        <div
          ref={statsReveal.ref}
          className={`reveal mt-20 grid grid-cols-2 gap-8 md:grid-cols-4 ${
            statsReveal.visible ? "is-visible" : ""
          }`}
        >
          <LiveMetric value={projects.length} label="Live projects" started={statsReveal.visible} />
          <LiveMetric value={openSeats} label="Open seats" started={statsReveal.visible} />
          <LiveMetric value={builders.length} label="Registered builders" started={statsReveal.visible} />
          <LiveMetric value={campusCount} label="Active campuses" started={statsReveal.visible} />
        </div>
      </section>

      {/* Infinite Kinetic Marquee */}
      <div className="overflow-hidden border-y border-white/[0.08] bg-white/[0.02] py-4">
        <div className="marquee-track flex items-center gap-10 pr-10">
          {[...TRACK_MARQUEE, ...TRACK_MARQUEE].map((label, idx) => (
            <span
              key={`${label}-${idx}`}
              className="flex items-center gap-10 whitespace-nowrap font-mono text-xs font-medium tracking-[0.22em] text-zinc-400"
            >
              <span>{label}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#c8ff3e]" />
            </span>
          ))}
        </div>
      </div>

      {/* Live Projects Section */}
      <section
        ref={projectsReveal.ref}
        className={`reveal mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 ${
          projectsReveal.visible ? "is-visible" : ""
        }`}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="accent-text font-mono text-xs uppercase tracking-[0.2em]">
              Live database feed
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Open projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 transition hover:text-white"
          >
            <span>See all projects</span>
            <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {dbStatus === "loading" ? (
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((n) => (
              <div
                key={n}
                className="h-52 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]"
              />
            ))}
          </div>
        ) : liveProjects.length === 0 ? (
          <div className="showcase-beam mt-10 rounded-2xl border border-dashed border-white/[0.14] bg-white/[0.02] px-6 py-16 text-center">
            <h3 className="font-display text-xl font-semibold text-white">
              No projects published yet
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
              All dummy data has been removed. Sign in and publish the first real project directly
              to your Supabase database.
            </p>
            <button
              type="button"
              onClick={() => setCreateProjectOpen(true)}
              className="accent-btn mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Publish first project</span>
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {liveProjects.map((project, i) => {
              const seatsLeft = project.roles.reduce(
                (sum, r) => sum + Math.max(0, r.openings - r.filled),
                0
              );
              return (
                <SpotlightCard
                  key={project.id}
                  onClick={() => setSelectedProjectId(project.id)}
                  className={`card-elevated card-elevated-hover group flex cursor-pointer flex-col rounded-2xl p-6 stagger-${i + 1}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <TypeBadge type={project.type} />
                    <span className="font-mono text-xs text-zinc-400 tabular-nums">
                      {seatsLeft} open
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-semibold text-white transition group-hover:text-[#c8ff3e]">
                    {project.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-400">
                    {project.tagline}
                  </p>

                  {project.tags.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {project.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-zinc-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-auto pt-6">
                    <div className="flex items-center justify-between border-t border-white/[0.07] pt-4 text-xs">
                      <span className="text-zinc-500">{project.ownerName}</span>
                      <span className="font-medium text-zinc-200 transition group-hover:text-white">
                        Open →
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              );
            })}
          </div>
        )}
      </section>

      {/* Live Builders Section */}
      <section
        ref={buildersReveal.ref}
        className={`reveal mx-auto max-w-7xl border-t border-white/[0.08] px-4 py-20 sm:px-6 lg:px-8 ${
          buildersReveal.visible ? "is-visible" : ""
        }`}
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="accent-text font-mono text-xs uppercase tracking-[0.2em]">
              Directory
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Builders on SkillSync
            </h2>
          </div>
          <Link
            to="/discover"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-zinc-300 transition hover:text-white"
          >
            <span>Explore directory</span>
            <ArrowUpRightIcon className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        {liveBuilders.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-white/[0.14] bg-white/[0.02] px-6 py-14 text-center">
            <h3 className="font-display text-lg font-semibold text-white">No profiles yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
              Create your account with Google or email to appear in the live directory.
            </p>
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="btn-magnetic mt-5 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2 text-sm font-medium text-white hover:bg-white/[0.08]"
            >
              Create account
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {liveBuilders.map((person, i) => (
              <SpotlightCard
                key={person.id}
                onClick={() => setSelectedBuilderId(person.id)}
                className={`card-elevated card-elevated-hover group flex cursor-pointer flex-col rounded-2xl p-6 stagger-${i + 1}`}
              >
                <div className="flex items-center gap-3.5">
                  <Avatar initials={person.initials} avatarUrl={person.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-base font-semibold text-white">
                      {person.fullName}
                    </h3>
                    <p className="truncate text-xs text-zinc-500">
                      {person.university || "University Builder"}
                    </p>
                  </div>
                </div>
                <p className="mt-4 line-clamp-2 text-sm leading-6 text-zinc-400">
                  {person.headline}
                </p>
                {person.skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {person.skills.slice(0, 3).map((s) => (
                      <span
                        key={s}
                        className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-zinc-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </SpotlightCard>
            ))}
          </div>
        )}
      </section>

      {/* Bold Closing CTA */}
      <section
        ref={ctaReveal.ref}
        className={`reveal mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 ${
          ctaReveal.visible ? "is-visible" : ""
        }`}
      >
        <div className="showcase-beam relative overflow-hidden rounded-3xl border border-white/[0.12] bg-[#111114] px-6 py-16 text-center sm:px-12">
          <div className="aurora-orb-a pointer-events-none absolute left-1/2 top-0 h-56 w-[440px] rounded-full bg-[#c8ff3e]/10 blur-[110px]" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
              Start building today.
            </h2>
            <p className="mt-4 text-sm leading-7 text-zinc-400 sm:text-base">
              Sign in with Google or email. Every profile, project, application, and task is saved
              live in Supabase.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openAuth("signup")}
                className="accent-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"
              >
                <span>Create account</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
              <Link
                to="/workspace"
                className="btn-magnetic rounded-full border border-white/[0.14] bg-white/[0.04] px-6 py-3 text-sm font-medium text-zinc-200 hover:border-white/25 hover:bg-white/[0.08]"
              >
                Open workspace
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
