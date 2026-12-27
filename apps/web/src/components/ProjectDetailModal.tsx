import { useEffect, useState } from "react";
import { useAppStore } from "../store/useAppStore";
import type { ProjectStatus } from "../types";
import { Avatar } from "./Avatar";
import { PROFICIENCY_LABEL, StatusBadge, TypeBadge } from "./Badge";
import { CheckIcon, GitBranchIcon, LoaderIcon, TrashIcon, XIcon } from "./Icons";

export function ProjectDetailModal() {
  const projectId = useAppStore((s) => s.selectedProjectId);
  const setProjectId = useAppStore((s) => s.setSelectedProjectId);
  const projects = useAppStore((s) => s.projects);
  const applications = useAppStore((s) => s.applications);
  const user = useAppStore((s) => s.user);
  const applyToRole = useAppStore((s) => s.applyToRole);
  const updateProjectStatus = useAppStore((s) => s.updateProjectStatus);
  const deleteProject = useAppStore((s) => s.deleteProject);
  const pushToast = useAppStore((s) => s.pushToast);

  const [applyingRoleId, setApplyingRoleId] = useState<string | null>(null);
  const [coverMessage, setCoverMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setConfirmDelete(false);
    setApplyingRoleId(null);
    setCoverMessage("");
  }, [projectId]);

  useEffect(() => {
    if (!projectId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProjectId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [projectId, setProjectId]);

  const project = projects.find((p) => p.id === projectId);
  if (!project) return null;

  const isOwner = Boolean(user && user.id === project.ownerId);
  const totalOpenings = project.roles.reduce((sum, r) => sum + r.openings, 0);
  const totalFilled = project.roles.reduce((sum, r) => sum + r.filled, 0);

  const close = () => {
    setApplyingRoleId(null);
    setCoverMessage("");
    setConfirmDelete(false);
    setProjectId(null);
  };

  const handleApply = async (roleId: string) => {
    setSubmitting(true);
    const ok = await applyToRole(project.id, roleId, coverMessage);
    setSubmitting(false);
    if (ok) {
      setApplyingRoleId(null);
      setCoverMessage("");
    }
  };

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/projects?project=${project.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      pushToast({ title: "Share link copied", description: project.title, variant: "success" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      pushToast({ title: "Copy failed", description: shareUrl, variant: "info" });
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    await deleteProject(project.id);
    setDeleting(false);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[65] flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={close}
    >
      <aside
        className="animate-slide-in-right flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-white/[0.1] bg-[#0e0e12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge type={project.type} />
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-zinc-300">
                {project.status.replace("_", " ")}
              </span>
              <span className="text-xs text-zinc-500">{project.university}</span>
              <span className="text-zinc-700">·</span>
              <span className="text-xs text-zinc-500">{project.createdAt}</span>
            </div>
            <h2 className="mt-2.5 font-display text-2xl font-semibold tracking-tight text-white">
              {project.title}
            </h2>
            <p className="mt-1 text-sm text-zinc-400">{project.tagline}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleShare()}
              className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 transition hover:border-white/20 hover:text-white"
            >
              {copied ? (
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <CheckIcon className="h-3 w-3" />
                  Copied
                </span>
              ) : (
                "Share"
              )}
            </button>
            <button
              type="button"
              onClick={close}
              aria-label="Close project details"
              className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
            >
              <XIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* Owner Controls */}
          {isOwner && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#c8ff3e]/25 bg-[#c8ff3e]/[0.05] p-3.5">
              <div className="flex items-center gap-2.5">
                <span className="accent-text font-mono text-[10px] font-semibold uppercase tracking-wider">
                  Owner
                </span>
                <select
                  value={project.status}
                  onChange={(e) =>
                    void updateProjectStatus(project.id, e.target.value as ProjectStatus)
                  }
                  className="rounded-lg border border-white/15 bg-[#0b0b0e] px-2.5 py-1 text-xs font-medium text-white outline-none focus:border-[#c8ff3e]/70"
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                </select>
              </div>

              {confirmDelete ? (
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-rose-300">Delete project?</span>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleDelete()}
                    className="inline-flex items-center gap-1 rounded-md bg-rose-500 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-400 disabled:opacity-60"
                  >
                    {deleting && <LoaderIcon className="h-3 w-3 animate-spin" />}
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-md border border-white/10 px-2 py-1 text-[11px] text-zinc-300 hover:bg-white/[0.06]"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/20"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Deadline", value: project.deadline },
              { label: "Commitment", value: project.commitment },
              {
                label: "Open seats",
                value: `${Math.max(0, totalOpenings - totalFilled)}/${totalOpenings}`,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3"
              >
                <p className="text-[11px] text-zinc-500">{stat.label}</p>
                <p className="mt-1 text-[13px] font-medium text-zinc-100 tabular-nums">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Project brief
            </h3>
            <p className="mt-2.5 text-sm leading-7 text-zinc-300">
              {project.description || "No extended description provided yet."}
            </p>
            {project.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#c8ff3e] transition hover:opacity-80"
              >
                <GitBranchIcon className="h-3.5 w-3.5" />
                <span>View repository</span>
              </a>
            )}
          </div>

          <div className="mt-8">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Open roles ({project.roles.length})
            </h3>
            {project.roles.length === 0 ? (
              <p className="mt-3 text-xs text-zinc-500">No specific roles listed yet.</p>
            ) : (
              <div className="mt-3 space-y-3">
                {project.roles.map((role) => {
                  const existingApp = applications.find(
                    (a) =>
                      a.projectId === project.id &&
                      a.roleId === role.id &&
                      a.status !== "WITHDRAWN"
                  );
                  const isApplying = applyingRoleId === role.id;
                  const seatsLeft = Math.max(0, role.openings - role.filled);

                  return (
                    <div
                      key={role.id}
                      className="rounded-xl border border-white/[0.08] bg-[#131318] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2.5">
                            <h4 className="text-sm font-semibold text-white">{role.title}</h4>
                            <span className="rounded-full bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-zinc-400 tabular-nums">
                              {seatsLeft > 0 ? `${seatsLeft} open` : "Filled"}
                            </span>
                          </div>
                          {role.description && (
                            <p className="mt-1.5 text-[13px] leading-6 text-zinc-400">
                              {role.description}
                            </p>
                          )}
                        </div>

                        {existingApp ? (
                          <StatusBadge status={existingApp.status} />
                        ) : isOwner ? (
                          <span className="text-[11px] text-zinc-500">Your role</span>
                        ) : seatsLeft === 0 ? (
                          <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] text-zinc-500">
                            Closed
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setApplyingRoleId(isApplying ? null : role.id)}
                            className="accent-btn shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
                          >
                            {isApplying ? "Cancel" : "Apply"}
                          </button>
                        )}
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[11px] text-zinc-300">
                          Min: {PROFICIENCY_LABEL[role.minLevel]}
                        </span>
                        {role.requiredSkills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md border border-[#c8ff3e]/20 bg-[#c8ff3e]/10 px-2 py-0.5 font-mono text-[11px] text-[#c8ff3e]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>

                      {isApplying && (
                        <div className="mt-4 border-t border-white/[0.08] pt-4">
                          <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                            Short note to {project.ownerName.split(" ")[0]}
                          </label>
                          <textarea
                            autoFocus
                            rows={3}
                            value={coverMessage}
                            onChange={(e) => setCoverMessage(e.target.value)}
                            placeholder="Share relevant experience or a link to your work..."
                            className="w-full resize-none rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
                          />
                          <div className="mt-3 flex justify-end">
                            <button
                              type="button"
                              disabled={submitting}
                              onClick={() => void handleApply(role.id)}
                              className="accent-btn inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold disabled:opacity-60"
                            >
                              {submitting && <LoaderIcon className="h-3.5 w-3.5 animate-spin" />}
                              <span>Submit application</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-8">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Project lead
            </h3>
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5">
              <Avatar
                initials={project.ownerInitials}
                avatarUrl={project.ownerAvatarUrl}
                size="sm"
              />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-white">{project.ownerName}</p>
                <p className="truncate text-xs text-zinc-500">{project.university}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
