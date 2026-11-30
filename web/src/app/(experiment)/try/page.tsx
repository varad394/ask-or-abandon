import type { Metadata } from "next";
import { OnboardingForm } from "@/components/OnboardingForm";

export const metadata: Metadata = {
  title: "Acme Pay onboarding (demo) · Ask or Abandon",
};

export default function TryPage() {
  return <OnboardingForm />;
}
