"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  LogOut,
  Sparkles,
  Target,
  TriangleAlert,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { useAuth } from "@/components/auth/auth-provider";
import { ChipMultiSelect, SkillPicker } from "@/components/onboarding/skill-picker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  generatePlanForUser,
  type GenerationStage,
} from "@/lib/client/generate-plan";
import { EDUCATION_OPTIONS, INTEREST_OPTIONS, ROLE_SUGGESTIONS } from "@/lib/constants";
import { loadWorkspace } from "@/lib/data/store";
import { cn } from "@/lib/utils";

type FormState = {
  full_name: string;
  education: string;
  current_skills: string[];
  interests: string[];
  target_role: string;
  weekly_hours: number;
  timeline_weeks: number;
};

const STEPS = [
  { title: "About you", hint: "Name and education" },
  { title: "Skills", hint: "What you already know" },
  { title: "Target", hint: "Role, time and timeline" },
  { title: "Review", hint: "Confirm and generate" },
];

const STAGE_ITEMS: { stage: GenerationStage; label: string; detail: string }[] = [
  { stage: "profile", label: "Saving your profile", detail: "Education, skills and goals" },
  { stage: "analysis", label: "Analysing skill gaps", detail: "Matching you against the target role" },
  { stage: "roadmap", label: "Building roadmap & projects", detail: "Sequencing weeks and portfolio work" },
  { stage: "saving", label: "Saving your plan", detail: "Syncing to your workspace" },
];

const STAGE_ORDER: Record<GenerationStage, number> = {
  profile: 0,
  analysis: 1,
  roadmap: 2,
  projects: 2,
  saving: 3,
};

function FullScreenLoader() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4">
      <Logo />
      <Loader2 className="h-5 w-5 animate-spin text-brand-400" />
    </div>
  );
}

