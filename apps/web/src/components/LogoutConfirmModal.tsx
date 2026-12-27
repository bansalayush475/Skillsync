import { useState } from "react";
import { useAppStore } from "../store/useAppStore";
import { LoaderIcon, LogOutIcon, XIcon } from "./Icons";

export function LogoutConfirmModal() {
  const isOpen = useAppStore((s) => s.isLogoutConfirmOpen);
  const setOpen = useAppStore((s) => s.setLogoutConfirmOpen);
  const user = useAppStore((s) => s.user);
  const signOut = useAppStore((s) => s.signOut);
  const [loading, setLoading] = useState(false);

  if (!isOpen || !user) return null;

  const handleConfirm = async () => {
    setLoading(true);
    await signOut();
    setLoading(false);
    setOpen(false);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="animate-scale-pop w-full max-w-sm rounded-2xl border border-white/[0.12] bg-[#111114] p-6 shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-rose-500/25 bg-rose-500/10 text-rose-400">
              <LogOutIcon className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-white">Sign out?</h2>
              <p className="text-xs text-zinc-400">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="rounded-lg p-1 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-6 text-zinc-400">
          Are you sure you want to log out of your SkillSync account? Your projects and data remain
          safely saved in Supabase.
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={() => setOpen(false)}
            className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.06] disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => void handleConfirm()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-400 disabled:opacity-60"
          >
            {loading && <LoaderIcon className="h-3.5 w-3.5 animate-spin" />}
            <span>Yes, sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
