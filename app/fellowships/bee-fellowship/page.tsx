import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Flower2,
  ShieldCheck,
  BookOpen,
  Users,
  CalendarDays,
  MapPin,
  Target,
  Mail,
  Phone,
} from "lucide-react";
import { Header, Footer } from "../../components";
import BeeFellowshipCountdown from "./Countdown";

export const metadata: Metadata = {
  title: "Bee Fellowship Program | Subang Philippines",
  description:
    "A Subang Philippines flagship youth fellowship for stingless bee conservation, biodiversity education, responsible meliponiculture, and habitat stewardship.",
};

// Replace this temporary URL with the actual Google Forms responder link.
const applicationUrl = "https://forms.gle/cdS3qNWEXQaWqMrL8";

const imagePath = "/assets/fellowships/bee-fellowship/team";

const sessions = [
  {
    date: "January 9, 2027",
    phase: "01 · DISCOVER",
    title: "BEEyond the Ordinary",
    description:
      "Discover the world of stingless bees, their diversity, ecological importance, and role in Philippine ecosystems.",
    output: "Individual Bee Discovery Journal entry and initial ecological commitment",
  },
  {
    date: "January 23, 2027",
    phase: "02 · UNDERSTAND",
    title: "Inside the Colony",
    description:
      "Explore bee biology, colony organization, nest structures, and the dynamics that allow a colony to function.",
    output: "Colony Observation Journal with sketches and descriptions",
  },
  {
    date: "February 13, 2027",
    phase: "03 · CONNECT",
    title: "The Pollination Connection",
    description:
      "Understand the relationship between pollinators, biodiversity, agriculture, food systems, and community well-being.",
    output: "Local Pollinator Resource Map",
  },
  {
    date: "February 27, 2027",
    phase: "04 · PRACTICE",
    title: "The Art of Meliponiculture",
    description:
      "Learn the principles of responsible stingless beekeeping, colony stewardship, and practical care under technical supervision.",
    output: "Basic Colony Care and Stewardship Plan",
  },
  {
    date: "March 13, 2027",
    phase: "05 · APPLY",
    title: "From Colonies to Communities",
    description:
      "Translate learning into community-based conservation, environmental education, and practical habitat improvement.",
    output:
      "Group Community Pollinator Action Proposal and preliminary habitat improvement plan",
  },
  {
    date: "March 27, 2027",
    phase: "06 · LEAD",
    title: "BEEyond the Fellowship",
    description:
      "Reflect on the fellowship experience, present community action proposals, and make a continuing commitment to ecological stewardship.",
    output:
      "Final group proposal, individual reflection, and signed Bee Stewardship Commitment",
  },
];

const safeguards = [
  "Colony welfare and natural behavior must always come first.",
  "No unnecessary colony disturbance or unauthorized manipulation.",
  "No burning of vegetation near colonies and pollinator habitats.",
  "No colony opening, transfer, splitting, or harvesting without technical authorization.",
  "Colony placement must be guided by technical assessment and habitat suitability.",
  "Colony concentration must not exceed what the available forage and environment can responsibly support.",
  "Locally appropriate and diverse flowering vegetation must be encouraged.",
  "Responsible pesticide practices must be promoted to reduce harmful exposure.",
  "Wild pollinator populations and their natural habitats must be respected.",
  "Colonies entrusted to fellows must remain subject to technical supervision and monitoring.",
];

const leadership = [
  {
    name: "Peter John C. Enorio",
    role: "Supervising Fellow",
    image: "peter-enorio.jpg",
    description:
      "Provides overall supervision, strategic direction, and program oversight. Ensures that the fellowship remains aligned with Subang Philippines' mission, values, and community-based approach to sustainability.",
    email: "peterenorio@subangphilippines.org",
    phone: "09205487676",
  },
  {
    name: "Josh Hinojales",
    role: "Program Manager and Lead Instructor",
    image: "josh-hinojales.jpg",
    description:
      "Leads program implementation, learning delivery, and technical instruction. He also oversees the care of Subang's stingless bee colonies in Siquijor and provides technical guidance for practical learning activities.",
    email: "josh.hinojales@gmail.com",
    phone: "09617597851",
  },
];

