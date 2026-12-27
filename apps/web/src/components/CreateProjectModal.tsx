import { useState, type FormEvent } from "react";
import { useAppStore } from "../store/useAppStore";
import { SkillPicker } from "./SkillPicker";
import type { Proficiency, ProjectType } from "../types";
import { LoaderIcon, XIcon } from "./Icons";

const TYPES: Array<{ value: ProjectType; label: string }> = [
  { value: "HACKATHON", label: "Hackathon" },
  { value: "STARTUP", label: "Startup" },
  { value: "RESEARCH", label: "Research" },
  { value: "OPEN_SOURCE", label: "Open Source" },
  { value: "PERSONAL", label: "Personal" },
];

interface RoleDraft {
  title: string;
  description: string;
  minLevel: Proficiency;
  requiredSkills: string[];
}

const DEFAULT_ROLE_TITLES = [
  "Backend Engineer",
  "Frontend Engineer",
  "UI/UX Designer",
  "ML Engineer",
  "Mobile Developer",
  "DevOps Engineer",
  "Product Manager",
  "QA Engineer",
];

function makeEmptyRole(index: number): RoleDraft {
  return {
    title: DEFAULT_ROLE_TITLES[index] ?? `Collaborator ${index + 1}`,
    description: "",
    minLevel: "INTERMEDIATE",
    requiredSkills: [],
  };
}

export function CreateProjectModal() {
  const isOpen = useAppStore((s) => s.isCreateProjectOpen);
  const setOpen = useAppStore((s) => s.setCreateProjectOpen);
  const createProject = useAppStore((s) => s.createProject);

  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<ProjectType>("HACKATHON");
  const [commitment, setCommitment] = useState("8–10 hrs/wk");
  const [deadline, setDeadline] = useState("Rolling");
  const [repoUrl, setRepoUrl] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>(["React", "TypeScript"]);

  const [openingsCount, setOpeningsCount] = useState(1);
  const [roles, setRoles] = useState<RoleDraft[]>([makeEmptyRole(0)]);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const handleOpeningsChange = (rawValue: number) => {
    const count = Math.max(1, Math.min(8, Number.isFinite(rawValue) ? rawValue : 1));
    setOpeningsCount(count);
    setRoles((prev) => {
      if (count <= prev.length) return prev.slice(0, count);
      const next = [...prev];
      for (let i = prev.length; i < count; i += 1) {
        next.push(makeEmptyRole(i));
      }
      return next;
    });
  };

  const updateRole = (index: number, patch: Partial<RoleDraft>) => {
    setRoles((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !tagline.trim()) return;
    setSaving(true);
    const created = await createProject({
      title,
      tagline,
      description,
      type,
      commitment,
      deadline,
      repoUrl,
      tags: selectedSkills,
      roles: roles.map((r) => ({
        title: r.title,
        description: r.description,
        minLevel: r.minLevel,
        requiredSkills: r.requiredSkills.length > 0 ? r.requiredSkills : selectedSkills.slice(0, 3),
      })),
    });
    setSaving(false);

    if (created) {
      setTitle("");
      setTagline("");
      setDescription("");
      setRepoUrl("");
      setOpeningsCount(1);
      setRoles([makeEmptyRole(0)]);
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="animate-scale-pop max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#111114] p-6 shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-white/[0.08] pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Publish a project</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Saved directly to Supabase so builders can discover and apply to each opening.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Project name</label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. PulseGrid"
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Track</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as ProjectType)}
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
              >
                {TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">One-line pitch</label>
            <input
              required
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="What are you building in one crisp sentence?"
              className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">Overview</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Problem statement, current progress, and what v1 looks like."
              className="w-full resize-none rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Project stack & skills <span className="text-zinc-500">({selectedSkills.length}/8)</span>
            </label>
            <SkillPicker skills={selectedSkills} onChange={setSelectedSkills} max={8} />
          </div>

          {/* Dynamic Openings -> One Role Card per Opening */}
          <div className="space-y-3 rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-200">
                  Team openings & roles
                </p>
                <p className="mt-0.5 text-[11px] text-zinc-500">
                  Select how many openings you need and define the role for each seat.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-zinc-400" htmlFor="openings-select">
                  Openings
                </label>
                <select
                  id="openings-select"
                  value={openingsCount}
                  onChange={(e) => handleOpeningsChange(Number(e.target.value))}
                  className="rounded-lg border border-white/15 bg-[#0b0b0e] px-2.5 py-1 font-mono text-xs font-semibold text-white outline-none focus:border-[#c8ff3e]/70"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              {roles.map((role, index) => (
                <div
                  key={index}
                  className="animate-fade-up rounded-xl border border-white/[0.08] bg-[#0b0b0e] p-3.5"
                >
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="accent-text font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                      Opening #{index + 1}
                    </span>
                    <span className="text-[10px] text-zinc-500">1 seat</span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-[11px] text-zinc-400">Role title</label>
                      <input
                        required
                        value={role.title}
                        onChange={(e) => updateRole(index, { title: e.target.value })}
                        placeholder="e.g. Backend Engineer"
                        className="w-full rounded-lg border border-white/10 bg-[#111114] px-3 py-1.5 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11px] text-zinc-400">Min level</label>
                      <select
                        value={role.minLevel}
                        onChange={(e) =>
                          updateRole(index, { minLevel: e.target.value as Proficiency })
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#111114] px-3 py-1.5 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
                      >
                        <option value="BEGINNER">Beginner</option>
                        <option value="INTERMEDIATE">Intermediate</option>
                        <option value="ADVANCED">Advanced</option>
                        <option value="EXPERT">Expert</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-2.5">
                    <label className="mb-1 block text-[11px] text-zinc-400">Role summary</label>
                    <input
                      value={role.description}
                      onChange={(e) => updateRole(index, { description: e.target.value })}
                      placeholder="What will this teammate own?"
                      className="w-full rounded-lg border border-white/10 bg-[#111114] px-3 py-1.5 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
                    />
                  </div>

                  <div className="mt-2.5">
                    <label className="mb-1.5 block text-[11px] text-zinc-400">
                      Role skills <span className="text-zinc-600">(optional, up to 6)</span>
                    </label>
                    <SkillPicker
                      skills={role.requiredSkills}
                      onChange={(next) => updateRole(index, { requiredSkills: next })}
                      max={6}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Commitment</label>
              <input
                value={commitment}
                onChange={(e) => setCommitment(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Deadline</label>
              <input
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                GitHub URL (opt)
              </label>
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 transition hover:bg-white/[0.05]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="accent-btn inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {saving && <LoaderIcon className="h-4 w-4 animate-spin" />}
              <span>
                Publish with {openingsCount} {openingsCount === 1 ? "role" : "roles"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
