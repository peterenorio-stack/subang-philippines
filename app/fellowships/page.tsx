import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Leaf, Sprout, Users, BookOpen } from "lucide-react";
import { Header, Footer } from "../components";

export const metadata: Metadata = {
  title: "Fellowships | Subang Philippines",
  description:
    "Explore Subang Philippines fellowship programs that equip young people to lead community-based sustainability, conservation, and resilience initiatives.",
};

export default function FellowshipsPage() {
  return (
    <>
      <Header />

      <main className="bg-cream text-ink">
        {/* Hero */}
        <section className="bg-maroon text-cream">
          <div className="mx-auto max-w-7xl px-6 py-24 md:px-10 md:py-32">
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.25em] text-gold">
              Learn. Experience. Lead.
            </p>

            <h1 className="max-w-4xl text-5xl font-bold leading-tight md:text-7xl">
              Fellowships for a generation that creates change.
            </h1>

            <p className="mt-8 max-w-2xl text-lg leading-relaxed text-cream/80 md:text-xl">
              We believe young people become catalysts for change when they are
              given opportunities to learn, experience, and take responsibility
              for the communities and environments they are part of.
            </p>

            <div className="mt-10">
              <Link
                href="#our-fellowships"
                className="inline-flex items-center gap-3 rounded-full bg-gold px-7 py-4 font-semibold text-maroon transition hover:bg-white"
              >
                Explore our fellowships
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* Introduction */}
        <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
          <div className="grid gap-12 md:grid-cols-2 md:items-center">
            <div>
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
                Our approach
              </p>

              <h2 className="text-3xl font-bold leading-tight text-maroon md:text-5xl">
                Beyond learning. Into meaningful action.
              </h2>
            </div>

            <div className="space-y-5 text-base leading-relaxed text-ink/75 md:text-lg">
              <p>
                Subang Philippines develops fellowship experiences that connect
                young people with real community and environmental challenges.
                Through guided learning, practical engagement, and collaborative
                action, fellows are encouraged to turn knowledge into
                responsibility.
              </p>

              <p>
                Our fellowships are grounded in the belief that sustainable
                development must be community-led. External knowledge and
                partnerships should strengthen local capacities, encourage
                stewardship, and help communities build solutions that they can
                sustain.
              </p>
            </div>
          </div>
        </section>

        {/* Principles */}
        <section className="bg-white py-20 md:py-24">
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <div className="max-w-2xl">
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
                What guides us
              </p>

              <h2 className="text-3xl font-bold text-maroon md:text-5xl">
                A fellowship experience rooted in purpose.
              </h2>
            </div>

            <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: BookOpen,
                  title: "Learn with purpose",
                  description:
                    "Build foundational knowledge through guided and participatory learning.",
                },
                {
                  icon: Sprout,
                  title: "Experience the work",
                  description:
                    "Connect learning with practical activities and real-world conditions.",
                },
                {
                  icon: Users,
                  title: "Work with communities",
                  description:
                    "Recognize local knowledge, shared responsibility, and collective action.",
                },
                {
                  icon: Leaf,
                  title: "Lead with stewardship",
                  description:
                    "Develop the responsibility to care for people, places, and ecosystems.",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-ink/10 p-7"
                  >
                    <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-green/10 text-green">
                      <Icon size={24} />
                    </div>

                    <h3 className="mb-3 text-xl font-bold text-maroon">
                      {item.title}
                    </h3>

                    <p className="leading-relaxed text-ink/70">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Fellowships */}
        <section
          id="our-fellowships"
          className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28"
        >
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
              Our fellowship programs
            </p>

            <h2 className="text-3xl font-bold text-maroon md:text-5xl">
              Opportunities to grow, contribute, and lead.
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-ink/70">
              Each fellowship is designed around a specific development
              challenge, giving young people opportunities to deepen their
              understanding and contribute to meaningful action.
            </p>
          </div>

          {/* Bee Fellowship feature */}
          <div className="mt-14 overflow-hidden rounded-3xl bg-maroon text-cream">
            <div className="grid md:grid-cols-2">
              <div className="flex min-h-[360px] flex-col justify-center p-8 md:p-14">
                <span className="mb-5 w-fit rounded-full bg-gold/15 px-4 py-2 text-xs font-bold uppercase tracking-widest text-gold">
                  Flagship Youth Fellowship
                </span>

                <h3 className="text-4xl font-bold leading-tight md:text-5xl">
                  Bee Fellowship Program
                </h3>

                <p className="mt-6 text-lg leading-relaxed text-cream/80">
                  A Subang Philippines flagship youth fellowship for stingless
                  bee conservation. The program introduces young people to
                  native pollinators, biodiversity, responsible meliponiculture,
                  and community-based habitat stewardship.
                </p>

                <div className="mt-9">
                  <Link
                    href="/fellowships/bee-fellowship"
                    className="inline-flex items-center gap-3 rounded-full bg-gold px-7 py-4 font-semibold text-maroon transition hover:bg-white"
                  >
                    Explore the Bee Fellowship
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </div>

              <div className="flex min-h-[360px] items-center justify-center bg-green/20 p-10">
                <div className="max-w-sm text-center">
                  <div className="mx-auto mb-7 flex h-28 w-28 items-center justify-center rounded-full border border-gold/50 text-6xl">
                    🐝
                  </div>

                  <p className="text-sm font-bold uppercase tracking-[0.2em] text-gold">
                    Without bees
                  </p>

                  <p className="mt-3 text-3xl font-bold leading-snug">
                    There would be no farmers.
                  </p>

                  <p className="mt-5 text-sm leading-relaxed text-cream/70">
                    Building an environment where pollinators and communities
                    can thrive.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-10 text-sm leading-relaxed text-ink/60">
            More fellowship opportunities may be introduced as Subang expands
            its work with communities and partners.
          </p>
        </section>

        {/* Closing CTA */}
        <section className="bg-green text-white">
          <div className="mx-auto max-w-7xl px-6 py-20 text-center md:px-10 md:py-24">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-gold">
              Be part of the movement
            </p>

            <h2 className="mx-auto max-w-3xl text-3xl font-bold leading-tight md:text-5xl">
              Change begins when we choose to take responsibility.
            </h2>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/80">
              Explore opportunities to learn, serve, and contribute to a more
              sustainable and resilient future.
            </p>

            <div className="mt-9">
              <Link
                href="/connect"
                className="inline-flex items-center gap-3 rounded-full bg-gold px-7 py-4 font-semibold text-maroon transition hover:bg-white"
              >
                Connect with Subang
                <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
