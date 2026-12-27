import type { ApplicationStatus, Proficiency, ProjectType, TaskPriority } from "../types";

export const PROJECT_TYPE_META: Record<ProjectType, { label: string; className: string }> = {
  HACKATHON: {
    label: "Hackathon",
    className: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  },
  RESEARCH: {
    label: "Research",
    className: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  },
  STARTUP: {
    label: "Startup",
    className: "bg-indigo-500/10 text-indigo-300 border-indigo-500/20",
  },
  OPEN_SOURCE: {
    label: "Open Source",
    className: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  },
  PERSONAL: {
    label: "Personal",
    className: "bg-zinc-500/15 text-zinc-300 border-zinc-500/25",
  },
};

export const APPLICATION_STATUS_META: Record<
  ApplicationStatus,
  { label: string; className: string; dot: string }
> = {
  PENDING: {
    label: "In Review",
    className: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    dot: "bg-amber-400",
  },
  ACCEPTED: {
    label: "Accepted",
    className: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    dot: "bg-emerald-400",
  },
  REJECTED: {
    label: "Not selected",
    className: "bg-rose-500/10 text-rose-300 border-rose-500/20",
    dot: "bg-rose-400",
  },
  WITHDRAWN: {
    label: "Withdrawn",
    className: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
    dot: "bg-zinc-500",
  },
};

export const PROFICIENCY_SCORE: Record<Proficiency, number> = {
  BEGINNER: 32,
  INTERMEDIATE: 60,
  ADVANCED: 82,
  EXPERT: 98,
};

export const PROFICIENCY_LABEL: Record<Proficiency, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  EXPERT: "Expert",
};

export const PRIORITY_META: Record<TaskPriority, { label: string; className: string }> = {
  HIGH: { label: "High", className: "bg-rose-500/10 text-rose-300 border-rose-500/20" },
  MEDIUM: { label: "Medium", className: "bg-amber-500/10 text-amber-300 border-amber-500/20" },
  LOW: { label: "Low", className: "bg-zinc-500/15 text-zinc-300 border-zinc-500/20" },
};

export function TypeBadge({ type }: { type: ProjectType }) {
  const meta = PROJECT_TYPE_META[type];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${meta.className}`}>
      {meta.label}
    </span>
  );
}

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  const meta = APPLICATION_STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${meta.className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const meta = PRIORITY_META[priority];
  return (
    <span className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider ${meta.className}`}>
      {meta.label}
    </span>
  );
}
