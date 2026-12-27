import { useMemo, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { SKILL_CATALOG } from "../data/catalog";
import { SpotlightCard } from "../components/SpotlightCard";
import { Avatar } from "../components/Avatar";
import { TypeBadge } from "../components/Badge";
import { SearchIcon } from "../components/Icons";

const POPULAR_SKILLS = ["All", ...SKILL_CATALOG.slice(0, 9)];

export function DiscoverPage() {
  const builders = useAppStore((s) => s.builders);
  const invites = useAppStore((s) => s.invites);
  const dbStatus = useAppStore((s) => s.dbStatus);
  const openAuth = useAppStore((s) => s.openAuth);
  const setSelectedBuilderId = useAppStore((s) => s.setSelectedBuilderId);

  const [query, setQuery] = useState("");
  const [skill, setSkill] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return builders.filter((b) => {
      const matchesSkill = skill === "All" || b.skills.includes(skill);
      const matchesQuery =
        !q ||
        b.fullName.toLowerCase().includes(q) ||
        b.headline.toLowerCase().includes(q) ||
        b.university.toLowerCase().includes(q) ||
        b.department.toLowerCase().includes(q) ||
        b.skills.some((s) => s.toLowerCase().includes(q));
      return matchesSkill && matchesQuery;
    });
  }, [builders, query, skill]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
        <div>
          <p className="accent-text font-mono text-xs uppercase tracking-[0.18em]">
            Talent directory
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Discover builders
          </h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Live profiles registered on SkillSync. Click any card to view skills or invite them to
            a project.
          </p>
        </div>
        <div className="text-xs text-zinc-500">
          <span className="font-mono text-zinc-200">{filtered.length}</span> of{" "}
          <span className="font-mono text-zinc-200">{builders.length}</span> profiles
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-md">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, skill, university, or role..."
            className="w-full rounded-lg border border-white/[0.09] bg-[#111114] py-2 pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-zinc-500 focus:border-[#c8ff3e]/60"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {POPULAR_SKILLS.map((item) => {
            const active = skill === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setSkill(item)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  active
                    ? "border-[#c8ff3e] bg-[#c8ff3e] text-[#0a0a0b]"
                    : "border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:border-white/20 hover:text-zinc-100"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {dbStatus === "loading" ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((n) => (
            <div
              key={n}
              className="h-48 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.03]"
            />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((builder, i) => {
            const invited = invites.some((inv) => inv.builderId === builder.id);
            return (
              <SpotlightCard
                key={builder.id}
                onClick={() => setSelectedBuilderId(builder.id)}
                className={`card-elevated card-elevated-hover animate-fade-up group flex cursor-pointer flex-col rounded-2xl p-5 stagger-${Math.min((i % 6) + 1, 6)}`}
              >
                <div className="flex items-start gap-3">
                  <Avatar initials={builder.initials} avatarUrl={builder.avatarUrl} size="md" />
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-[15px] font-semibold text-white">
                      {builder.fullName}
                    </h2>
                    <p className="truncate text-xs text-zinc-500">
                      {builder.department}
                      {builder.university ? ` · ${builder.university}` : ""}
                    </p>
                  </div>
                </div>

                <p className="mt-3.5 text-[13px] font-medium text-zinc-200">{builder.headline}</p>
                {builder.bio && (
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-zinc-400">
                    {builder.bio}
                  </p>
                )}

                {builder.skills.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {builder.skills.slice(0, 4).map((s) => (
                      <span
                        key={s}
                        className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-zinc-300"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {builder.openTo.slice(0, 2).map((t) => (
                    <TypeBadge key={t} type={t} />
                  ))}
                  {invited && (
                    <span className="inline-flex items-center rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                      Invited
                    </span>
                  )}
                </div>

                <div className="mt-auto pt-5">
                  <div className="flex items-center justify-between border-t border-white/[0.07] pt-3.5 text-[11px] text-zinc-500">
                    <div className="flex items-center gap-2">
                      <span>{builder.timezone}</span>
                      <span className="text-zinc-700">·</span>
                      <span>{builder.availabilityHrs}h/wk</span>
                    </div>
                    <span className="font-medium text-zinc-300 transition group-hover:text-white">
                      View →
                    </span>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-white/[0.14] py-16 text-center">
          <p className="font-display text-base font-semibold text-white">
            {builders.length === 0 ? "No builders registered yet" : "No builders match your filter"}
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">
            {builders.length === 0
              ? "Sign up to create the first live profile in Supabase."
              : "Try clearing your search or choosing another skill."}
          </p>
          {builders.length === 0 ? (
            <button
              type="button"
              onClick={() => openAuth("signup")}
              className="accent-btn mt-5 rounded-full px-5 py-2 text-xs font-semibold"
            >
              Create account
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSkill("All");
              }}
              className="mt-4 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-1.5 text-xs font-medium text-white hover:bg-white/[0.08]"
            >
              Reset filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
