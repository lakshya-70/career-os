import type { Metadata } from "next";
import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";

export const metadata: Metadata = {
  title: "Onboarding",
  description: "Tell us about your background, skills and target role.",
};

export default function OnboardingPage() {
  return <OnboardingFlow />;
}
