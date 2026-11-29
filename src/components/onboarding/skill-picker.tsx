"use client";

import * as React from "react";
import { Plus, Search, X } from "lucide-react";
import { ALL_SKILLS } from "@/lib/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function SkillPicker({
  value,
  onChange,
  max = 30,
}: {
  value: string[];
  onChange: (skills: string[]) => void;
  max?: number;
}) {
  const [query, setQuery] = React.useState("");

  const selectedKeys = React.useMemo(
    () => new Set(value.map((skill) => skill.toLowerCase())),
    [value],
  );

  const suggestions = React.useMemo(() => {
    const needle = query.trim().toLowerCase();
    return ALL_SKILLS.filter(
      (skill) =>
        !selectedKeys.has(skill.toLowerCase()) &&
        (needle.length === 0 || skill.toLowerCase().includes(needle)),
    ).slice(0, 36);
  }, [query, selectedKeys]);

  const trimmed = query.trim();
  const canAddCustom =
    trimmed.length >= 2 &&
    value.length < max &&
    !value.some((skill) => skill.toLowerCase() === trimmed.toLowerCase()) &&
    !ALL_SKILLS.some((skill) => skill.toLowerCase() === trimmed.toLowerCase());

  function add(skill: string) {
    if (value.length >= max) return;
    if (value.some((entry) => entry.toLowerCase() === skill.toLowerCase())) return;
    onChange([...value, skill]);
    setQuery("");
  }

  function remove(skill: string) {
    onChange(value.filter((entry) => entry !== skill));
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              if (canAddCustom) add(trimmed);
            }
          }}
          placeholder="Search skills — e.g. React, SQL, Figma"
          className="pl-10"
          aria-label="Search skills"
        />
      </div>

      {value.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {value.map((skill) => (
            <Badge key={skill} variant="default" className="gap-1 py-1 pl-2.5 pr-1">
              {skill}
              <button
                type="button"
                onClick={() => remove(skill)}
                className="ml-0.5 rounded-full p-0.5 text-brand-300/70 transition-colors hover:bg-brand-500/20 hover:text-brand-100"
                aria-label={`Remove ${skill}`}
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-500">
          Pick everything you have used, even at a basic level. You can add custom skills.
        </p>
      )}

      <div className="max-h-56 overflow-y-auto rounded-xl border border-white/[0.07] bg-ink-900/40 p-2.5">
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((skill) => (
            <button
              key={skill}
              type="button"
              onClick={() => add(skill)}
              disabled={value.length >= max}
              className={cn(
                "rounded-lg border border-white/[0.08] bg-white/[0.02] px-2.5 py-1.5 text-xs text-slate-300 transition-colors hover:border-brand-500/40 hover:bg-brand-500/10 hover:text-brand-200 disabled:cursor-not-allowed disabled:opacity-40",
              )}
            >
              {skill}
            </button>
          ))}
          {canAddCustom ? (
            <button
              type="button"
              onClick={() => add(trimmed)}
              className="inline-flex items-center gap-1 rounded-lg border border-brand-500/40 bg-brand-500/10 px-2.5 py-1.5 text-xs font-medium text-brand-200 transition-colors hover:bg-brand-500/20"
            >
              <Plus className="h-3 w-3" />
              Add “{trimmed}”
            </button>
          ) : null}
          {suggestions.length === 0 && !canAddCustom ? (
            <p className="px-1 py-2 text-xs text-slate-500">
              No matches. Try a different term or add your own above.
            </p>
          ) : null}
        </div>
      </div>
      <p className="text-[11px] text-slate-500">
        {value.length}/{max} selected · {ALL_SKILLS.length} suggestions
      </p>
    </div>
  );
}

export function ChipMultiSelect({
  options,
  value,
  onChange,
  max = 8,
}: {
  options: string[];
  value: string[];
  onChange: (next: string[]) => void;
  max?: number;
}) {
  function toggle(option: string) {
    if (value.includes(option)) {
      onChange(value.filter((entry) => entry !== option));
      return;
    }
    if (value.length >= max) return;
    onChange([...value, option]);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const active = value.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => toggle(option)}
            aria-pressed={active}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs transition-colors",
              active
                ? "border-brand-500/50 bg-brand-500/15 font-medium text-brand-200"
                : "border-white/10 bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-slate-200",
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}
