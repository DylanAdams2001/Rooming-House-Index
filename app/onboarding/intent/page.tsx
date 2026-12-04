"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { StepHeader } from "@/components/onboarding/step-header";
import { appendRedirectTo } from "@/lib/onboarding";
import { takeSignupIntent } from "@/lib/signup-intent";
import { Search, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

function IntentForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo");
  const supabase = createClient();

  const [userId, setUserId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [submitting, setSubmitting] = useState<"tenant" | "investor" | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        const here = appendRedirectTo("/onboarding/intent", redirectTo);
        router.push(`/login?redirectTo=${encodeURIComponent(here)}`);
        return;
      }
      setUserId(user.id);
      // Came through /signup/investor, /signup/tenant or the /invest page: the
      // question is already answered, so answer it for them and move on.
      const preset = takeSignupIntent();
      if (preset) {
        choose(preset, user.id);
        return;
      }
      setLoaded(true);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function choose(intent: "tenant" | "investor", id: string | null = userId) {
    if (!id || submitting) return;
    setSubmitting(intent);

    const nextStep = intent === "investor" ? "investor_details" : "photo";
    await supabase
      .from("users")
      .update({
        signup_intent: intent,
        onboarding_step: nextStep,
        // No paywall for now — choosing "investor" here unlocks the dashboard
        // immediately, same as everyone else's account otherwise works.
        ...(intent === "investor" ? { investor_access: "active" } : {}),
      })
      .eq("id", id);

    const nextPath = intent === "investor" ? "/onboarding/investor-details" : "/onboarding/photo";
    router.push(appendRedirectTo(nextPath, redirectTo));
  }

  return (
    <>
      <StepHeader
        step={2}
        totalSteps={3}
        title="What brings you here?"
        subtitle="Helps us show you the right information from here on."
      />

      <div className="grid grid-cols-1 gap-3">
        <button
          type="button"
          onClick={() => choose("tenant")}
          disabled={!loaded || !!submitting}
          className={cn(
            "flex items-center gap-4 rounded-card border border-line p-5 text-left transition-colors hover:border-ink hover:bg-linen",
            submitting === "tenant" && "opacity-60"
          )}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linen">
            <Search className="h-5 w-5 text-ink" />
          </div>
          <div>
            <p className="font-display text-lg text-ink">I&apos;m looking for a room</p>
            <p className="text-sm text-muted">Browse listings and enquire about rooms.</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => choose("investor")}
          disabled={!loaded || !!submitting}
          className={cn(
            "flex items-center gap-4 rounded-card border border-line p-5 text-left transition-colors hover:border-ink hover:bg-linen",
            submitting === "investor" && "opacity-60"
          )}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-linen">
            <TrendingUp className="h-5 w-5 text-ink" />
          </div>
          <div>
            <p className="font-display text-lg text-ink">I&apos;m a property investor</p>
            <p className="text-sm text-muted">Suburb data, market rates, and provider access.</p>
          </div>
        </button>
      </div>
    </>
  );
}

export default function OnboardingIntentPage() {
  return (
    <Suspense fallback={null}>
      <IntentForm />
    </Suspense>
  );
}
