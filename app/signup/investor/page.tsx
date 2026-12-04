import { SignupShell } from "@/components/signup-shell";

export default function InvestorSignupPage({
  searchParams,
}: {
  searchParams: { redirectTo?: string; ref?: string };
}) {
  return (
    <SignupShell
      audience="investor"
      redirectTo={searchParams.redirectTo}
      referralCode={searchParams.ref}
    />
  );
}
