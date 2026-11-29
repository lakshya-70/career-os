"use client";

import * as React from "react";
import { RefreshCw, Sparkles } from "lucide-react";
import { useWorkspace } from "@/components/dashboard/workspace-provider";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { generatePlanForUser } from "@/lib/client/generate-plan";

export function RegeneratePlanButton({
  label = "Regenerate plan",
  variant = "outline",
  size = "default",
  className,
}: {
  label?: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  const { workspace, refresh } = useWorkspace();
  const { profile } = workspace;
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleRegenerate() {
    if (!profile) return;
    setLoading(true);
    setError(null);
    try {
      await generatePlanForUser(profile.id, profile.email, {
        full_name: profile.full_name,
        education: profile.education,
        current_skills: profile.current_skills,
        interests: profile.interests,
        target_role: profile.target_role,
        weekly_hours: profile.weekly_hours,
        timeline_weeks: profile.timeline_weeks,
      });
      await refresh();
      setOpen(false);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Could not regenerate your plan. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        className={className}
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        disabled={!profile}
      >
        <RefreshCw className="h-4 w-4" />
        {label}
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Regenerate your career plan?"
        description="This re-runs the skill-gap analysis, roadmap and project recommendations using your current profile. Your existing roadmap progress will be replaced."
        confirmLabel="Regenerate"
        onConfirm={handleRegenerate}
        loading={loading}
        error={error}
      />

      {loading ? (
        <span className="sr-only" aria-live="polite">
          <Sparkles /> Generating a fresh plan
        </span>
      ) : null}
    </>
  );
}
