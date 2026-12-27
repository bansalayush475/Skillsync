import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "../store/useAppStore";
import { Avatar } from "./Avatar";
import { BellIcon, CheckIcon, XIcon } from "./Icons";

export function NotificationBell() {
  const user = useAppStore((s) => s.user);
  const incomingRequests = useAppStore((s) => s.incomingRequests);
  const receivedInvites = useAppStore((s) => s.receivedInvites);
  const applications = useAppStore((s) => s.applications);
  const reviewApplication = useAppStore((s) => s.reviewApplication);
  const respondToInvite = useAppStore((s) => s.respondToInvite);
  const openAuth = useAppStore((s) => s.openAuth);

  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) {
      document.addEventListener("mousedown", onDocClick);
      document.addEventListener("keydown", onEsc);
    }
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const pendingRequests = incomingRequests.filter((r) => r.status === "PENDING");
  const pendingInvites = receivedInvites.filter((i) => i.status === "PENDING");
  const updatedApps = applications.filter(
    (a) => a.status === "ACCEPTED" || a.status === "REJECTED"
  );

  const badgeCount = user ? pendingRequests.length + pendingInvites.length : 0;

  const handleReview = async (id: string, decision: "ACCEPTED" | "REJECTED") => {
    setBusyId(id);
    await reviewApplication(id, decision);
    setBusyId(null);
  };

  const handleInvite = async (id: string, decision: "ACCEPTED" | "DECLINED") => {
    setBusyId(id);
    await respondToInvite(id, decision);
    setBusyId(null);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => {
          if (!user) {
            openAuth("signin");
            return;
          }
          setOpen((v) => !v);
        }}
        aria-label="Notifications"
        title="Notifications"
        className="relative grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
      >
        <BellIcon className="h-4 w-4" />
        {badgeCount > 0 && (
          <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#c8ff3e] px-1 font-mono text-[9px] font-bold text-[#0a0a0b] shadow-sm">
            {badgeCount}
          </span>
        )}
      </button>

      {open && (
        <div className="animate-scale-pop absolute right-0 top-11 z-50 w-80 overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111114] shadow-2xl shadow-black/70 sm:w-96">
          <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
            <div>
              <p className="font-display text-sm font-semibold text-white">Notifications</p>
              <p className="text-[11px] text-zinc-500">
                {badgeCount > 0
                  ? `${badgeCount} action${badgeCount === 1 ? "" : "s"} waiting`
                  : "All caught up"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate("/workspace");
              }}
              className="text-xs font-medium text-[#c8ff3e] hover:underline"
            >
              Workspace →
            </button>
          </div>

          <div className="max-h-96 divide-y divide-white/[0.06] overflow-y-auto">
            {pendingRequests.length === 0 &&
            pendingInvites.length === 0 &&
            updatedApps.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-xs font-medium text-zinc-300">No notifications yet</p>
                <p className="mt-1 text-[11px] text-zinc-500">
                  Join requests and invites appear here automatically.
                </p>
              </div>
            ) : (
              <>
                {pendingRequests.map((req) => (
                  <div key={req.id} className="p-3.5 hover:bg-white/[0.02]">
                    <div className="flex items-start gap-3">
                      <Avatar
                        initials={req.applicantInitials}
                        avatarUrl={req.applicantAvatarUrl}
                        size="sm"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs leading-5 text-zinc-200">
                          <span className="font-semibold text-white">{req.applicantName}</span>{" "}
                          requested to join{" "}
                          <span className="font-medium text-white">{req.projectTitle}</span> as{" "}
                          <span className="font-mono text-[11px] text-[#c8ff3e]">
                            {req.roleTitle}
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-500">{req.submittedAt}</p>
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => void handleReview(req.id, "ACCEPTED")}
                            className="accent-btn inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold disabled:opacity-60"
                          >
                            <CheckIcon className="h-3 w-3" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => void handleReview(req.id, "REJECTED")}
                            className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:bg-rose-500/15 hover:text-rose-300 disabled:opacity-60"
                          >
                            <XIcon className="h-3 w-3" />
                            <span>Decline</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}

                {pendingInvites.map((inv) => (
                  <div key={inv.id} className="p-3.5 hover:bg-white/[0.02]">
                    <p className="text-xs leading-5 text-zinc-200">
                      <span className="font-semibold text-white">{inv.senderName}</span> invited you
                      to <span className="font-medium text-white">{inv.projectTitle}</span> as{" "}
                      <span className="font-mono text-[11px] text-sky-400">{inv.roleTitle}</span>
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">{inv.sentAt}</p>
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        disabled={busyId === inv.id}
                        onClick={() => void handleInvite(inv.id, "ACCEPTED")}
                        className="accent-btn inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold disabled:opacity-60"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        disabled={busyId === inv.id}
                        onClick={() => void handleInvite(inv.id, "DECLINED")}
                        className="rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:bg-white/[0.08] disabled:opacity-60"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}

                {updatedApps.slice(0, 4).map((app) => (
                  <div key={app.id} className="p-3.5">
                    <p className="text-xs leading-5 text-zinc-300">
                      Your request for{" "}
                      <span className="font-medium text-white">{app.projectTitle}</span> (
                      {app.roleTitle}) was{" "}
                      <span
                        className={
                          app.status === "ACCEPTED"
                            ? "font-semibold text-emerald-400"
                            : "font-semibold text-rose-400"
                        }
                      >
                        {app.status === "ACCEPTED" ? "approved" : "declined"}
                      </span>
                      .
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">{app.submittedAt}</p>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
