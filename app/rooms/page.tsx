import Image from "next/image";
import Link from "next/link";
import { FunnelHeader } from "@/components/funnel-header";
import { SiteFooter } from "@/components/site-footer";
import { FunnelSignupButton } from "@/components/funnel-signup-button";
import { ListingCard } from "@/components/listing-card";
import { getApprovedListings } from "@/lib/listings";
import { ArrowRight, ClipboardList, MessageCircle, UserPlus } from "lucide-react";

// The tenant funnel page: where ads and links aimed at people looking for a
// room should land. The investor equivalent is /invest. One job, creating a
// free account, so it uses the minimal FunnelHeader rather than the full site nav.
const SIGNUP_INTRO = "Free to join. It takes under a minute.";

// The suite images are stills from the 3D walkthrough of a suite design, not
// photos of a particular room, so the page says so wherever they appear.
const RENDER_NOTE = "3D render of a suite design. Each listing shows its own photos.";

const SUITE_PHOTOS = [
  {
    src: "/rooms/suite-entry.jpg",
    alt: "Looking into a suite from its entry, past the kitchenette to the bedroom and ensuite",
    label: "Kitchenette at the entry, with the bedroom and ensuite beyond",
  },
  {
    src: "/rooms/suite-ensuite.jpg",
    alt: "A suite's ensuite bathroom with a walk-in shower, toilet and vanity",
    label: "A private ensuite bathroom",
  },
];

const INCLUDED = [
  { title: "Fully furnished", text: "Every room comes furnished, ready to move into." },
  { title: "Bills included", text: "Bills are included in the rent." },
  { title: "Registered rooming houses", text: "Self-contained studios and rooms across Victoria." },
];

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your free account",
    text: "An email and a password, or one click with Google.",
  },
  {
    icon: ClipboardList,
    title: "Fill in one application",
    text: "Add your details once and reuse the same application for every room you enquire about.",
  },
  {
    icon: MessageCircle,
    title: "Message the property team",
    text: "Ask your questions and confirm an inspection time, all in one thread.",
  },
];

const QUESTIONS = [
  {
    question: "Does it cost anything?",
    answer: "No. Creating an account and enquiring about rooms is free.",
  },
  {
    question: "What's included in the rent?",
    answer: "Every room is fully furnished, with bills included.",
  },
  {
    question: "Do I need an account just to look?",
    answer:
      "No. You can browse photos, pricing and inspection times without one. You need an account when you want to enquire.",
  },
];

export default async function RoomsFunnelPage() {
  const listings = (await getApprovedListings()).slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col">
      <FunnelHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-linen">
          <div className="container-page grid grid-cols-1 items-center gap-10 py-16 md:py-24 lg:grid-cols-2">
            <div className="text-center lg:text-left">
              <p className="mb-4 text-xs font-medium uppercase tracking-[0.2em] text-muted">
                Rooms across Victoria
              </p>
              <h1 className="font-display text-4xl leading-tight text-ink md:text-5xl">
                A furnished room, bills included. Enquire in minutes.
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-base text-body md:text-lg lg:mx-0">
                Self-contained studios and rooms in registered rooming houses. Create a free
                account to message the property team and book an inspection.
              </p>
              <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
                <FunnelSignupButton
                  audience="tenant"
                  signupIntro={SIGNUP_INTRO}
                  className="w-full sm:w-auto"
                >
                  Create free account
                </FunnelSignupButton>
                <Link
                  href="/listings"
                  className="flex items-center gap-1 text-sm font-medium text-ink underline-offset-4 hover:underline"
                >
                  Browse rooms first
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <p className="mt-3 text-xs text-muted">Free. Takes under a minute.</p>
            </div>

            <figure>
              <div className="overflow-hidden rounded-card border border-line shadow-lg">
                <Image
                  src="/rooms/suite-bedroom.jpg"
                  alt="A furnished suite bedroom with a sliding door to a private courtyard"
                  width={1600}
                  height={900}
                  priority
                  className="h-auto w-full"
                />
              </div>
              <figcaption className="mt-2 text-center text-xs text-muted lg:text-right">
                {RENDER_NOTE}
              </figcaption>
            </figure>
          </div>
        </section>

        {/* What every room includes */}
        <section className="border-b border-line bg-white">
          <div className="container-page grid grid-cols-1 gap-8 py-14 text-center sm:grid-cols-3">
            {INCLUDED.map(({ title, text }) => (
              <div key={title}>
                <p className="font-display text-xl text-ink">{title}</p>
                <p className="mt-1 text-sm text-body">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Inside a suite: stills from the 3D walkthrough */}
        <section className="border-b border-line bg-offwhite py-20">
          <div className="container-page">
            <div className="mx-auto max-w-2xl text-center">
              <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted">
                Inside a suite
              </p>
              <h2 className="font-display text-3xl text-ink md:text-4xl">
                Your own space, behind your own door
              </h2>
            </div>
            <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-6 md:grid-cols-2">
              {SUITE_PHOTOS.map(({ src, alt, label }) => (
                <figure key={src}>
                  <div className="overflow-hidden rounded-card border border-line bg-white shadow-sm">
                    <Image src={src} alt={alt} width={1200} height={675} className="h-auto w-full" />
                  </div>
                  <figcaption className="mt-3 text-sm text-body">{label}</figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-8 text-center text-xs text-muted">{RENDER_NOTE}</p>
          </div>
        </section>

        {/* How it works */}
        <section className="container-page py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted">
              How it works
            </p>
            <h2 className="font-display text-3xl text-ink md:text-4xl">
              From account to inspection in three steps
            </h2>
          </div>
          <ol className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="rounded-card border border-line bg-white p-6">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-linen text-ink">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
                    Step {i + 1}
                  </span>
                </div>
                <h3 className="font-display text-lg text-ink">{title}</h3>
                <p className="mt-2 text-sm text-body">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Rooms available now */}
        {listings.length > 0 && (
          <section className="border-t border-line bg-offwhite py-20">
            <div className="container-page">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-3xl text-ink md:text-4xl">
                    Rooms available now
                  </h2>
                  <p className="mt-2 text-sm text-body">
                    A few of the rooms you can enquire about today.
                  </p>
                </div>
                <Link
                  href="/listings"
                  className="flex items-center gap-1 text-sm font-medium text-ink hover:underline"
                >
                  See all rooms
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Questions */}
        <section className="border-t border-line bg-white py-20">
          <div className="container-page">
            <h2 className="text-center font-display text-3xl text-ink md:text-4xl">
              Before you sign up
            </h2>
            <div className="mx-auto mt-10 max-w-2xl space-y-4">
              {QUESTIONS.map(({ question, answer }) => (
                <div key={question} className="rounded-card border border-line bg-white p-6">
                  <p className="font-display text-lg text-ink">{question}</p>
                  <p className="mt-2 text-sm text-body">{answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="bg-ink">
          <div className="container-page flex flex-col items-center py-20 text-center">
            <h2 className="max-w-xl font-display text-3xl text-white md:text-4xl">
              Ready to find your next room?
            </h2>
            <p className="mt-4 max-w-md text-sm text-white/70 md:text-base">
              One free account covers every room on the site.
            </p>
            <FunnelSignupButton
              audience="tenant"
              signupIntro={SIGNUP_INTRO}
              className="mt-8 w-full bg-white text-ink hover:bg-white/90 sm:w-auto"
            >
              Create free account
            </FunnelSignupButton>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
