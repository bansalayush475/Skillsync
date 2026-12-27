interface AvatarProps {
  initials: string;
  avatarUrl?: string;
  tone?: string;
  size?: "xs" | "sm" | "md" | "lg";
  ring?: boolean;
}

const SIZE_MAP = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
};

export function Avatar({
  initials,
  avatarUrl,
  tone = "from-[#c8ff3e]/25 to-emerald-500/10 text-[#c8ff3e] border-[#c8ff3e]/25",
  size = "md",
  ring = false,
}: AvatarProps) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={initials}
        referrerPolicy="no-referrer"
        className={`shrink-0 rounded-full border border-white/15 object-cover ${SIZE_MAP[size]} ${ring ? "ring-2 ring-[#0a0a0b]" : ""}`}
      />
    );
  }
  return (
    <div
      className={`grid shrink-0 place-items-center rounded-full border bg-gradient-to-br font-semibold tracking-tight ${SIZE_MAP[size]} ${tone} ${ring ? "ring-2 ring-[#0a0a0b]" : ""}`}
    >
      {initials}
    </div>
  );
}

export function AvatarStack({
  members,
  max = 3,
}: {
  members: Array<{ initials: string; name: string; avatarUrl?: string; tone?: string }>;
  max?: number;
}) {
  const shown = members.slice(0, max);
  const extra = members.length - shown.length;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((m, idx) => (
        <div key={`${m.name}-${idx}`} title={m.name}>
          <Avatar initials={m.initials} avatarUrl={m.avatarUrl} tone={m.tone} size="xs" ring />
        </div>
      ))}
      {extra > 0 && (
        <div className="grid h-6 w-6 place-items-center rounded-full border border-white/10 bg-zinc-800 text-[10px] font-medium text-zinc-300 ring-2 ring-[#0a0a0b]">
          +{extra}
        </div>
      )}
    </div>
  );
}
