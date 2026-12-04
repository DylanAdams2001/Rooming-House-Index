"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { dashboardStats } from "@/lib/mock-data";
import { markSignupIntent, type SignupIntent } from "@/lib/signup-intent";

// The sign-up page, in two versions: /signup/investor and /signup/tenant. Only
// the words differ. The form, and where it sends people afterwards, is the
// same, except that each version notes its audience so onboarding doesn't have
// to ask "What brings you here?".
const COPY: Record<
  SignupIntent,
  {
    eyebrow: string;
    heading: string;
    intro: string;
    points: string[];
    formIntro: string;
    footnote: string;
    other: { label: string; href: string };
  }
> = {
  tenant: {
    eyebrow: "Free account",
    heading: "One account for every room you enquire about",
    intro:
      "Create it once and you're set up for every room on the site. Looking around never needs an account.",
    points: [
      "Message the property team and confirm inspection times in one thread",
      "Fill in your application once and reuse it for every room",
      "Save the rooms you like and come back to them",
    ],
    formIntro: "Free to join. It takes under a minute.",
    footnote: "Self-contained studios and rooms across Victoria.",
    other: { label: "Investing in rooming houses? Sign up as an investor", href: "/signup/investor" },
  },
  investor: {
    eyebrow: "Free investor access",
    heading: "See the numbers before you choose a suburb",
    intro:
      "Room rental rates and registered rooming house supply across Victoria, built for this asset class.",
    points: [
      "What a room rents for, suburb by suburb",
      "How many registered rooming houses already operate in each suburb",
      "Save the suburbs you're watching and come back to them",
      "Message vetted insurance, legal and maintenance providers",
    ],
    formIntro: "Free while we're in early access. No card needed.",
    footnote: `Register data updated ${dashboardStats.dataUpdated}. Not financial advice.`,
    other: { label: "Looking for a room? Sign up as a tenant", href: "/signup/tenant" },
  },
};

export function SignupShell({
  audience,
  redirectTo,
  referralCode,
  presetIntent = true,
}: {
  audience: SignupIntent;
  // False on the plain /signup link, where we can't be sure who the visitor
  // is (a referral link, say): they see the tenant wording but onboarding
  // still asks what brings them here.
  presetIntent?: boolean;
  redirectTo?: string;
  referralCode?: string;
}) {
  const copy = COPY[audience];

  useEffect(() => {
    if (presetIntent) markSignupIntent(audience);
  }, [audience, presetIntent]);

  return (
    <div className="grid min-h-screen grid-cols-1 grid-rows-[auto_1fr] lg:grid-cols-2 lg:grid-rows-1">
      {/* What they get */}
      <aside className="flex flex-col bg-ink px-6 py-8 text-white lg:px-14 lg:py-12">
        <Link href="/" className="font-display text-lg tracking-tight text-white lg:text-xl">
          Rooming House Standard
        </Link>

        <div className="mt-8 max-w-md lg:my-auto lg:py-10">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-white/60">
            {copy.eyebrow}
          </p>
          <h1 className="font-display text-3xl leading-tight text-white lg:text-[2.6rem]">
            {copy.heading}
          </h1>
          <p className="mt-4 text-sm text-white/75 lg:text-base">{copy.intro}</p>

          <ul className="mt-6 hidden space-y-3 sm:block lg:mt-8">
            {copy.points.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm text-white/85">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10">
                  <Check className="h-3 w-3" />
                </span>
                {point}
              </li>
            ))}
          </ul>

          {audience === "investor" && (
            <dl className="mt-10 hidden grid-cols-2 gap-6 border-t border-white/15 pt-6 lg:grid">
              <div>
                <dt className="font-display text-3xl text-white">
                  {dashboardStats.totalSuburbsTracked}
                </dt>
                <dd className="mt-1 text-xs text-white/60">Suburbs tracked across Victoria</dd>
              </div>
              <div>
                <dt className="font-display text-3xl text-white">
                  {dashboardStats.verifiedSuburbs}
                </dt>
                <dd className="mt-1 text-xs text-white/60">Suburbs with verified room rates</dd>
              </div>
            </dl>
          )}
        </div>

        <p className="mt-auto hidden text-xs text-white/40 lg:block">{copy.footnote}</p>
      </aside>

      {/* The form */}
      <main className="flex flex-col items-center justify-start bg-offwhite px-6 py-10 lg:justify-center lg:py-12">
        <div className="w-full max-w-sm rounded-card border border-line bg-white p-8 shadow-sm">
          <h2 className="mb-1 text-center font-display text-2xl text-ink">Create your account</h2>
          <p className="mb-8 text-center text-sm text-body">{copy.formIntro}</p>
          <AuthForm mode="signup" redirectTo={redirectTo} referralCode={referralCode} />
        </div>
        <Link
          href={copy.other.href}
          className="mt-6 text-center text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
        >
          {copy.other.label}
        </Link>
      </main>
    </div>
  );
}
