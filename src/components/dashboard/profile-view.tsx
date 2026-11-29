"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  GraduationCap,
  LogOut,
  Save,
  Sparkles,
  Target,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { useWorkspace } from "@/components/dashboard/workspace-provider";
import { RegeneratePlanButton } from "@/components/dashboard/regenerate-plan-button";
import { SourceBadge } from "@/components/dashboard/source-badge";
import { ChipMultiSelect, SkillPicker } from "@/components/onboarding/skill-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EDUCATION_OPTIONS, INTEREST_OPTIONS, ROLE_SUGGESTIONS } from "@/lib/constants";
import { saveProfile } from "@/lib/data/store";
import { formatDate } from "@/lib/utils";

type ProfileForm = {
  full_name: string;
  education: string;
  target_role: string;
  weekly_hours: number;
  timeline_weeks: number;
  current_skills: string[];
  interests: string[];
};

export function ProfileView() {
  const router = useRouter();
  const { user, isDemo, signOut } = useAuth();
  const { workspace, refresh } = useWorkspace();
  const { profile, sources } = workspace;

  const [form, setForm] = React.useState<ProfileForm>({
    full_name: profile?.full_name ?? "",
    education: profile?.education ?? "",
    target_role: profile?.target_role ?? "",
    weekly_hours: profile?.weekly_hours ?? 10,
    timeline_weeks: profile?.timeline_weeks ?? 12,
    current_skills: profile?.current_skills ?? [],
    interests: profile?.interests ?? [],
  });
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [signingOut, setSigningOut] = React.useState(false);

  React.useEffect(() => {
    if (!profile) return;
    setForm({
      full_name: profile.full_name,
      education: profile.education,
      target_role: profile.target_role,
      weekly_hours: profile.weekly_hours,
      timeline_weeks: profile.timeline_weeks,
      current_skills: profile.current_skills,
      interests: profile.interests,
    });
  }, [profile]);

  if (!profile) return null;

  function update<K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault();
    if (!profile) return;
    setError(null);
    setSaved(false);

    if (form.full_name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (form.target_role.trim().length < 2) {
      setError("Please enter a target role.");
      return;
    }
    if (form.current_skills.length === 0) {
      setError("Keep at least one skill in your profile.");
      return;
    }

    setSaving(true);
    try {
      await saveProfile(profile.id, {
        email: profile.email,
        full_name: form.full_name.trim(),
        education: form.education,
        current_skills: form.current_skills,
        interests: form.interests,
        target_role: form.target_role.trim(),
        weekly_hours: form.weekly_hours,
        timeline_weeks: form.timeline_weeks,
      });
      await refresh();
      setSaved(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
    router.replace("/login");
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <form onSubmit={handleSave} className="space-y-5 lg:col-span-2">
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                <UserRound className="h-4 w-4" />
              </span>
              <CardTitle>Personal details</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input
                id="profile-name"
                value={form.full_name}
                onChange={(event) => update("full_name", event.target.value)}
                autoComplete="name"
              />
            </div>
            <div className="space-y-2">
              <Label>Education</Label>
              <Select
                value={form.education}
                onValueChange={(value) => update("education", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select education" />
                </SelectTrigger>
                <SelectContent>
                  {EDUCATION_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                <Target className="h-4 w-4" />
              </span>
              <CardTitle>Career target</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="profile-role">Target role</Label>
              <Input
                id="profile-role"
                value={form.target_role}
                onChange={(event) => update("target_role", event.target.value)}
                placeholder="e.g. Data Analyst"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ROLE_SUGGESTIONS.slice(0, 6).map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => update("target_role", role)}
                    className="rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-slate-400 transition-colors hover:border-brand-500/40 hover:text-brand-200"
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label>Weekly hours</Label>
                  <span className="text-sm font-semibold text-brand-400">
                    {form.weekly_hours} hrs
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={40}
                  step={1}
                  value={form.weekly_hours}
                  onChange={(event) => update("weekly_hours", Number(event.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-brand-500"
                  aria-label="Weekly learning hours"
                />
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label>Timeline</Label>
                  <span className="text-sm font-semibold text-brand-400">
                    {form.timeline_weeks} weeks
                  </span>
                </div>
                <input
                  type="range"
                  min={4}
                  max={52}
                  step={1}
                  value={form.timeline_weeks}
                  onChange={(event) => update("timeline_weeks", Number(event.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-brand-500"
                  aria-label="Timeline in weeks"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5 text-brand-500/70" />
              Total focus time: ~{form.weekly_hours * form.timeline_weeks} hours
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/10 text-brand-400">
                <GraduationCap className="h-4 w-4" />
              </span>
              <CardTitle>Skills & interests</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2.5">
              <Label>Current skills</Label>
              <SkillPicker
                value={form.current_skills}
                onChange={(skills) => update("current_skills", skills)}
              />
            </div>
            <div className="h-px bg-white/[0.06]" />
            <div className="space-y-2.5">
              <Label>Interests</Label>
              <ChipMultiSelect
                options={INTEREST_OPTIONS}
                value={form.interests}
                onChange={(interests) => update("interests", interests)}
                max={8}
              />
            </div>
          </CardContent>
        </Card>

        {error ? (
          <div className="flex gap-2.5 rounded-xl border border-red-500/20 bg-red-500/[0.08] p-3 text-xs text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            {error}
          </div>
        ) : null}

        {saved ? (
          <div className="flex gap-2.5 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.08] p-3 text-xs text-emerald-200">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            Profile saved. Regenerate your plan to apply skill or role changes.
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-2">
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>

      <div className="space-y-5">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Account</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Email
              </p>
              <p className="mt-1 truncate text-sm text-slate-200">{user?.email}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Authentication
              </p>
              <p className="mt-1 text-sm text-slate-200">
                {isDemo ? "Local demo session" : "Supabase Auth"}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Member since
              </p>
              <p className="mt-1 text-sm text-slate-200">{formatDate(profile.created_at)}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Plan sources
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <SourceBadge source={sources.analysis} />
                <SourceBadge source={sources.roadmap} />
                <SourceBadge source={sources.projects} />
              </div>
            </div>
            {isDemo ? (
              <Badge variant="warning" className="w-full justify-center py-1.5">
                Demo mode · data stays in this browser
              </Badge>
            ) : null}
            <Button
              variant="outline"
              className="w-full text-slate-300 hover:text-red-200"
              onClick={handleSignOut}
              disabled={signingOut}
            >
              <LogOut className="h-4 w-4" />
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-brand-500/20 bg-gradient-to-b from-brand-500/[0.07] to-transparent">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-400" />
              <CardTitle>Refresh your plan</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-xs leading-relaxed text-slate-400">
              Saved changes to your role, skills or timeline are not applied to the roadmap until
              you regenerate. This replaces the roadmap and resets milestone progress.
            </p>
            <RegeneratePlanButton
              label="Regenerate plan"
              className="w-full"
              variant="default"
              size="sm"
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
