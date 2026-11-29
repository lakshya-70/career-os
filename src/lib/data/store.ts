import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  EMPTY_WORKSPACE,
  type AnalysisRecord,
  type PlanSource,
  type Profile,
  type ProjectRecommendation,
  type Roadmap,
  type Workspace,
} from "@/lib/types";

const LOCAL_PREFIX = "career-os:workspace:";

type LocalWorkspace = Workspace & { updatedAt: string };

function localKey(userId: string) {
  return `${LOCAL_PREFIX}${userId}`;
}

function readLocal(userId: string): Workspace {
  if (typeof window === "undefined") return EMPTY_WORKSPACE;
  try {
    const raw = window.localStorage.getItem(localKey(userId));
    if (!raw) return EMPTY_WORKSPACE;
    const parsed = JSON.parse(raw) as Partial<LocalWorkspace>;
    return {
      profile: parsed.profile ?? null,
      analysis: parsed.analysis ?? null,
      roadmap: parsed.roadmap ?? null,
      projects: parsed.projects ?? [],
      progress: parsed.progress ?? {},
      roadmapId: parsed.roadmapId ?? null,
      sources: parsed.sources ?? EMPTY_WORKSPACE.sources,
    };
  } catch {
    return EMPTY_WORKSPACE;
  }
}

function writeLocal(userId: string, patch: Partial<Workspace>): Workspace {
  const next: LocalWorkspace = {
    ...readLocal(userId),
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(localKey(userId), JSON.stringify(next));
  }
  return next;
}

function requireDb() {
  const db = getSupabaseClient();
  if (!db) throw new Error("Supabase is not configured.");
  return db;
}

function dbError(context: string, message?: string) {
  return new Error(`${context}${message ? `: ${message}` : "."}`);
}

export async function loadWorkspace(userId: string): Promise<Workspace> {
  if (!isSupabaseConfigured()) return readLocal(userId);
  const db = requireDb();

  const [profileRes, analysisRes, roadmapRes, projectsRes, progressRes] = await Promise.all([
    db.from("profiles").select("*").eq("id", userId).maybeSingle(),
    db
      .from("skill_analyses")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    db
      .from("roadmaps")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    db
      .from("project_plans")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    db.from("progress").select("roadmap_id, milestone_id, completed").eq("user_id", userId),
  ]);

  if (profileRes.error) throw dbError("Could not load profile", profileRes.error.message);

  const profileRow = profileRes.data;
  const profile: Profile | null = profileRow
    ? {
        id: profileRow.id,
        email: profileRow.email ?? "",
        full_name: profileRow.full_name ?? "",
        education: profileRow.education ?? "",
        current_skills: profileRow.current_skills ?? [],
        interests: profileRow.interests ?? [],
        target_role: profileRow.target_role ?? "",
        weekly_hours: Number(profileRow.weekly_hours ?? 8),
        timeline_weeks: Number(profileRow.timeline_weeks ?? 12),
        onboarding_complete: Boolean(profileRow.onboarding_complete),
        created_at: profileRow.created_at ?? undefined,
        updated_at: profileRow.updated_at ?? undefined,
      }
    : null;

  const analysisRow = analysisRes.data;
  const analysis: AnalysisRecord | null = analysisRow
    ? {
        id: analysisRow.id,
        target_role: analysisRow.target_role,
        analysis: {
          existing_skills: analysisRow.existing_skills ?? [],
          must_learn: analysisRow.must_learn ?? [],
          should_learn: analysisRow.should_learn ?? [],
          can_learn: analysisRow.can_learn ?? [],
          identified_gap: analysisRow.identified_gap ?? "",
        },
        source: (analysisRow.source as PlanSource) ?? "fallback",
        created_at: analysisRow.created_at ?? undefined,
      }
    : null;

  const roadmapRow = roadmapRes.data;
  const roadmap: Roadmap | null = roadmapRow
    ? {
        summary: roadmapRow.summary ?? "",
        target_role: roadmapRow.target_role,
        timeline_weeks: Number(roadmapRow.timeline_weeks ?? 12),
        weekly_hours: Number(roadmapRow.weekly_hours ?? 8),
        milestones: Array.isArray(roadmapRow.milestones) ? roadmapRow.milestones : [],
      }
    : null;

  const progress: Record<string, boolean> = {};
  for (const row of progressRes.data ?? []) {
    if (row.completed) progress[row.milestone_id] = true;
  }

  return {
    profile,
    analysis,
    roadmap,
    projects: (projectsRes.data?.items as ProjectRecommendation[]) ?? [],
    progress,
    roadmapId: roadmapRow?.id ?? null,
    sources: {
      analysis: (analysis?.source as PlanSource) ?? "fallback",
      roadmap: (roadmapRow?.source as PlanSource) ?? "fallback",
      projects: ((projectsRes.data?.source as PlanSource) ?? "fallback") as PlanSource,
    },
  };
}

