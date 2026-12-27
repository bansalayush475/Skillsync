import { useEffect, useState, type FormEvent } from "react";
import { useAppStore } from "../store/useAppStore";
import { Avatar } from "./Avatar";
import { SkillPicker } from "./SkillPicker";
import { LoaderIcon, XIcon } from "./Icons";

export function EditProfileModal() {
  const isOpen = useAppStore((s) => s.isProfileModalOpen);
  const setOpen = useAppStore((s) => s.setProfileModalOpen);
  const user = useAppStore((s) => s.user);
  const builders = useAppStore((s) => s.builders);
  const updateMyProfile = useAppStore((s) => s.updateMyProfile);

  const myProfile = builders.find((b) => b.id === user?.id);

  const [headline, setHeadline] = useState("");
  const [university, setUniversity] = useState("");
  const [department, setDepartment] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [availabilityHrs, setAvailabilityHrs] = useState(10);
  const [githubHandle, setGithubHandle] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      setHeadline(myProfile?.headline ?? "University Builder");
      setUniversity(myProfile?.university ?? user.university ?? "");
      setDepartment(myProfile?.department ?? user.department ?? "");
      setBio(myProfile?.bio ?? "");
      setSkills(myProfile?.skills ?? []);
      setAvailabilityHrs(myProfile?.availabilityHrs ?? 10);
      setGithubHandle(myProfile?.githubHandle ?? "");
    }
  }, [isOpen, user, myProfile]);

  if (!isOpen || !user) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const ok = await updateMyProfile({
      headline,
      university,
      department,
      bio,
      skills,
      availabilityHrs,
      githubHandle,
    });
    setSaving(false);
    if (ok) setOpen(false);
  };

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={() => setOpen(false)}
    >
      <div
        className="animate-scale-pop max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#111114] p-6 shadow-2xl shadow-black/70"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <Avatar initials={user.initials} avatarUrl={user.avatarUrl} size="md" />
            <div>
              <h2 className="font-display text-base font-semibold text-white">{user.fullName}</h2>
              <p className="text-xs text-zinc-400">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close profile editor"
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">Headline</label>
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. ML & Backend Engineer"
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">
                GitHub username
              </label>
              <input
                value={githubHandle}
                onChange={(e) => setGithubHandle(e.target.value)}
                placeholder="octocat"
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">University</label>
              <input
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                placeholder="IIT Delhi"
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">Department</label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="CSE"
                className="w-full rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-300">Hours / week</label>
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

          <div>
            <label className="mb-1 block text-xs font-medium text-zinc-300">Bio</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell teammates what you enjoy building..."
              className="w-full resize-none rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-sm text-white outline-none focus:border-[#c8ff3e]/70"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-zinc-300">
              Skills <span className="text-zinc-500">({skills.length}/10)</span>
            </label>
            <SkillPicker skills={skills} onChange={setSkills} max={10} />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-white/[0.08] pt-4">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="accent-btn inline-flex items-center gap-2 rounded-lg px-5 py-2 text-xs font-semibold disabled:opacity-60"
            >
              {saving && <LoaderIcon className="h-3.5 w-3.5 animate-spin" />}
              <span>Save profile</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
