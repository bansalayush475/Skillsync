import { useEffect, useState, type FormEvent } from "react";
import { useAppStore } from "../store/useAppStore";
import { BrandMark, GoogleIcon, LoaderIcon, XIcon } from "./Icons";

export function AuthModal() {
  const isOpen = useAppStore((s) => s.isAuthOpen);
  const authMode = useAppStore((s) => s.authMode);
  const closeAuth = useAppStore((s) => s.closeAuth);
  const openAuth = useAppStore((s) => s.openAuth);
  const signInWithEmail = useAppStore((s) => s.signInWithEmail);
  const signUpWithEmail = useAppStore((s) => s.signUpWithEmail);
  const signInWithGoogle = useAppStore((s) => s.signInWithGoogle);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [university, setUniversity] = useState("");
  const [department, setDepartment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setErrorMsg(null);
      setSuccessMsg(null);
      setSubmitting(false);
      setGoogleLoading(false);
    }
  }, [isOpen, authMode]);

  if (!isOpen) return null;

  const isSignup = authMode === "signup";

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    if (isSignup) {
      const res = await signUpWithEmail({
        fullName,
        email,
        password,
        university,
        department,
      });
      setSubmitting(false);
      if (!res.ok) {
        setErrorMsg(res.error ?? "Could not create account.");
      } else if (res.needsEmailConfirm) {
        setSuccessMsg("Check your email inbox to confirm your account, then sign in.");
      }
    } else {
      const res = await signInWithEmail({ email, password });
      setSubmitting(false);
      if (!res.ok) {
        setErrorMsg(res.error ?? "Invalid email or password.");
      }
    }
  };

  const handleGoogle = async () => {
    setErrorMsg(null);
    setGoogleLoading(true);
    const res = await signInWithGoogle();
    if (!res.ok) {
      setGoogleLoading(false);
      const raw = res.error ?? "";
      if (raw.toLowerCase().includes("provider is not enabled") || raw.toLowerCase().includes("unsupported provider")) {
        setErrorMsg(
          "Google OAuth isn't enabled in Supabase yet. Go to Supabase Dashboard → Authentication → Providers → Google, enable it, and add your Google Client ID & Secret (redirect URI: https://lrodcdpsmzsykzproggs.supabase.co/auth/v1/callback)."
        );
      } else {
        setErrorMsg(raw || "Could not start Google Sign-In. Try again or use email login below.");
      }
    }
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={closeAuth}
    >
      <div
        className="animate-scale-pop w-full max-w-md overflow-hidden rounded-2xl border border-white/[0.12] bg-[#111115] p-6 shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7" />
            <div>
              <h2 className="text-base font-semibold text-white">
                {isSignup ? "Create account" : "Sign in"}
              </h2>
              <p className="text-xs text-zinc-400">
                Powered by Supabase Auth & PostgreSQL
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuth}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        {/* Real Google OAuth */}
        <button
          type="button"
          disabled={googleLoading || submitting}
          onClick={handleGoogle}
          className="btn-magnetic mt-6 flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/[0.14] bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-white transition hover:border-white/25 hover:bg-white/[0.09] disabled:opacity-60"
        >
          {googleLoading ? (
            <LoaderIcon className="h-4 w-4 animate-spin" />
          ) : (
            <GoogleIcon className="h-4 w-4" />
          )}
          <span>Continue with Google</span>
        </button>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/[0.08]" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">
            or email
          </span>
          <div className="h-px flex-1 bg-white/[0.08]" />
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs leading-5 text-rose-300">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mb-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2.5 text-xs leading-5 text-emerald-300">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isSignup && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Full name</label>
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@university.edu"
              className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">Password</label>
            <input
              required
              minLength={6}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isSignup ? "At least 6 characters" : "Your password"}
              className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
            />
          </div>

          {isSignup && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  University
                </label>
                <input
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                  placeholder="IIT Delhi"
                  className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Department
                </label>
                <input
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="Computer Science"
                  className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none transition focus:border-[#c8ff3e]/70"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || googleLoading}
            className="accent-btn btn-magnetic flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {submitting && <LoaderIcon className="h-4 w-4 animate-spin" />}
            <span>{isSignup ? "Create account" : "Sign in"}</span>
          </button>
        </form>

        <div className="mt-5 border-t border-white/[0.08] pt-4 text-center text-xs text-zinc-400">
          {isSignup ? "Already registered? " : "New to SkillSync? "}
          <button
            type="button"
            onClick={() => openAuth(isSignup ? "signin" : "signup")}
            className="font-medium text-white underline underline-offset-4 hover:text-[#c8ff3e]"
          >
            {isSignup ? "Sign in" : "Create account"}
          </button>
        </div>
      </div>
    </div>
  );
}
