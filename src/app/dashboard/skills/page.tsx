import type { Metadata } from "next";
import { SkillsView } from "@/components/dashboard/skills-view";

export const metadata: Metadata = {
  title: "Skill Gap",
};

export default function SkillsPage() {
  return <SkillsView />;
}