const team = [
  {
    name: "Shem Israel Losdoc",
    role: "Assistant Program Manager",
    image: "shem-losdoc.jpg",
    description:
      "Supports program coordination, implementation, and the day-to-day operations of the fellowship.",
    email: "shemlosdoc23@gmail.com",
    phone: "09615264194",
  },
  {
    name: "Venice Dawn D. Girasol",
    role: "Secretariat",
    image: "venice-girasol.jpg",
    description:
      "Supports administrative coordination, documentation, records management, and communication with fellows.",
    email: "girasolvenice041810@gmail.com",
    phone: "09708218045",
  },
  {
    name: "Jellian Macadildig",
    role: "Communications Officer",
    image: "jellian-macadildig.jpg",
    description:
      "Supports the fellowship's information dissemination, communications, and documentation of program activities.",
    email: "lianajell7@gmail.com",
    phone: "09327425393",
  },
  {
    name: "Dennis B. Bendulo",
    role: "Child Safeguarding Officer",
    image: "dennis-bendulo.jpg",
    description:
      "Supports the implementation of child safeguarding measures and helps promote a safe, respectful, and inclusive learning environment for all participants.",
    email: "subangph.humanresource@gmail.com",
    phone: "09926287748",
  },
  {
    name: "Yogi Christ P. Agan",
    role: "Logistics Officer",
    image: "yogi-agan.jpg",
    description:
      "Supports logistical preparation, materials coordination, and operational requirements for fellowship activities.",
    email: null,
    phone: null,
  },
  {
    name: "Roel L. Dagohoy",
    role: "Logistics Officer",
    image: "roel-dagohoy.jpeg",
    description:
      "Supports logistical preparation, materials coordination, and operational requirements for fellowship activities.",
    email: "ahbita288@gmail.com",
    phone: "09692822304",
  },
];

function ContactLinks({
  email,
  phone,
}: {
  email: string | null;
  phone: string | null;
}) {
  if (!email && !phone) {
    return (
      <p className="mt-5 text-sm text-ink/50">
        Contact details will be provided soon.
      </p>
    );
  }

  return (
    <div className="mt-5 space-y-3 border-t border-ink/10 pt-5">
      {email && (
        <a
          href={`mailto:${email}`}
          className="flex items-start gap-3 break-all text-sm text-ink/70 transition hover:text-green"
        >
          <Mail size={17} className="mt-0.5 shrink-0 text-green" />
          <span>{email}</span>
        </a>
      )}

      {phone && (
        <a
          href={`tel:${phone}`}
          className="flex items-center gap-3 text-sm text-ink/70 transition hover:text-green"
        >
          <Phone size={17} className="shrink-0 text-green" />
          <span>{phone}</span>
        </a>
      )}
    </div>
  );
}

