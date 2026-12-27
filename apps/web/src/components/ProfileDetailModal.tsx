import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { Avatar } from "./Avatar";
import { TypeBadge } from "./Badge";
import { GithubIcon, LoaderIcon, XIcon } from "./Icons";

export function ProfileDetailModal() {
  const builderId = useAppStore((s) => s.selectedBuilderId);
  const setBuilderId = useAppStore((s) => s.setSelectedBuilderId);
  const builders = useAppStore((s) => s.builders);
  const projects = useAppStore((s) => s.projects);
  const invites = useAppStore((s) => s.invites);
  const user = useAppStore((s) => s.user);
  const inviteBuilder = useAppStore((s) => s.inviteBuilder);

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [roleTitle, setRoleTitle] = useState("Core Contributor");
  const [sending, setSending] = useState(false);

  const builder = builders.find((b) => b.id === builderId);
  if (!builder) return null;

  const myProjects = projects.filter((p) => !user || p.ownerId === user.id || projects.length > 0);
  const effectiveProjectId = selectedProjectId || myProjects[0]?.id || "";
  const builderInvites = invites.filter((i) => i.builderId === builder.id);

  const handleInvite = async () => {
    if (!effectiveProjectId) return;
    setSending(true);
    await inviteBuilder(builder.id, effectiveProjectId, roleTitle.trim() || "Collaborator");
    setSending(false);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[65] flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={() => setBuilderId(null)}
    >
      <aside
        className="animate-slide-in-right flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-white/[0.1] bg-[#0e0e12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-5">
          <div className="flex items-start gap-4">
            <Avatar initials={builder.initials} avatarUrl={builder.avatarUrl} size="lg" />
            <div>
              <h2 className="font-display text-xl font-semibold text-white">{builder.fullName}</h2>
              <p className="mt-0.5 text-[13px] text-zinc-400">{builder.headline}</p>
              <p className="mt-1.5 text-xs text-zinc-500">
                {builder.department}
                {builder.university ? ` · ${builder.university}` : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setBuilderId(null)}
            aria-label="Close profile"
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
          >
            <XIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="flex flex-wrap gap-4 text-xs text-zinc-400">
            <span>{builder.timezone}</span>
            <span>·</span>
            <span>{builder.availabilityHrs} hrs/wk available</span>
            {builder.githubHandle && (
              <>
                <span>·</span>
                <a
                  href={`https://github.com/${builder.githubHandle}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-zinc-300 hover:text-white"
                >
                  <GithubIcon className="h-3.5 w-3.5" />@{builder.githubHandle}
                </a>
              </>
            )}
          </div>

          <div className="mt-6">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              About
            </h3>
            <p className="mt-2 text-sm leading-7 text-zinc-300">
              {builder.bio || "This builder hasn't added a bio yet."}
            </p>
            {builder.openTo.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {builder.openTo.map((type) => (
                  <TypeBadge key={type} type={type} />
                ))}
              </div>
            )}
          </div>

          <div className="mt-7">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Skills
            </h3>
            {builder.skills.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {builder.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-xs text-zinc-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-zinc-500">No skills added yet.</p>
            )}
          </div>

          {user?.id !== builder.id && (
            <div className="mt-8 rounded-xl border border-white/[0.1] bg-white/[0.03] p-4">
              <h3 className="font-display text-sm font-semibold text-white">
                Invite {builder.fullName.split(" ")[0]} to a project
              </h3>
              {myProjects.length === 0 ? (
                <p className="mt-2 text-xs text-zinc-400">
                  Publish a project first to send direct collaboration invites.
                </p>
              ) : (
                <>
                  <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    <select
                      value={effectiveProjectId}
                      onChange={(e) => setSelectedProjectId(e.target.value)}
                      className="rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white outline-none focus:border-[#c8ff3e]/70"
                    >
                      {myProjects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>
                    <input
                      value={roleTitle}
                      onChange={(e) => setRoleTitle(e.target.value)}
                      placeholder="Role title"
                      className="rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white outline-none focus:border-[#c8ff3e]/70"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={sending}
                    onClick={() => void handleInvite()}
                    className="accent-btn mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-60"
                  >
                    {sending && <LoaderIcon className="h-3.5 w-3.5 animate-spin" />}
                    <span>Send invitation</span>
                  </button>
                </>
              )}

              {builderInvites.length > 0 && (
                <p className="mt-2.5 text-center text-[11px] text-emerald-400">
                  Invited to {builderInvites[0].projectTitle} as {builderInvites[0].roleTitle}
                </p>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
