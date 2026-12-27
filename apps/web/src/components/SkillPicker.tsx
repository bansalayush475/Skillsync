import { useState, type KeyboardEvent } from "react";
import { SKILL_CATALOG } from "../data/catalog";
import { PlusIcon, XIcon } from "./Icons";

interface SkillPickerProps {
  skills: string[];
  onChange: (next: string[]) => void;
  max?: number;
}

export function SkillPicker({ skills, onChange, max = 10 }: SkillPickerProps) {
  const [input, setInput] = useState("");

  const addSkill = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    if (skills.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
      setInput("");
      return;
    }
    if (skills.length >= max) return;
    onChange([...skills, cleaned]);
    setInput("");
  };

  const removeSkill = (skill: string) => {
    onChange(skills.filter((s) => s !== skill));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill(input.replace(/,$/, ""));
    }
  };

  const query = input.trim().toLowerCase();
  const suggestions = SKILL_CATALOG.filter(
    (s) =>
      !skills.some((existing) => existing.toLowerCase() === s.toLowerCase()) &&
      (!query || s.toLowerCase().includes(query))
  );

  return (
    <div className="space-y-3">
      {/* Selected skills */}
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#c8ff3e]/50 bg-[#c8ff3e]/15 px-2.5 py-1 font-mono text-[11px] font-medium text-[#c8ff3e]"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => removeSkill(skill)}
                aria-label={`Remove ${skill}`}
                className="rounded-full p-0.5 transition hover:bg-white/15"
              >
                <XIcon className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Custom skill input */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={skills.length >= max}
          placeholder={
            skills.length >= max
              ? `Maximum ${max} skills selected`
              : "Type a skill (e.g. ML, Solidity, Blender) and press Enter"
          }
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0b0b0e] px-3 py-2 text-xs text-white outline-none transition placeholder:text-zinc-500 focus:border-[#c8ff3e]/70 disabled:opacity-60"
        />
        <button
          type="button"
          disabled={!input.trim() || skills.length >= max}
          onClick={() => addSkill(input)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-2 text-xs font-medium text-white transition hover:bg-white/[0.1] disabled:opacity-40"
        >
          <PlusIcon className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </div>

      {/* Suggestions */}
      {suggestions.length > 0 && skills.length < max && (
        <div>
          <p className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
            Suggestions
          </p>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.slice(0, 14).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => addSkill(item)}
                className="rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[11px] font-medium text-zinc-300 transition hover:border-[#c8ff3e]/40 hover:bg-[#c8ff3e]/10 hover:text-[#c8ff3e]"
              >
                + {item}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
