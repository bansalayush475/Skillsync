import { useEffect, useState, type FormEvent } from "react";
import { useAppStore } from "../store/useAppStore";
import { SkillPicker } from "../components/SkillPicker";
import type { TaskPriority, TaskStatus } from "../types";
import { PriorityBadge, StatusBadge, TypeBadge } from "../components/Badge";
import { Avatar } from "../components/Avatar";
import { CheckIcon, ChevronRightIcon, LoaderIcon, PlusIcon, TrashIcon, XIcon } from "../components/Icons";

const COLUMNS: Array<{
  status: TaskStatus;
  title: string;
  dot: string;
  prev?: TaskStatus;
  next?: TaskStatus;
}> = [
  { status: "TODO", title: "To Do", dot: "bg-zinc-400", next: "IN_PROGRESS" },
  { status: "IN_PROGRESS", title: "In Progress", dot: "bg-sky-400", prev: "TODO", next: "REVIEW" },
  { status: "REVIEW", title: "In Review", dot: "bg-amber-400", prev: "IN_PROGRESS", next: "DONE" },
  { status: "DONE", title: "Done", dot: "bg-emerald-400", prev: "REVIEW" },
];

export function WorkspacePage() {
  const user = useAppStore((s) => s.user);
  const builders = useAppStore((s) => s.builders);
  const tasks = useAppStore((s) => s.tasks);
  const applications = useAppStore((s) => s.applications);
  const incomingRequests = useAppStore((s) => s.incomingRequests);
  const invites = useAppStore((s) => s.invites);
  const receivedInvites = useAppStore((s) => s.receivedInvites);
  const openAuth = useAppStore((s) => s.openAuth);
  const addTask = useAppStore((s) => s.addTask);
  const moveTask = useAppStore((s) => s.moveTask);
  const deleteTask = useAppStore((s) => s.deleteTask);
  const withdrawApplication = useAppStore((s) => s.withdrawApplication);
  const reviewApplication = useAppStore((s) => s.reviewApplication);
  const respondToInvite = useAppStore((s) => s.respondToInvite);
  const updateMyProfile = useAppStore((s) => s.updateMyProfile);
  const setSelectedProjectId = useAppStore((s) => s.setSelectedProjectId);
  const setSelectedBuilderId = useAppStore((s) => s.setSelectedBuilderId);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [priorityFilter, setPriorityFilter] = useState<"ALL" | TaskPriority>("ALL");

  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
  const [tag, setTag] = useState("Engineering");
  const [dueLabel, setDueLabel] = useState("Next week");

  const myProfile = builders.find((b) => b.id === user?.id);
  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [headline, setHeadline] = useState("");
  const [university, setUniversity] = useState("");
  const [department, setDepartment] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [availabilityHrs, setAvailabilityHrs] = useState(10);
  const [githubHandle, setGithubHandle] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (myProfile) {
      setHeadline(myProfile.headline);
      setUniversity(myProfile.university);
      setDepartment(myProfile.department);
      setBio(myProfile.bio);
      setSkills(myProfile.skills);
      setAvailabilityHrs(myProfile.availabilityHrs);
      setGithubHandle(myProfile.githubHandle);
    }
  }, [myProfile]);

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <p className="accent-text font-mono text-xs uppercase tracking-[0.2em]">Workspace</p>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Sign in to open your workspace
        </h1>
        <p className="mt-3 text-sm leading-6 text-zinc-400">
          Your profile, sprint tasks, project applications, and invitations are securely stored in
          Supabase per account.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => openAuth("signin")}
            className="accent-btn rounded-full px-6 py-2.5 text-sm font-semibold"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => openAuth("signup")}
            className="btn-magnetic rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 text-sm font-medium text-white hover:bg-white/[0.08]"
          >
            Create account
          </button>
        </div>
      </div>
    );
  }

  const doneCount = tasks.filter((t) => t.status === "DONE").length;
  const activeApps = applications.filter((a) => a.status !== "WITHDRAWN").length;

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ok = await addTask({ title, priority, tag, dueLabel });
    if (ok) {
      setTitle("");
      setShowAdd(false);
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    const ok = await updateMyProfile({
      headline,
      university,
      department,
      bio,
      skills,
      availabilityHrs,
      githubHandle,
    });
    setSavingProfile(false);
    if (ok) setShowProfileEdit(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
        <div>
          <p className="accent-text font-mono text-xs uppercase tracking-[0.18em]">
            Team workspace
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Welcome back, {user.fullName.split(" ")[0]}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-zinc-400">
            Manage your live Supabase profile, sprint deliverables, applications, and invites.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setShowProfileEdit((v) => !v)}
            className="btn-magnetic rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.08]"
          >
            {showProfileEdit ? "Close profile editor" : "Edit profile"}
          </button>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="accent-btn inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
          >
            <PlusIcon className="h-3.5 w-3.5" />
            <span>New task</span>
          </button>
        </div>
      </div>

      {/* Inline Profile Editor */}
      {showProfileEdit && (
        <form
          onSubmit={handleSaveProfile}
          className="animate-fade-up mt-6 space-y-4 rounded-2xl border border-white/[0.12] bg-[#111114] p-6"
        >
          <h2 className="font-display text-base font-semibold text-white">
            Your public builder profile
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-zinc-400">Headline</label>
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Full-stack engineer & ML enthusiast"
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">GitHub username</label>
              <input
                value={githubHandle}
                onChange={(e) => setGithubHandle(e.target.value)}
                placeholder="octocat"
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-400">University</label>
              <input
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs text-zinc-400">Department</label>
                <input
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-400">Hours / week</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={availabilityHrs}
                  onChange={(e) => setAvailabilityHrs(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-400">Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell teams what you enjoy building..."
              className="w-full resize-none rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs text-zinc-400">
              Skills <span className="text-zinc-500">({skills.length}/10)</span>
            </label>
            <SkillPicker skills={skills} onChange={setSkills} max={10} />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="accent-btn inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-60"
            >
              {savingProfile && <LoaderIcon className="h-3.5 w-3.5 animate-spin" />}
              <span>Save profile</span>
            </button>
          </div>
        </form>
      )}

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active applications", value: activeApps, hint: "Saved in Supabase" },
          { label: "Invitations sent", value: invites.length, hint: "Direct outreach" },
          { label: "Sprint tasks", value: tasks.length, hint: "Your personal board" },
          {
            label: "Completed",
            value: `${tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0}%`,
            hint: `${doneCount} of ${tasks.length} done`,
            progress: tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0,
          },
        ].map((kpi, i) => (
          <div
            key={kpi.label}
            className={`card-elevated card-elevated-hover animate-fade-up rounded-xl p-4 stagger-${i + 1}`}
          >
            <p className="text-xs text-zinc-500">{kpi.label}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-white tabular-nums">
              {kpi.value}
            </p>
            {"progress" in kpi && typeof kpi.progress === "number" ? (
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full rounded-full bg-[#c8ff3e] transition-all duration-700 ease-out"
                  style={{ width: `${kpi.progress}%` }}
                />
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-zinc-500">{kpi.hint}</p>
            )}
          </div>
        ))}
      </div>

      {/* Add Task Inline Form */}
      {showAdd && (
        <form
          onSubmit={handleAddTask}
          className="animate-fade-up mt-6 grid gap-3 rounded-2xl border border-[#c8ff3e]/30 bg-[#c8ff3e]/[0.04] p-4 sm:grid-cols-[1.8fr_0.8fr_0.8fr_0.7fr_auto]"
        >
          <input
            autoFocus
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Task title..."
            className="rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
          />
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            className="rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white outline-none"
          >
            <option value="HIGH">High priority</option>
            <option value="MEDIUM">Medium priority</option>
            <option value="LOW">Low priority</option>
          </select>
          <input
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="Tag"
            className="rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white outline-none"
          />
          <input
            value={dueLabel}
            onChange={(e) => setDueLabel(e.target.value)}
            placeholder="Due"
            className="rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white outline-none"
          />
          <button
            type="submit"
            className="accent-btn rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Add
          </button>
        </form>
      )}

      {/* Kanban Board */}
      <div className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-sm font-semibold text-white">Sprint board</h2>
          <div className="flex items-center gap-1.5">
            {(["ALL", "HIGH", "MEDIUM", "LOW"] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setPriorityFilter(level)}
                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                  priorityFilter === level
                    ? "border-[#c8ff3e]/50 bg-[#c8ff3e]/15 text-[#c8ff3e]"
                    : "border-white/[0.08] bg-white/[0.02] text-zinc-400 hover:text-white"
                }`}
              >
                {level === "ALL" ? "All" : level.charAt(0) + level.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter(
              (t) =>
                t.status === col.status &&
                (priorityFilter === "ALL" || t.priority === priorityFilter)
            );
            return (
              <div
                key={col.status}
                className="flex min-h-[240px] flex-col rounded-2xl border border-white/[0.07] bg-white/[0.015] p-3"
              >
                <div className="mb-3 flex items-center justify-between px-1.5">
                  <span className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                    <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                    {col.title}
                  </span>
                  <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 tabular-nums">
                    {colTasks.length}
                  </span>
                </div>

                <div className="flex-1 space-y-2.5">
                  {colTasks.map((task) => (
                    <div
                      key={task.id}
                      className="group rounded-xl border border-white/[0.08] bg-[#131318] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/20"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <PriorityBadge priority={task.priority} />
                        <button
                          type="button"
                          onClick={() => void deleteTask(task.id)}
                          aria-label="Delete task"
                          className="rounded p-0.5 text-zinc-600 opacity-0 transition hover:bg-white/10 hover:text-rose-300 group-hover:opacity-100"
                        >
                          <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="mt-2.5 text-[13px] font-medium leading-5 text-zinc-100">
                        {task.title}
                      </p>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-zinc-500">{task.dueLabel}</span>
                        <span className="rounded bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                          {task.tag}
                        </span>
                      </div>

                      {(col.prev || col.next) && (
                        <div className="mt-3 flex gap-1.5">
                          {col.prev && (
                            <button
                              type="button"
                              onClick={() => void moveTask(task.id, col.prev!)}
                              title={`Move back to ${COLUMNS.find((c) => c.status === col.prev)?.title}`}
                              className="rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[11px] font-medium text-zinc-400 transition hover:border-white/15 hover:bg-white/[0.06] hover:text-white"
                            >
                              ←
                            </button>
                          )}
                          {col.next && (
                            <button
                              type="button"
                              onClick={() => void moveTask(task.id, col.next!)}
                              className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-white/[0.07] bg-white/[0.025] py-1 text-[11px] font-medium text-zinc-400 transition hover:border-white/15 hover:bg-white/[0.06] hover:text-white"
                            >
                              <span>{COLUMNS.find((c) => c.status === col.next)?.title}</span>
                              <ChevronRightIcon className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}

                  {colTasks.length === 0 && (
                    <div className="grid h-24 place-items-center rounded-xl border border-dashed border-white/[0.07] text-[11px] text-zinc-600">
                      Empty
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Owner Approval Queue: Incoming Join Requests */}
      <section className="card-elevated mt-10 rounded-2xl p-6">
        <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Incoming join requests
            </h2>
            <p className="text-xs text-zinc-500">
              Approve or decline builders applying to projects you created
            </p>
          </div>
          <span className="rounded-full bg-[#c8ff3e]/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#c8ff3e]">
            {incomingRequests.filter((r) => r.status === "PENDING").length} pending
          </span>
        </div>

        {incomingRequests.length > 0 ? (
          <div className="mt-4 space-y-3">
            {incomingRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedBuilderId(req.applicantId)}
                    title="Inspect applicant profile"
                    className="shrink-0 transition hover:opacity-80"
                  >
                    <Avatar
                      initials={req.applicantInitials}
                      avatarUrl={req.applicantAvatarUrl}
                      size="sm"
                    />
                  </button>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedBuilderId(req.applicantId)}
                        className="text-sm font-semibold text-white transition hover:text-[#c8ff3e]"
                      >
                        {req.applicantName}
                      </button>
                      <span className="text-xs text-zinc-500">· {req.applicantUniversity}</span>
                      <TypeBadge type={req.projectType} />
                    </div>
                    <p className="mt-1 text-xs text-zinc-300">
                      Applied for{" "}
                      <span className="font-mono text-[#c8ff3e]">{req.roleTitle}</span> on{" "}
                      <button
                        type="button"
                        onClick={() => setSelectedProjectId(req.projectId)}
                        className="font-medium text-white underline underline-offset-4 hover:text-[#c8ff3e]"
                      >
                        {req.projectTitle}
                      </button>
                    </p>
                    {req.coverMessage && (
                      <p className="mt-1.5 text-xs leading-5 text-zinc-500">
                        “{req.coverMessage}”
                      </p>
                    )}
                    <p className="mt-1 text-[11px] text-zinc-600">{req.submittedAt}</p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {req.status === "PENDING" ? (
                    <>
                      <button
                        type="button"
                        disabled={reviewingId === req.id}
                        onClick={async () => {
                          setReviewingId(req.id);
                          await reviewApplication(req.id, "ACCEPTED");
                          setReviewingId(null);
                        }}
                        className="accent-btn inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold disabled:opacity-60"
                      >
                        <CheckIcon className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        disabled={reviewingId === req.id}
                        onClick={async () => {
                          setReviewingId(req.id);
                          await reviewApplication(req.id, "REJECTED");
                          setReviewingId(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-60"
                      >
                        <XIcon className="h-3.5 w-3.5" />
                        <span>Decline</span>
                      </button>
                    </>
                  ) : (
                    <StatusBadge status={req.status} />
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-xl border border-dashed border-white/[0.08] py-10 text-center">
            <p className="text-sm font-medium text-zinc-300">No incoming join requests yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              When another member applies to one of your projects, you can approve them right here.
            </p>
          </div>
        )}
      </section>

      {/* Received Invitations */}
      {receivedInvites.length > 0 && (
        <section className="card-elevated mt-6 rounded-2xl p-6">
          <h2 className="font-display text-base font-semibold text-white">Invitations for you</h2>
          <div className="mt-4 space-y-3">
            {receivedInvites.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{inv.projectTitle}</p>
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Invited by {inv.senderName} as{" "}
                    <span className="font-mono text-sky-400">{inv.roleTitle}</span> · {inv.sentAt}
                  </p>
                </div>
                {inv.status === "PENDING" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => void respondToInvite(inv.id, "ACCEPTED")}
                      className="accent-btn rounded-lg px-3 py-1.5 text-xs font-semibold"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => void respondToInvite(inv.id, "DECLINED")}
                      className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-white/[0.08]"
                    >
                      Decline
                    </button>
                  </div>
                ) : (
                  <span className="rounded-full border border-white/10 px-2.5 py-0.5 text-[11px] text-zinc-300">
                    {inv.status === "ACCEPTED" ? "Accepted" : "Declined"}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Applications & Invites */}
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <section className="card-elevated rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">Your applications</h2>
              <p className="text-xs text-zinc-500">Status of roles you applied for</p>
            </div>
            <span className="font-mono text-xs text-zinc-400">{applications.length}</span>
          </div>

          {applications.length > 0 ? (
            <div className="mt-4 space-y-3">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSelectedProjectId(app.projectId)}
                          className="text-sm font-semibold text-white hover:text-[#c8ff3e]"
                        >
                          {app.projectTitle}
                        </button>
                        <TypeBadge type={app.projectType} />
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">{app.roleTitle}</p>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>
                  {app.coverMessage && (
                    <p className="mt-2.5 text-xs leading-5 text-zinc-500">{app.coverMessage}</p>
                  )}
                  <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
                    <span>{app.submittedAt}</span>
                    {app.status === "PENDING" && (
                      <button
                        type="button"
                        onClick={() => void withdrawApplication(app.id)}
                        className="text-zinc-400 underline underline-offset-4 hover:text-rose-300"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.08] py-12 text-center">
              <p className="text-sm font-medium text-zinc-300">No applications yet</p>
              <p className="mt-1 text-xs text-zinc-500">
                Apply to any role from the Projects board.
              </p>
            </div>
          )}
        </section>

        <section className="card-elevated rounded-2xl p-6">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-white">Sent invitations</h2>
              <p className="text-xs text-zinc-500">Builders you invited from the directory</p>
            </div>
            <span className="font-mono text-xs text-zinc-400">{invites.length}</span>
          </div>

          {invites.length > 0 ? (
            <div className="mt-4 space-y-3">
              {invites.map((inv) => (
                <div
                  key={inv.id}
                  className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#0b0b0e] p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{inv.builderName}</p>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {inv.roleTitle} · {inv.projectTitle}
                    </p>
                  </div>
                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    {inv.sentAt}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-white/[0.08] py-12 text-center">
              <p className="text-sm font-medium text-zinc-300">No invitations sent yet</p>
              <p className="mt-1 text-xs text-zinc-500">
                Invite collaborators directly from Discover.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
