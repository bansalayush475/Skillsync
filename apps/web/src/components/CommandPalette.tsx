import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import {
  BriefcaseIcon,
  ChevronRightIcon,
  KanbanIcon,
  LayersIcon,
  PlusIcon,
  SearchIcon,
  UsersIcon,
} from "./Icons";
import { Avatar } from "./Avatar";
import { TypeBadge } from "./Badge";

export function CommandPalette() {
  const isOpen = useAppStore((s) => s.isCommandOpen);
  const setOpen = useAppStore((s) => s.setCommandOpen);
  const setCreateProjectOpen = useAppStore((s) => s.setCreateProjectOpen);
  const setSelectedProjectId = useAppStore((s) => s.setSelectedProjectId);
  const setSelectedBuilderId = useAppStore((s) => s.setSelectedBuilderId);
  const projects = useAppStore((s) => s.projects);
  const builders = useAppStore((s) => s.builders);

  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(!isOpen);
      } else if (e.key === "Escape" && isOpen) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpen]);

  useEffect(() => {
    if (!isOpen) setQuery("");
  }, [isOpen]);

  const normalized = query.trim().toLowerCase();

  const filteredProjects = useMemo(
    () =>
      projects
        .filter(
          (p) =>
            !normalized ||
            p.title.toLowerCase().includes(normalized) ||
            p.tagline.toLowerCase().includes(normalized) ||
            p.tags.some((t) => t.toLowerCase().includes(normalized))
        )
        .slice(0, 4),
    [projects, normalized]
  );

  const filteredBuilders = useMemo(
    () =>
      builders
        .filter(
          (b) =>
            !normalized ||
            b.fullName.toLowerCase().includes(normalized) ||
            b.headline.toLowerCase().includes(normalized) ||
            b.skills.some((s) => s.toLowerCase().includes(normalized))
        )
        .slice(0, 4),
    [builders, normalized]
  );

  if (!isOpen) return null;

  const go = (path: string) => {
    navigate(path);
    setOpen(false);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[70] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="animate-scale-pop w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111114] shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
          <SearchIcon className="h-4 w-4 text-zinc-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to projects, builders, or actions..."
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-500"
          />
          <kbd className="rounded border border-white/10 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          <div className="px-2 py-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Quick actions
          </div>
          <div className="space-y-0.5">
            {[
              { label: "Discover Talent", icon: UsersIcon, action: () => go("/discover") },
              { label: "Browse Open Projects", icon: BriefcaseIcon, action: () => go("/projects") },
              { label: "Open Team Workspace", icon: KanbanIcon, action: () => go("/workspace") },
              {
                label: "Post a New Project",
                icon: PlusIcon,
                action: () => {
                  setOpen(false);
                  setCreateProjectOpen(true);
                },
              },
              { label: "Return Home", icon: LayersIcon, action: () => go("/") },
            ]
              .filter((a) => !normalized || a.label.toLowerCase().includes(normalized))
              .map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-[13px] text-zinc-200 transition hover:bg-white/[0.06]"
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon className="h-4 w-4 text-zinc-400" />
                    {item.label}
                  </span>
                  <ChevronRightIcon className="h-3.5 w-3.5 text-zinc-600" />
                </button>
              ))}
          </div>

          {filteredProjects.length > 0 && (
            <>
              <div className="mt-3 px-2 py-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Projects
              </div>
              <div className="space-y-0.5">
                {filteredProjects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setSelectedProjectId(project.id);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-white/[0.06]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-zinc-100">
                        {project.title}
                      </p>
                      <p className="truncate text-xs text-zinc-500">{project.tagline}</p>
                    </div>
                    <TypeBadge type={project.type} />
                  </button>
                ))}
              </div>
            </>
          )}

          {filteredBuilders.length > 0 && (
            <>
              <div className="mt-3 px-2 py-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                Builders
              </div>
              <div className="space-y-0.5">
                {filteredBuilders.map((builder) => (
                  <button
                    key={builder.id}
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setSelectedBuilderId(builder.id);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left transition hover:bg-white/[0.06]"
                  >
                    <Avatar initials={builder.initials} avatarUrl={builder.avatarUrl} size="xs" />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-zinc-100">
                        {builder.fullName}
                      </p>
                      <p className="truncate text-xs text-zinc-500">{builder.headline}</p>
                    </div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