export default function BeeFellowshipPage() {
  return (
    <>
      <Header />

      <main className="bg-cream text-ink">
        {/* Application section */}
        <section
          id="application"
          className="scroll-mt-24 bg-gold text-maroon"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-14 md:grid-cols-2 md:px-10 md:py-20">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em]">
                Pioneer Batch 2027
              </p>

              <h2 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">
                Ready to become a Bee Fellow?
              </h2>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-maroon/80">
                Take part in a learning experience dedicated to stingless bee
                conservation, biodiversity, and community-based environmental
                stewardship. Join a generation working toward healthier
                habitats and resilient communities.
              </p>

              <div className="mt-8 flex flex-wrap gap-4">
                <a
                  href={applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-full bg-maroon px-7 py-4 font-semibold text-cream transition hover:bg-green"
                >
                  Apply Through Google Forms
                  <ArrowRight size={18} />
                </a>

                <Link
                  href="#pioneer-batch"
                  className="inline-flex items-center gap-3 rounded-full border border-maroon/30 px-7 py-4 font-semibold text-maroon transition hover:bg-white/50"
                >
                  Program details
                </Link>
              </div>

              <p className="mt-5 text-sm text-maroon/70">
                You may scan the QR code or use the application button to
                access the form.
              </p>
            </div>

            <div className="flex justify-center">
              <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
                <p className="mb-5 text-lg font-bold text-maroon">
                  Scan to Apply
                </p>

                <Image
                  src="/assets/fellowships/bee-fellowship/application-qr.jpg"
                  alt="QR code for the Bee Fellowship Program Pioneer Batch 2027 application form"
                  width={500}
                  height={500}
                  className="mx-auto h-auto w-full max-w-[280px] object-contain"
                  priority
                />

                <p className="mt-5 text-sm font-semibold text-maroon">
                  Bee Fellowship Program
                </p>

                <p className="mt-1 text-sm text-ink/60">
                  Pioneer Batch 2027
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Hero */}
        <section className="relative overflow-hidden bg-maroon text-cream">
          <div className="mx-auto grid max-w-7xl gap-14 px-6 py-24 md:grid-cols-2 md:items-center md:px-10 md:py-32">
            <div>
              <p className="mb-5 text-sm font-bold uppercase tracking-[0.25em] text-gold">
                A Subang Philippines Flagship Youth Fellowship
              </p>

              <h1 className="text-5xl font-bold leading-[1.05] md:text-7xl">
                Bee Fellowship Program
              </h1>

              <p className="mt-7 text-xl leading-relaxed text-cream/80">
                A youth fellowship for stingless bee conservation.
              </p>

              <p className="mt-5 max-w-xl leading-relaxed text-cream/70">
                An experiential learning initiative that empowers young people
                to understand native pollinators, appreciate their ecological
                importance, and take responsibility for creating environments
                where bees and communities can thrive.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <Link
                  href="#application"
                  className="inline-flex items-center gap-3 rounded-full bg-gold px-7 py-4 font-semibold text-maroon transition hover:bg-white"
                >
                  Apply Now
                  <ArrowRight size={18} />
                </Link>

                <Link
                  href="#pioneer-batch"
                  className="inline-flex items-center gap-3 rounded-full border border-white/30 px-7 py-4 font-semibold text-white transition hover:bg-white hover:text-maroon"
                >
                  Explore the program
                </Link>
              </div>
            </div>

            <div className="flex justify-center">
              <div className="relative flex aspect-square w-full max-w-md items-center justify-center rounded-full border border-gold/30 bg-green/20">
                <div className="absolute inset-7 rounded-full border border-gold/20" />
                <div className="absolute inset-14 rounded-full border border-gold/20" />

                <div className="text-center">
                  <div className="text-8xl md:text-9xl">🐝</div>
                  <p className="mt-7 text-sm font-bold uppercase tracking-[0.25em] text-gold">
                    A NEW BEEginning
                  </p>
                  <p className="mt-3 text-2xl font-bold">
                    Conservation through stewardship.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* First session countdown */}
        <BeeFellowshipCountdown />

        {/* Program overview */}
        <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
          <div className="grid gap-12 md:grid-cols-2 md:items-start">
            <div>
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
                About the fellowship
              </p>

              <h2 className="text-3xl font-bold leading-tight text-maroon md:text-5xl">
                More than keeping bees. Building an environment where they can
                thrive.
              </h2>
            </div>

            <div className="space-y-5 text-base leading-relaxed text-ink/75 md:text-lg">
              <p>
                Stingless bees are important native pollinators that contribute
                to biodiversity, ecological balance, and agricultural
                productivity. Yet their survival depends on more than the
                presence of colonies. They need suitable habitats, adequate
                forage, responsible care, and environments that allow them to
                fulfill their ecological role.
              </p>

              <p>
                The Bee Fellowship Program responds to this need by providing
                young people with opportunities to discover, understand, and
                participate in stingless bee conservation. Through guided
                learning and practical engagement, fellows develop the
                knowledge and responsibility needed to support pollinators and
                their habitats.
              </p>

              <p>
                The program places conservation and colony welfare at the
                center of its approach. It does not treat colonies as
                distributions or targets, but as living parts of ecosystems
                that require informed, careful, and sustained stewardship.
              </p>
            </div>
          </div>
        </section>

        {/* Philosophy */}
        <section className="bg-green py-20 text-white md:py-28">
          <div className="mx-auto max-w-5xl px-6 text-center md:px-10">
            <Flower2 className="mx-auto mb-7 text-gold" size={42} />

            <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-gold">
              Our guiding philosophy
            </p>

            <h2 className="text-3xl font-bold leading-tight md:text-5xl">
              We cannot expect bees to thrive in places where we have made it
              difficult for them to survive.
            </h2>

            <p className="mx-auto mt-8 max-w-3xl text-lg leading-relaxed text-white/80">
              A colony cannot thrive merely because someone provides a hive. It
              needs suitable surroundings, adequate resources, responsible
              care, and an environment where it can fulfill its ecological
              role.
            </p>

            <p className="mt-10 text-xl font-bold text-gold md:text-2xl">
              Don't just keep bees. Let's build an environment where bees can
              thrive.
            </p>
          </div>
        </section>

        {/* Program framework */}
        <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
              Learning framework
            </p>

            <h2 className="text-3xl font-bold text-maroon md:text-5xl">
              Six stages of learning and stewardship.
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-ink/70">
              The fellowship follows a progressive learning journey, moving
              from foundational knowledge to practical application and
              ecological leadership.
            </p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ["01", "DISCOVER", "Recognize the world of stingless bees."],
              ["02", "UNDERSTAND", "Explore colony biology and behavior."],
              ["03", "CONNECT", "Relate pollinators to ecosystems and food."],
              ["04", "PRACTICE", "Develop responsible stewardship skills."],
              ["05", "APPLY", "Create community-based conservation actions."],
              ["06", "LEAD", "Continue learning through ecological leadership."],
            ].map(([number, title, description]) => (
              <div
                key={number}
                className="rounded-2xl border border-ink/10 bg-white p-7"
              >
                <p className="text-sm font-bold text-green">{number}</p>
                <h3 className="mt-4 text-2xl font-bold text-maroon">
                  {title}
                </h3>
                <p className="mt-3 leading-relaxed text-ink/70">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Pioneer batch */}
        <section id="pioneer-batch" className="bg-white py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
                The inaugural implementation
              </p>

              <h2 className="text-3xl font-bold text-maroon md:text-5xl">
                Pioneer Batch 2027
              </h2>

              <p className="mt-6 text-lg leading-relaxed text-ink/70">
                The first implementation of the Bee Fellowship Program brings
                together young people from across Siquijor for a three-month
                learning journey centered on stingless bee conservation and
                habitat stewardship.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: CalendarDays,
                  label: "Program period",
                  value: "January–March 2027",
                },
                {
                  icon: BookOpen,
                  label: "Duration",
                  value: "3 months · 6 sessions",
                },
                {
                  icon: Users,
                  label: "Target participants",
                  value: "30 young people",
                },
                {
                  icon: MapPin,
                  label: "Geographic coverage",
                  value: "Province of Siquijor",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div key={item.label} className="rounded-2xl bg-cream p-6">
                    <Icon className="mb-5 text-green" size={27} />
                    <p className="text-sm text-ink/60">{item.label}</p>
                    <p className="mt-2 text-xl font-bold text-maroon">
                      {item.value}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-12 grid gap-10 md:grid-cols-2">
              <div>
                <h3 className="text-2xl font-bold text-maroon">
                  Who the fellowship is for
                </h3>

                <p className="mt-4 leading-relaxed text-ink/70">
                  The Pioneer Batch is designed for young people aged 15–20
                  who are interested in biodiversity, environmental
                  conservation, agriculture, and community development.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-maroon">
                  What fellows will experience
                </h3>

                <p className="mt-4 leading-relaxed text-ink/70">
                  Fellows will participate in interactive discussions,
                  demonstrations, guided field observations, collaborative
                  learning, practical exercises, reflection, and
                  project-based activities.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Curriculum */}
        <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
              Six-session learning journey
            </p>

            <h2 className="text-3xl font-bold text-maroon md:text-5xl">
              From discovery to ecological leadership.
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-ink/70">
              Each session builds on the previous one, helping fellows connect
              scientific understanding with practical conservation and
              community action.
            </p>
          </div>

          <div className="mt-14 space-y-5">
            {sessions.map((session) => (
              <article
                key={session.phase}
                className="grid gap-6 rounded-2xl border border-ink/10 bg-white p-7 md:grid-cols-[180px_1fr] md:p-9"
              >
                <div>
                  <p className="text-sm font-bold text-green">
                    {session.phase}
                  </p>
                  <p className="mt-3 font-semibold text-maroon">
                    {session.date}
                  </p>
                </div>

                <div>
                  <h3 className="text-2xl font-bold text-maroon">
                    {session.title}
                  </h3>

                  <p className="mt-4 leading-relaxed text-ink/70">
                    {session.description}
                  </p>

                  <div className="mt-6 rounded-xl bg-cream p-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-green">
                      Expected learning output
                    </p>
                    <p className="mt-2 font-medium leading-relaxed text-ink">
                      {session.output}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Learning portfolio */}
        <section className="bg-maroon py-20 text-cream md:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-2 md:items-center md:px-10">
            <div>
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-gold">
                Learning beyond the sessions
              </p>

              <h2 className="text-3xl font-bold md:text-5xl">
                The Bee Discovery Journal
              </h2>

              <p className="mt-6 text-lg leading-relaxed text-cream/75">
                Every fellow will maintain an individual Bee Discovery Journal
                throughout the program. It will serve as a learning portfolio
                where observations, reflections, sketches, discoveries, and
                personal commitments are documented.
              </p>

              <p className="mt-5 leading-relaxed text-cream/70">
                The journal encourages fellows to look closely, ask questions,
                connect ideas, and reflect on how their understanding of
                pollinators and conservation develops over time.
              </p>
            </div>

            <div className="rounded-3xl border border-gold/30 bg-white/5 p-9">
              <BookOpen className="mb-7 text-gold" size={42} />

              <h3 className="text-2xl font-bold">BEE Stewardship Challenge</h3>

              <p className="mt-5 leading-relaxed text-cream/75">
                Learning must lead to action. Through practical challenges,
                fellows will be encouraged to identify ways to improve
                pollinator habitats, promote environmental awareness, and
                contribute to local conservation efforts.
              </p>

              <div className="mt-8 border-t border-white/15 pt-7">
                <p className="text-sm font-bold uppercase tracking-wider text-gold">
                  Continuing initiative
                </p>
                <p className="mt-3 text-xl font-bold">
                  BEE Habitat Stewardship Initiative
                </p>
                <p className="mt-3 leading-relaxed text-cream/70">
                  A continuing commitment to improving and maintaining
                  environments that support stingless bees and other
                  pollinators.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Safeguards */}
        <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
          <div className="grid gap-12 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <ShieldCheck className="mb-7 text-green" size={42} />

              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
                Conservation and welfare
              </p>

              <h2 className="text-3xl font-bold leading-tight text-maroon md:text-5xl">
                Responsible stewardship is non-negotiable.
              </h2>

              <p className="mt-6 leading-relaxed text-ink/70">
                The fellowship prioritizes the welfare of colonies, the
                protection of natural habitats, and the responsible practice of
                meliponiculture. Practical learning must never come at the
                expense of the organisms and ecosystems it seeks to protect.
              </p>
            </div>

            <div className="rounded-3xl bg-white p-7 md:p-10">
              <h3 className="mb-7 text-2xl font-bold text-maroon">
                Our stewardship safeguards
              </h3>

              <ul className="space-y-5">
                {safeguards.map((item) => (
                  <li key={item} className="flex gap-4">
                    <ShieldCheck
                      className="mt-0.5 shrink-0 text-green"
                      size={20}
                    />
                    <span className="leading-relaxed text-ink/75">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-9 rounded-xl bg-cream p-5">
                <p className="font-bold text-maroon">
                  Technical authority and supervision
                </p>

                <p className="mt-3 text-sm leading-relaxed text-ink/70">
                  The Program Manager and Lead Instructor oversees technical
                  learning and demonstrations. Fellows are not authorized to
                  independently open, manipulate, transfer, split, or harvest
                  from colonies. Technical decisions remain under the
                  designated technical authority and must follow colony
                  welfare, conservation, and safety protocols.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Fellowship leadership */}
        <section className="bg-white py-20 md:py-28">
          <div className="mx-auto max-w-7xl px-6 md:px-10">
            <div className="max-w-3xl">
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
                Fellowship leadership
              </p>

              <h2 className="text-3xl font-bold text-maroon md:text-5xl">
                The people guiding the fellowship.
              </h2>

              <p className="mt-6 text-lg leading-relaxed text-ink/70">
                The fellowship is guided by a leadership team responsible for
                its overall direction, program implementation, and technical
                integrity.
              </p>
            </div>

            <div className="mt-14 grid gap-8 md:grid-cols-2">
              {leadership.map((person) => (
                <article
                  key={person.name}
                  className="overflow-hidden rounded-3xl border border-ink/10 bg-cream"
                >
                  <div className="relative aspect-square overflow-hidden bg-green/10">
                    <Image
                      src={`${imagePath}/${person.image}`}
                      alt={`Portrait of ${person.name}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-center"
                    />
                  </div>

                  <div className="p-7 md:p-9">
                    <p className="text-sm font-bold uppercase tracking-wider text-green">
                      {person.role}
                    </p>

                    <h3 className="mt-3 text-2xl font-bold text-maroon md:text-3xl">
                      {person.name}
                    </h3>

                    <p className="mt-4 leading-relaxed text-ink/70">
                      {person.description}
                    </p>

                    <ContactLinks
                      email={person.email}
                      phone={person.phone}
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Program team */}
        <section className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-28">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-green">
              Program team
            </p>

            <h2 className="text-3xl font-bold text-maroon md:text-5xl">
              The team behind the fellowship.
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-ink/70">
              A dedicated team supports the coordination, administration,
              communications, safeguarding, and logistics of the Pioneer Batch
              2027.
            </p>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {team.map((person) => (
              <article
                key={person.name}
                className="overflow-hidden rounded-2xl border border-ink/10 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative aspect-square overflow-hidden bg-green/10">
                  <Image
                    src={`${imagePath}/${person.image}`}
                    alt={`Portrait of ${person.name}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-contain object-center"
                  />
                </div>

                <div className="p-6">
                  <p className="text-xs font-bold uppercase tracking-wider text-green">
                    {person.role}
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-maroon">
                    {person.name}
                  </h3>

                  <p className="mt-4 text-sm leading-relaxed text-ink/70">
                    {person.description}
                  </p>

                  <ContactLinks
                    email={person.email}
                    phone={person.phone}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Contact and inquiries */}
        <section id="contact" className="bg-maroon py-20 text-cream md:py-28">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-2 md:items-center md:px-10">
            <div>
              <p className="mb-4 text-sm font-bold uppercase tracking-[0.2em] text-gold">
                Get in touch
              </p>

              <h2 className="text-3xl font-bold leading-tight md:text-5xl">
                Interested in becoming a BEE Fellow?
              </h2>

              <p className="mt-6 text-lg leading-relaxed text-cream/75">
                For inquiries about the Pioneer Batch 2027, application
                requirements, program activities, and other fellowship
                concerns, you may reach the team through the contact details
                provided on this page.
              </p>

              <p className="mt-6 leading-relaxed text-cream/70">
                Applications open on December 6, 2026. Follow Subang
                Philippines' official communication channels for the
                application announcement and instructions.
              </p>
            </div>

            <div className="rounded-3xl border border-gold/30 bg-white/5 p-8 md:p-10">
              <p className="text-sm font-bold uppercase tracking-wider text-gold">
                Fellowship inquiries
              </p>

              <h3 className="mt-3 text-2xl font-bold">
                Bee Fellowship Program
              </h3>

              <p className="mt-4 leading-relaxed text-cream/70">
                You may contact the program leadership or secretariat for
                questions and clarifications.
              </p>

              <div className="mt-8 space-y-5">
                <div>
                  <p className="font-bold text-gold">
                    Peter John C. Enorio
                  </p>
                  <p className="text-sm text-cream/70">
                    Supervising Fellow
                  </p>
                  <a
                    href="mailto:peterenorio@subangphilippines.org"
                    className="mt-2 flex items-center gap-3 text-sm text-cream/80 transition hover:text-gold"
                  >
                    <Mail size={17} />
                    peterenorio@subangphilippines.org
                  </a>
                  <a
                    href="tel:09205487676"
                    className="mt-2 flex items-center gap-3 text-sm text-cream/80 transition hover:text-gold"
                  >
                    <Phone size={17} />
                    09205487676
                  </a>
                </div>

                <div className="border-t border-white/15 pt-5">
                  <p className="font-bold text-gold">
                    Venice Dawn D. Girasol
                  </p>
                  <p className="text-sm text-cream/70">Secretariat</p>
                  <a
                    href="mailto:girasolvenice041810@gmail.com"
                    className="mt-2 flex items-center gap-3 text-sm text-cream/80 transition hover:text-gold"
                  >
                    <Mail size={17} />
                    girasolvenice041810@gmail.com
                  </a>
                  <a
                    href="tel:09708218045"
                    className="mt-2 flex items-center gap-3 text-sm text-cream/80 transition hover:text-gold"
                  >
                    <Phone size={17} />
                    09708218045
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing */}
        <section className="bg-green py-20 text-white md:py-28">
          <div className="mx-auto max-w-5xl px-6 text-center md:px-10">
            <Target className="mx-auto mb-7 text-gold" size={42} />

            <p className="mb-5 text-sm font-bold uppercase tracking-[0.2em] text-gold">
              The journey continues
            </p>

            <h2 className="text-3xl font-bold leading-tight md:text-5xl">
              Healthy Habitats. Thriving Bees. Resilient Communities.
            </h2>

            <p className="mx-auto mt-7 max-w-3xl text-lg leading-relaxed text-white/80">
              The future of pollinators depends on our collective responsibility
              to protect biodiversity, restore habitats, and create
              environments where both nature and communities can thrive.
              Through the Bee Fellowship Program, we hope to nurture a
              generation that understands this responsibility and turns
              knowledge into meaningful action.
            </p>

            <p className="mt-9 text-xl font-bold text-gold">
              Don't just keep bees. Let’s build an environment where bees can
              thrive.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link
                href="#application"
                className="inline-flex items-center gap-3 rounded-full bg-gold px-7 py-4 font-semibold text-maroon transition hover:bg-white"
              >
                Apply Now
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/fellowships"
                className="inline-flex items-center gap-3 rounded-full border border-white/40 px-7 py-4 font-semibold text-white transition hover:bg-white hover:text-green"
              >
                Explore all fellowships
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
