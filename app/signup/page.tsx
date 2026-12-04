import { SignupShell } from "@/components/signup-shell";

// The plain /signup link. There are two sign-up pages, /signup/investor and
// /signup/tenant; this address shows the tenant one unless the visitor is on
// their way to the investor upgrade or the dashboard. Unlike the two dedicated
// pages, the tenant wording here doesn't answer onboarding's "What brings you
// here?" for them, because this link is also used for referrals.
export default function SignupPage({
  searchParams,
}: {
  searchParams: { redirectTo?: string; ref?: string };
}) {
  const destination = searchParams.redirectTo ?? "";
  const isInvestor =
    destination.startsWith("/account/upgrade") || destination.startsWith("/dashboard");

  return (
    <SignupShell
      audience={isInvestor ? "investor" : "tenant"}
      presetIntent={isInvestor}
      redirectTo={searchParams.redirectTo}
      referralCode={searchParams.ref}
    />
  );
}