export function OnboardingFlow() {
  const router = useRouter();
  const { user, loading: authLoading, isDemo, signOut } = useAuth();

  const [ready, setReady] = React.useState(false);
  const [step, setStep] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const [generating, setGenerating] = React.useState(false);
  const [stage, setStage] = React.useState<GenerationStage>("profile");
  const [generationError, setGenerationError] = React.useState<string | null>(null);

  const [form, setForm] = React.useState<FormState>({
    full_name: "",
    education: "",
    current_skills: [],
    interests: [],
    target_role: "",
    weekly_hours: 10,
    timeline_weeks: 12,
  });

  React.useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/login");
      return;
    }

    let active = true;
    loadWorkspace(user.id)
      .then((workspace) => {
        if (!active) return;
        if (workspace.profile?.onboarding_complete) {
          router.replace("/dashboard");
          return;
        }
        setForm((current) => ({
          ...current,
          full_name: workspace.profile?.full_name || user.name || "",
          education: workspace.profile?.education || "",
          current_skills: workspace.profile?.current_skills ?? [],
          interests: workspace.profile?.interests ?? [],
          target_role: workspace.profile?.target_role || "",
          weekly_hours: workspace.profile?.weekly_hours || 10,
          timeline_weeks: workspace.profile?.timeline_weeks || 12,
        }));
        setReady(true);
      })
      .catch(() => {
        if (!active) return;
        setForm((current) => ({ ...current, full_name: current.full_name || user.name || "" }));
        setReady(true);
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, user?.id, router]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function validateStep(): string | null {
    if (step === 0) {
      if (form.full_name.trim().length < 2) return "Please enter your full name.";
      if (!form.education) return "Select your highest education level.";
    }
    if (step === 1) {
      if (form.current_skills.length === 0) return "Add at least one skill you already have.";
      if (form.interests.length === 0) return "Pick at least one interest so we can tailor projects.";
    }
    if (step === 2) {
      if (form.target_role.trim().length < 2) return "Enter the role you are targeting.";
    }
    return null;
  }

  function goNext() {
    const message = validateStep();
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    setStep((current) => Math.min(current + 1, STEPS.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setError(null);
    setStep((current) => Math.max(current - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleGenerate() {
    if (!user) return;
    setError(null);
    setGenerationError(null);
    setStage("profile");
    setGenerating(true);

    try {
      await generatePlanForUser(
        user.id,
        user.email,
        {
          full_name: form.full_name.trim(),
          education: form.education,
          current_skills: form.current_skills,
          interests: form.interests,
          target_role: form.target_role.trim(),
          weekly_hours: form.weekly_hours,
          timeline_weeks: form.timeline_weeks,
        },
        setStage,
      );
      router.replace("/dashboard");
    } catch (caught) {
      setGenerationError(
        caught instanceof Error
          ? caught.message
          : "We could not generate your plan. Check your connection and try again.",
      );
      setGenerating(false);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.replace("/login");
  }

  if (authLoading || !ready) return <FullScreenLoader />;

  const totalHours = form.weekly_hours * form.timeline_weeks;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-ink-900/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Logo href="/" />
          <div className="flex items-center gap-3">
            {isDemo ? (
              <Badge variant="warning" className="hidden sm:inline-flex">
                Demo mode
              </Badge>
            ) : null}
            <span className="hidden text-xs text-slate-500 sm:block">{user?.email}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSignOut}
              aria-label="Sign out"
              className="text-slate-500 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        {generating ? (
          <Card className="border-white/10 bg-ink-800/70">
            <CardHeader>
              <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/10">
                <Sparkles className="h-6 w-6 text-brand-400" />
              </div>
              <CardTitle className="text-2xl">Building your career plan</CardTitle>
              <CardDescription>
                Personalising everything for{" "}
                <span className="text-slate-200">{form.target_role.trim()}</span>. This usually
                takes 10–30 seconds.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <Progress value={((STAGE_ORDER[stage] + 1) / STAGE_ITEMS.length) * 100} />

              <ul className="space-y-3">
                {STAGE_ITEMS.map((item, index) => {
                  const current = STAGE_ORDER[stage];
                  const isDone = index < current;
                  const isActive = index === current;
                  return (
                    <li
                      key={item.stage}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border p-3.5 transition-colors",
                        isActive
                          ? "border-brand-500/30 bg-brand-500/[0.06]"
                          : "border-white/[0.06] bg-white/[0.01]",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
                          isDone
                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                            : isActive
                              ? "border-brand-500/40 bg-brand-500/15 text-brand-400"
                              : "border-white/10 text-slate-600",
                        )}
                      >
                        {isDone ? (
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        ) : isActive ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <span className="text-[10px] font-semibold">{index + 1}</span>
                        )}
                      </span>
                      <div>
                        <p
                          className={cn(
                            "text-sm font-medium",
                            isDone || isActive ? "text-slate-100" : "text-slate-500",
                          )}
                        >
                          {item.label}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">{item.detail}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {generationError ? (
                <div className="space-y-3 rounded-xl border border-red-500/20 bg-red-500/[0.08] p-4">
                  <div className="flex gap-2.5 text-sm text-red-200">
                    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{generationError}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleGenerate}>
                      Try again
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setGenerating(false);
                        setGenerationError(null);
                      }}
                    >
                      Back to review
                    </Button>
                  </div>
                </div>
              ) : (
                <p className="text-[11px] leading-relaxed text-slate-500">
                  Your plan is generated server-side. AI API keys never reach the browser, and if
                  the provider is unavailable the built-in planner fills in automatically.
                </p>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="mb-8">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-400">
                Step {step + 1} of {STEPS.length}
              </p>
              <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {step === 0
                  ? "Let's start with you"
                  : step === 1
                    ? "What do you already know?"
                    : step === 2
                      ? "Where are you headed?"
                      : "Ready to generate your plan"}
              </h1>
              <p className="mt-1.5 text-sm text-slate-400">
                {step === 0
                  ? "This shapes how your plan is framed — no resumes needed."
                  : step === 1
                    ? "We compare your skills against real job expectations for your target role."
                    : step === 2
                      ? "Be honest about time. A realistic plan beats an ambitious one you abandon."
                      : "One last check before the AI builds your roadmap."}
              </p>
            </div>

            <div className="mb-8 flex items-center gap-2">
              {STEPS.map((item, index) => (
                <React.Fragment key={item.title}>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                        index < step
                          ? "border-brand-500 bg-brand-500 text-ink-900"
                          : index === step
                            ? "border-brand-500/50 bg-brand-500/10 text-brand-300"
                            : "border-white/10 text-slate-600",
                      )}
                    >
                      {index < step ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
                    </span>
                    <span
                      className={cn(
                        "hidden text-xs sm:block",
                        index === step ? "font-medium text-slate-200" : "text-slate-500",
                      )}
                    >
                      {item.title}
                    </span>
                  </div>
                  {index < STEPS.length - 1 ? (
                    <div
                      className={cn(
                        "h-px flex-1",
                        index < step ? "bg-brand-500/50" : "bg-white/10",
                      )}
                    />
                  ) : null}
                </React.Fragment>
              ))}
            </div>

            <Card className="border-white/10 bg-ink-800/60">
              <CardContent className="space-y-6 p-5 sm:p-7">
                {step === 0 ? (
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="full-name">Full name</Label>
                      <Input
                        id="full-name"
                        value={form.full_name}
                        onChange={(event) => update("full_name", event.target.value)}
                        placeholder="Aarav Sharma"
                        autoComplete="name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Highest education</Label>
                      <Select
                        value={form.education}
                        onValueChange={(value) => update("education", value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select your education level" />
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

                    <div className="flex gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                      <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-brand-400" />
                      <p className="text-xs leading-relaxed text-slate-400">
                        Education helps us pitch the roadmap at the right depth. It never blocks
                        you from a target role — skills and shipped work matter more.
                      </p>
                    </div>
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <div>
                        <Label>Current skills</Label>
                        <p className="mt-1 text-xs text-slate-500">
                          Include tools, languages and soft skills you can actually use.
                        </p>
                      </div>
                      <SkillPicker
                        value={form.current_skills}
                        onChange={(skills) => update("current_skills", skills)}
                      />
                    </div>

                    <div className="h-px bg-white/[0.06]" />

                    <div className="space-y-3">
                      <div>
                        <Label>Interests</Label>
                        <p className="mt-1 text-xs text-slate-500">
                          Pick up to 8 domains you enjoy — projects will lean into these.
                        </p>
                      </div>
                      <ChipMultiSelect
                        options={INTEREST_OPTIONS}
                        value={form.interests}
                        onChange={(interests) => update("interests", interests)}
                        max={8}
                      />
                    </div>
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="space-y-7">
                    <div className="space-y-2.5">
                      <Label htmlFor="target-role">Target role</Label>
                      <Input
                        id="target-role"
                        value={form.target_role}
                        onChange={(event) => update("target_role", event.target.value)}
                        placeholder="e.g. Frontend Developer"
                      />
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {ROLE_SUGGESTIONS.slice(0, 8).map((role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => update("target_role", role)}
                            className={cn(
                              "rounded-full border px-3 py-1 text-[11px] transition-colors",
                              form.target_role === role
                                ? "border-brand-500/50 bg-brand-500/15 text-brand-200"
                                : "border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200",
                            )}
                          >
                            {role}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-end justify-between">
                        <div>
                          <Label>Learning time</Label>
                          <p className="mt-1 text-xs text-slate-500">
                            Focused hours you can realistically protect each week.
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-display text-2xl font-semibold text-brand-400">
                            {form.weekly_hours}
                          </span>
                          <span className="ml-1 text-xs text-slate-500">hrs/week</span>
                        </div>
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
                      <div className="flex justify-between text-[10px] text-slate-600">
                        <span>2 hrs</span>
                        <span>40 hrs</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-end justify-between">
                        <div>
                          <Label>Target timeline</Label>
                          <p className="mt-1 text-xs text-slate-500">
                            How long until you want to be interview-ready?
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-display text-2xl font-semibold text-brand-400">
                            {form.timeline_weeks}
                          </span>
                          <span className="ml-1 text-xs text-slate-500">weeks</span>
                        </div>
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
                      <div className="flex flex-wrap gap-1.5">
                        {[8, 12, 16, 24, 36].map((weeks) => (
                          <button
                            key={weeks}
                            type="button"
                            onClick={() => update("timeline_weeks", weeks)}
                            className={cn(
                              "rounded-full border px-3 py-1 text-[11px] transition-colors",
                              form.timeline_weeks === weeks
                                ? "border-brand-500/50 bg-brand-500/15 text-brand-200"
                                : "border-white/10 text-slate-400 hover:border-white/20 hover:text-slate-200",
                            )}
                          >
                            {weeks} weeks
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 rounded-xl border border-brand-500/15 bg-brand-500/[0.06] p-3.5 text-xs text-brand-200">
                      <Clock className="h-4 w-4 shrink-0 text-brand-400" />
                      That is roughly{" "}
                      <strong className="font-semibold">{totalHours} focused hours</strong> in
                      total. We will sequence the plan to fit.
                    </div>
                  </div>
                ) : null}

                {step === 3 ? (
                  <div className="space-y-5">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Target role
                        </p>
                        <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-100">
                          <Target className="h-4 w-4 text-brand-400" />
                          {form.target_role.trim()}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Commitment
                        </p>
                        <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-100">
                          <Clock className="h-4 w-4 text-brand-400" />
                          {form.weekly_hours} hrs/week · {form.timeline_weeks} weeks
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Education
                        </p>
                        <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-slate-100">
                          <GraduationCap className="h-4 w-4 text-brand-400" />
                          {form.education}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                          Total focus time
                        </p>
                        <p className="mt-1.5 text-sm font-medium text-slate-100">
                          ~{totalHours} hours
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Skills you brought ({form.current_skills.length})
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {form.current_skills.slice(0, 14).map((skill) => (
                          <Badge key={skill} variant="secondary">
                            {skill}
                          </Badge>
                        ))}
                        {form.current_skills.length > 14 ? (
                          <Badge variant="outline">+{form.current_skills.length - 14} more</Badge>
                        ) : null}
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                        Interests ({form.interests.length})
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {form.interests.map((interest) => (
                          <Badge key={interest} variant="outline">
                            {interest}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-3 rounded-xl border border-brand-500/15 bg-brand-500/[0.06] p-4">
                      <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
                      <p className="text-xs leading-relaxed text-brand-100/90">
                        Next, AI analyses your gap against {form.target_role.trim()} expectations,
                        builds a week-by-week roadmap, and recommends three portfolio projects.
                      </p>
                    </div>
                  </div>
                ) : null}

                {error ? (
                  <div className="flex gap-2.5 rounded-xl border border-red-500/20 bg-red-500/[0.08] p-3 text-xs text-red-200">
                    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                ) : null}

                <div className="flex items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
                  {step === 0 ? (
                    <Button asChild variant="ghost">
                      <Link href="/">Cancel</Link>
                    </Button>
                  ) : (
                    <Button variant="ghost" onClick={goBack}>
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </Button>
                  )}

                  {step < STEPS.length - 1 ? (
                    <Button onClick={goNext}>
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button onClick={handleGenerate}>
                      <Sparkles className="h-4 w-4" />
                      Generate my plan
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            <p className="mt-5 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-600">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500/70" />
              You can change any of this later from your profile.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
