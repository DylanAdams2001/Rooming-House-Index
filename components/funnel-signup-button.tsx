"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { AuthModal } from "@/components/auth-modal";
import { createClient } from "@/lib/supabase/client";
import { defaultDestination, getOnboardingPath } from "@/lib/onboarding";
import { markSignupIntent, type SignupIntent } from "@/lib/signup-intent";

// The sign-up button on the two funnel pages (/invest for investors, /rooms for
// tenants). It opens the sign-up pop-up in place, so the visitor never leaves
// the page, and notes which funnel they came through so onboarding can skip
// "What brings you here?".
export function FunnelSignupButton({
  audience,
  signupIntro,
  children,
  size = "lg",
  className,
}: {
  audience: SignupIntent;
  signupIntro: string;
  children: React.ReactNode;
  size?: "default" | "sm" | "lg";
  className?: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [showAuthModal, setShowAuthModal] = useState(false);

  function open() {
    markSignupIntent(audience);
    setShowAuthModal(true);
  }

  // Same routing rule as the normal signup/login flow: resume onboarding if it
  // isn't finished, otherwise send investors to /dashboard, everyone else to /account.
  async function handleAuthenticated(userId: string) {
    setShowAuthModal(false);
    const { data: profile } = await supabase
      .from("users")
      .select("onboarding_step, investor_access")
      .eq("id", userId)
      .maybeSingle();
    const onboardingPath = getOnboardingPath(profile?.onboarding_step);
    router.push(onboardingPath ?? defaultDestination(profile?.investor_access));
    router.refresh();
  }

  return (
    <>
      <Button size={size} className={className} onClick={open}>
        {children}
      </Button>
      {showAuthModal && (
        <AuthModal
          initialMode="signup"
          signupIntro={signupIntro}
          onClose={() => setShowAuthModal(false)}
          onAuthenticated={handleAuthenticated}
        />
      )}
    </>
  );
}
