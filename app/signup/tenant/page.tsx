import { SignupShell } from "@/components/signup-shell";

export default function TenantSignupPage({
  searchParams,
}: {
  searchParams: { redirectTo?: string; ref?: string };
}) {
  return (
    <SignupShell
      audience="tenant"
      redirectTo={searchParams.redirectTo}
      referralCode={searchParams.ref}
    />
  );
}
