"use client";

import { useState } from "react";
import { Eye, EyeOff, MailCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { appendRedirectTo, defaultDestination, getOnboardingPath } from "@/lib/onboarding";
import { createProviderListing } from "@/lib/provider-signup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AuthForm({
  mode,
  redirectTo,
  onAuthenticated,
  onSwitchMode,
  signupRole,
  signupProviderCategory,
  referralCode,
}: {
  mode: "login" | "signup";
  redirectTo?: string;
  // When provided (e.g. embedded in AuthModal), skip the normal page-navigation
  // behavior entirely and just hand back the authenticated user id — the caller
  // decides what happens next without losing whatever page they were already on.
  onAuthenticated?: (userId: string) => void;
  // When provided, the "log in instead / sign up instead" link toggles in place
  // (e.g. inside a modal) rather than navigating to /login or /signup.
  onSwitchMode?: () => void;
  // Private, hand-sent signup links (e.g. /signup/property-manager) pass this so
  // a brand-new account gets flipped straight to that role and into /partners,
  // instead of the normal room-seeker/investor onboarding wizard. Must work for
  // BOTH auth paths below — Google OAuth never runs onAuthenticated/routeAfterAuth
  // at all (it redirects through /auth/callback instead), so this also has to be
  // threaded through the callback URL for that path to end up in the same place.
  signupRole?: string;
  // Private per-category signup links (e.g. /signup/provider/insurance,
  // /signup/property-manager) pass this so the new account also gets a
  // pre-approved service_providers row in that category, not just the role
  // flip — a property manager is one account that both manages room
  // listings/tenant enquiries (role) and replies to investor quote requests
  // (service_providers row), not two separate account types.
  // { dbValue, label } matches lib/service-categories.ts.
  signupProviderCategory?: { dbValue: string; label: string };
  // From a referral link (?ref=CODE on /signup) — stamped onto the new
  // account's referred_by column right after signup. Only ever acted on in
  // signup mode; harmless if present during a login.
  referralCode?: string;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const explicitDestination = redirectTo && redirectTo.startsWith("/") ? redirectTo : null;

  // Send the user to wherever they actually need to go next: resume onboarding if
  // it isn't finished yet, otherwise their real destination — an explicit one (e.g.
  // back to a listing) if we have it, else the right home for this account —
  // /dashboard for investors, /account for everyone else, kept deliberately separate.
  async function routeAfterAuth(userId: string) {
    if (onAuthenticated) {
      onAuthenticated(userId);
      return;
    }

    if (mode === "signup" && referralCode) {
      const { data: referrerId } = await supabase.rpc("resolve_referrer_id", {
        p_referral_code: referralCode,
      });
      // .is("referred_by", null) is belt-and-suspenders — a brand-new row is
      // always null here anyway — and referrerId !== userId blocks someone
      // "referring" themselves with their own link.
      if (referrerId && referrerId !== userId) {
        await supabase.from("users").update({ referred_by: referrerId }).eq("id", userId).is("referred_by", null);
      }
    }

    if (signupProviderCategory) {
      const { data: authUser } = await supabase.auth.getUser();
      await createProviderListing(
        supabase,
        userId,
        authUser.user?.email ?? "",
        signupRole ?? "provider",
        signupProviderCategory.dbValue,
        signupProviderCategory.label
      );
      // Straight to filling in their business details rather than the portal
      // home, since a brand-new provider listing only has placeholder text.
      router.push("/partners/profile");
      router.refresh();
      return;
    }

    if (signupRole) {
      await supabase.from("users").update({ role: signupRole }).eq("id", userId);
      router.push("/partners");
      router.refresh();
      return;
    }

    const { data: profile } = await supabase
      .from("users")
      .select("onboarding_step, investor_access, role")
      .eq("id", userId)
      .maybeSingle();

    // Only carry an explicit redirect (e.g. back to a listing) into onboarding —
    // never a fabricated default, since investor vs tenant intent isn't decided
    // yet at this point and that default would wrongly stick through every step.
    const onboardingPath = getOnboardingPath(profile?.onboarding_step);
    if (onboardingPath) {
      router.push(appendRedirectTo(onboardingPath, explicitDestination));
    } else {
      router.push(
        explicitDestination ?? defaultDestination(profile?.investor_access, profile?.role)
      );
    }
    router.refresh();
  }

  async function handleGoogleAuth() {
    setError(null);
    const callbackUrl = new URL("/auth/callback", window.location.origin);
    if (explicitDestination) {
      callbackUrl.searchParams.set("redirectTo", explicitDestination);
    }
    if (signupRole) {
      callbackUrl.searchParams.set("assignRole", signupRole);
    }
    if (signupProviderCategory) {
      callbackUrl.searchParams.set("providerCategoryValue", signupProviderCategory.dbValue);
      callbackUrl.searchParams.set("providerCategoryLabel", signupProviderCategory.label);
    }
    if (mode === "signup" && referralCode) {
      callbackUrl.searchParams.set("ref", referralCode);
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl.toString() },
    });
    if (error) setError(error.message);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setError(error.message);
      } else if (data.session && data.user) {
        // Email confirmation disabled — user is already signed in.
        await routeAfterAuth(data.user.id);
      } else {
        setMessage("sent");
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setError(error.message);
      } else if (data.user) {
        await routeAfterAuth(data.user.id);
      }
    }
    setLoading(false);
  }

  const signupHref = redirectTo ? `/signup?redirectTo=${encodeURIComponent(redirectTo)}` : "/signup";
  const loginHref = redirectTo ? `/login?redirectTo=${encodeURIComponent(redirectTo)}` : "/login";

  // Sign-up with email confirmation on: the form has done its job, so replace
  // it with the one thing left to do instead of leaving it there to be
  // submitted a second time.
  if (message) {
    return (
      <div className="w-full max-w-sm space-y-4 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-linen text-ink">
          <MailCheck className="h-5 w-5" />
        </div>
        <h3 className="font-display text-xl text-ink">Check your email</h3>
        <p className="text-sm text-body">
          We&apos;ve sent a confirmation link to <span className="font-medium text-ink">{email}</span>.
          Open it to confirm your account, then log in.
        </p>
        <p className="text-xs text-muted">Not there? Check your spam or promotions folder.</p>
        {onSwitchMode ? (
          <Button type="button" variant="outline" className="w-full" onClick={() => { setMessage(null); onSwitchMode(); }}>
            Log in
          </Button>
        ) : (
          <Button asChild variant="outline" className="w-full">
            <Link href={loginHref}>Log in</Link>
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm space-y-5">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={handleGoogleAuth}
      >
        <GoogleIcon className="mr-2 h-4 w-4" />
        Continue with Google
      </Button>

      <div className="flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-xs uppercase tracking-wide text-muted">Or</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          inputMode="email"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className="pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted transition-colors hover:text-ink focus-visible:text-ink focus-visible:outline-none"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Please wait…" : mode === "login" ? "Log in" : "Create free account"}
      </Button>

      <p className="text-center text-sm text-muted">
        {mode === "login" ? (
          <>
            Don&apos;t have an account?{" "}
            {onSwitchMode ? (
              <button
                type="button"
                onClick={onSwitchMode}
                className="text-ink underline underline-offset-4"
              >
                Sign up
              </button>
            ) : (
              <Link href={signupHref} className="text-ink underline underline-offset-4">
                Sign up
              </Link>
            )}
          </>
        ) : (
          <>
            Already have an account?{" "}
            {onSwitchMode ? (
              <button
                type="button"
                onClick={onSwitchMode}
                className="text-ink underline underline-offset-4"
              >
                Log in
              </button>
            ) : (
              <Link href={loginHref} className="text-ink underline underline-offset-4">
                Log in
              </Link>
            )}
          </>
        )}
      </p>
      </form>
    </div>
  );
}

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" {...props}>
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.89c2.28-2.1 3.56-5.2 3.56-8.82Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.89-3c-1.08.73-2.46 1.16-4.04 1.16-3.1 0-5.73-2.1-6.67-4.92H1.32v3.09A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.33 14.33A7.2 7.2 0 0 1 4.95 12c0-.81.14-1.6.38-2.33V6.58H1.32A12 12 0 0 0 0 12c0 1.94.46 3.77 1.32 5.42l4.01-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.94 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.32 6.58l4.01 3.09C6.27 6.85 8.9 4.75 12 4.75Z"
      />
    </svg>
  );
}
