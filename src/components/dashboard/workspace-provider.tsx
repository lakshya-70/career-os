"use client";

import * as React from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { loadWorkspace, resetProgress, setMilestoneProgress } from "@/lib/data/store";
import { EMPTY_WORKSPACE, type Workspace } from "@/lib/types";

type WorkspaceContextValue = {
  workspace: Workspace;
  loading: boolean;
  ready: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  toggleMilestone: (milestoneId: string, completed: boolean) => Promise<void>;
  resetAllProgress: () => Promise<void>;
};

const WorkspaceContext = React.createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [workspace, setWorkspace] = React.useState<Workspace>(EMPTY_WORKSPACE);
  const [loading, setLoading] = React.useState(true);
  const [loadedUserId, setLoadedUserId] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const userId = user?.id ?? null;

  const refresh = React.useCallback(async () => {
    if (!userId) {
      setWorkspace(EMPTY_WORKSPACE);
      setLoadedUserId(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await loadWorkspace(userId);
      setWorkspace(data);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load your workspace.");
    } finally {
      setLoadedUserId(userId);
      setLoading(false);
    }
  }, [userId]);

  React.useEffect(() => {
    void refresh();
  }, [refresh]);

  const toggleMilestone = React.useCallback(
    async (milestoneId: string, completed: boolean) => {
      if (!userId || !workspace.roadmapId) return;
      const previous = workspace.progress;
      setWorkspace((current) => ({
        ...current,
        progress: { ...current.progress, [milestoneId]: completed },
      }));
      try {
        await setMilestoneProgress(userId, workspace.roadmapId, milestoneId, completed);
      } catch (caught) {
        setWorkspace((current) => ({ ...current, progress: previous }));
        throw caught;
      }
    },
    [userId, workspace.roadmapId, workspace.progress],
  );

  const resetAllProgress = React.useCallback(async () => {
    if (!userId || !workspace.roadmapId) return;
    const previous = workspace.progress;
    setWorkspace((current) => ({ ...current, progress: {} }));
    try {
      await resetProgress(userId, workspace.roadmapId);
    } catch (caught) {
      setWorkspace((current) => ({ ...current, progress: previous }));
      throw caught;
    }
  }, [userId, workspace.roadmapId, workspace.progress]);

  const ready = userId ? loadedUserId === userId : true;

  const value = React.useMemo(
    () => ({ workspace, loading, ready, error, refresh, toggleMilestone, resetAllProgress }),
    [workspace, loading, ready, error, refresh, toggleMilestone, resetAllProgress],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = React.useContext(WorkspaceContext);
  if (!context) throw new Error("useWorkspace must be used inside <WorkspaceProvider>.");
  return context;
}
