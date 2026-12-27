import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import { SpotlightCard } from "../components/SpotlightCard";
import type { ProjectType } from "../types";
import { Avatar } from "../components/Avatar";
import { TypeBadge } from "../components/Badge";
import { PlusIcon, SearchIcon } from "../components/Icons";

const TABS: Array<{ value: "ALL" | ProjectType; label: string }> = [
  { value: "ALL", label: "All projects" },
  { value: "HACKATHON", label: "Hackathons" },
  { value: "STARTUP", label: "Startups" },
  { value: "RESEARCH", label: "Research" },
  { value: "OPEN_SOURCE", label: "Open Source" },
  { value: "PERSONAL", label: "Personal" },
];

const VALID_TYPES: ReadonlyArray<ProjectType> = [
  "HACKATHON",
  "STARTUP",
  "RESEARCH",
  "OPEN_SOURCE",
  "PERSONAL",
];

export function ProjectsPage() {
  const projects = useAppStore((s) => s.projects);
  const builders = useAppStore((s) => s.builders);
  const user = useAppStore((s) => s.user);
  const applications = useAppStore((s) => s.applications);
  const dbStatus = useAppStore((s) => s.dbStatus);
  const setSelectedProjectId = useAppStore((s) => s.setSelectedProjectId);
  const setCreateProjectOpen = useAppStore((s) => s.setCreateProjectOpen);

  const [searchParams, setSearchParams] = useSearchParams();
  const rawType = searchParams.get("type")?.toUpperCase();
  const sharedProjectId = searchParams.get("project");
  const activeType: "ALL" | ProjectType =
    rawType && VALID_TYPES.includes(rawType as ProjectType) ? (rawType as ProjectType) : "ALL";
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "seats" | "match">("newest");

  // Auto-open shared project link (?project=id)
  useEffect(() => {
    if (sharedProjectId && projects.some((p) => p.id === sharedProjectId)) {
      setSelectedProjectId(sharedProjectId);
    }
  }, [sharedProjectId, projects, setSelectedProjectId]);

  const mySkills = useMemo(() => {
    const profile = builders.find((b) => b.id === user?.id);
    return new Set((profile?.skills ?? []).map((s) => s.toLowerCase()));
  }, [builders, user]);

  const countMatches = (p: (typeof projects)[number]) => {
    if (mySkills.size === 0) return 0;
    const projectSkills = new Set(
      [...p.tags, ...p.roles.flatMap((r) => r.requiredSkills)].map((s) => s.toLowerCase())
    );
    let hits = 0;
    for (const s of projectSkills) {
      if (mySkills.has(s)) hits += 1;
    }
    return hits;
  };

  const handleTypeChange = (type: "ALL" | ProjectType) => {
    const next = new URLSearchParams(searchParams);
    if (type === "ALL") {
      next.delete("type");
    } else {
      next.set("type", type);
    }
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = projects.filter((p) => {
      const matchesType = activeType === "ALL" || p.type === activeType;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.roles.some((r) => r.title.toLowerCase().includes(q));
      return matchesType && matchesQuery;
    });

    if (sortBy === "seats") {
      return [...list].sort(
        (a, b) =>
          b.roles.reduce((s, r) => s + Math.max(0, r.openings - r.filled), 0) -
          a.roles.reduce((s, r) => s + Math.max(0, r.openings - r.filled), 0)
      );
    }
    if (sortBy === "match") {
      return [...list].sort((a, b) => countMatches(b) - countMatches(a));
    }
    return list;
  }, [projects, activeType, query, sortBy, mySkills]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
        <div>
          <p className="accent-text font-mono text-xs uppercase tracking-[0.18em]">
            Project board
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Open projects
          </h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Browse real projects saved in Supabase and apply directly to open roles.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateProjectOpen(true)}
          className="accent-btn inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          <PlusIcon className="h-4 w-4" />
          <span>Post project</span>
        </button>
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const active = activeType === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => handleTypeChange(tab.value)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-[#c8ff3e]/40 bg-[#c8ff3e]/15 text-[#c8ff3e]"
                    : "border-transparent bg-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, roles..."
              className="w-full rounded-lg border border-white/[0.09] bg-[#111114] py-2 pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-[#c8ff3e]/60"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "newest" | "seats" | "match")}
            aria-label="Sort projects"
            className="rounded-lg border border-white/[0.09] bg-[#111114] px-3 py-2 text-xs font-medium text-zinc-200 outline-none focus:border-[#c8ff3e]/60"
          >
            <option value="newest">Newest</option>
            <option value="seats">Most open seats</option>
            <option value="match">Best skill match</option>
          </select>
        </div>
      </div>

      {dbStatus === "loading" ? (
        <div className="mt-8 space-y-4">
          {[0, 1].map((n) => (
            <div
              key={n}
              className="h-40 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]"
            />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="mt-8 space-y-4">
          {filtered.map((project, i) => {
            const openRolesCount = project.roles.reduce(
              (sum, r) => sum + Math.max(0, r.openings - r.filled),
              0
            );
            const userApp = applications.find(
              (a) => a.projectId === project.id && a.status !== "WITHDRAWN"
            );

            return (
              <SpotlightCard
                key={project.id}
                onClick={() => setSelectedProjectId(project.id)}
                className={`card-elevated card-elevated-hover animate-fade-up group cursor-pointer rounded-2xl p-6 stagger-${Math.min((i % 6) + 1, 6)}`}
              >
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <TypeBadge type={project.type} />
                      <span className="text-xs text-zinc-500">{project.university}</span>
                      <span className="text-zinc-700">·</span>
                      <span className="text-xs text-zinc-500">{project.createdAt}</span>
                      {userApp && (
                        <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          {userApp.status === "ACCEPTED" ? "Joined" : "Applied"}
                        </span>
                      )}
                      {countMatches(project) > 0 && (
                        <span className="rounded-full border border-[#c8ff3e]/30 bg-[#c8ff3e]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#c8ff3e]">
                          {countMatches(project)} skill{countMatches(project) === 1 ? "" : "s"} match
                        </span>
                      )}
                    </div>

                    <h2 className="mt-3 font-display text-xl font-semibold tracking-tight text-white transition group-hover:text-[#c8ff3e]">
                      {project.title}
                    </h2>
                    <p className="mt-1.5 max-w-3xl text-sm leading-6 text-zinc-400">
                      {project.tagline}
                    </p>

                    {project.roles.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {project.roles.map((role) => (
                          <span
                            key={role.id}
                            className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#0b0b0e] px-2.5 py-1 text-xs text-zinc-200"
                          >
                            <span>{role.title}</span>
                            <span className="font-mono text-[10px] text-emerald-400 tabular-nums">
                              {Math.max(0, role.openings - role.filled)} open
                            </span>
                          </span>
                        ))}
                      </div>
                    )}

                    {project.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-white/[0.05] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-zinc-400"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-row items-center justify-between gap-5 border-t border-white/[0.07] pt-4 lg:w-52 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                    <div className="text-left lg:text-right">
                      <p className="font-mono text-sm font-semibold text-emerald-400 tabular-nums">
                        {openRolesCount} {openRolesCount === 1 ? "seat" : "seats"} open
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">{project.commitment}</p>
                      <p className="text-xs text-zinc-500">{project.deadline}</p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Avatar
                        initials={project.ownerInitials}
                        avatarUrl={project.ownerAvatarUrl}
                        size="xs"
                      />
                      <span className="text-xs font-medium text-zinc-200 transition group-hover:text-white">
                        Details →
                      </span>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-white/[0.14] py-16 text-center">
          <p className="font-display text-base font-semibold text-white">
            {projects.length === 0 ? "No projects published yet" : "No projects match your filters"}
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">
            {projects.length === 0
              ? "Click Post project to save your first project into Supabase."
              : "Try another track or clear your search."}
          </p>
          {projects.length === 0 ? (
            <button
              type="button"
              onClick={() => setCreateProjectOpen(true)}
              className="accent-btn mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold"
            >
              <PlusIcon className="h-4 w-4" />
              <span>Post project</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                handleTypeChange("ALL");
              }}
              className="mt-4 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-white hover:bg-white/[0.08]"
            >
              Show all projects
            </button>
          )}
        </div>
      )}
    </div>
  );
}