export async function saveProfile(
  userId: string,
  profile: Omit<Profile, "id" | "onboarding_complete" | "created_at" | "updated_at">,
): Promise<void> {
  if (!isSupabaseConfigured()) {
    const current = readLocal(userId);
    writeLocal(userId, {
      profile: {
        ...profile,
        id: userId,
        onboarding_complete: true,
        created_at: current.profile?.created_at ?? new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    });
    return;
  }

  const db = requireDb();
  const { error } = await db.from("profiles").upsert(
    {
      id: userId,
      email: profile.email,
      full_name: profile.full_name,
      education: profile.education,
      current_skills: profile.current_skills,
      interests: profile.interests,
      target_role: profile.target_role,
      weekly_hours: profile.weekly_hours,
      timeline_weeks: profile.timeline_weeks,
      onboarding_complete: true,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" },
  );
  if (error) throw dbError("Could not save profile", error.message);
}

export async function saveAnalysis(
  userId: string,
  targetRole: string,
  analysis: AnalysisRecord["analysis"],
  source: PlanSource,
): Promise<void> {
  if (!isSupabaseConfigured()) {
    writeLocal(userId, {
      analysis: { target_role: targetRole, analysis, source, created_at: new Date().toISOString() },
      sources: { ...readLocal(userId).sources, analysis: source },
    });
    return;
  }

  const db = requireDb();
  const { error } = await db.from("skill_analyses").insert({
    user_id: userId,
    target_role: targetRole,
    existing_skills: analysis.existing_skills,
    must_learn: analysis.must_learn,
    should_learn: analysis.should_learn,
    can_learn: analysis.can_learn,
    identified_gap: analysis.identified_gap,
    source,
  });
  if (error) throw dbError("Could not save skill analysis", error.message);
}

export async function saveRoadmap(
  userId: string,
  roadmap: Roadmap,
  source: PlanSource,
): Promise<string> {
  if (!isSupabaseConfigured()) {
    const roadmapId = `local-${Date.now()}`;
    writeLocal(userId, {
      roadmap,
      roadmapId,
      progress: {},
      sources: { ...readLocal(userId).sources, roadmap: source },
    });
    return roadmapId;
  }

  const db = requireDb();
  const { data, error } = await db
    .from("roadmaps")
    .insert({
      user_id: userId,
      target_role: roadmap.target_role,
      timeline_weeks: roadmap.timeline_weeks,
      weekly_hours: roadmap.weekly_hours,
      summary: roadmap.summary,
      milestones: roadmap.milestones,
      source,
    })
    .select("id")
    .single();

  if (error || !data) throw dbError("Could not save roadmap", error?.message);

  await db
    .from("progress")
    .delete()
    .eq("user_id", userId)
    .neq("roadmap_id", data.id);

  return data.id as string;
}

export async function saveProjects(
  userId: string,
  targetRole: string,
  projects: ProjectRecommendation[],
  source: PlanSource,
): Promise<void> {
  if (!isSupabaseConfigured()) {
    writeLocal(userId, {
      projects,
      sources: { ...readLocal(userId).sources, projects: source },
    });
    return;
  }

  const db = requireDb();
  const { error } = await db.from("project_plans").insert({
    user_id: userId,
    target_role: targetRole,
    items: projects,
    source,
  });
  if (error) throw dbError("Could not save project recommendations", error.message);
}

export async function setMilestoneProgress(
  userId: string,
  roadmapId: string,
  milestoneId: string,
  completed: boolean,
): Promise<void> {
  if (!isSupabaseConfigured()) {
    const workspace = readLocal(userId);
    writeLocal(userId, {
      progress: { ...workspace.progress, [milestoneId]: completed },
    });
    return;
  }

  const db = requireDb();
  const { error } = await db.from("progress").upsert(
    {
      user_id: userId,
      roadmap_id: roadmapId,
      milestone_id: milestoneId,
      completed,
      completed_at: completed ? new Date().toISOString() : null,
    },
    { onConflict: "user_id,roadmap_id,milestone_id" },
  );
  if (error) throw dbError("Could not update progress", error.message);
}

export async function resetProgress(userId: string, roadmapId: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    writeLocal(userId, { progress: {} });
    return;
  }

  const db = requireDb();
  const { error } = await db
    .from("progress")
    .delete()
    .eq("user_id", userId)
    .eq("roadmap_id", roadmapId);
  if (error) throw dbError("Could not reset progress", error.message);
}
