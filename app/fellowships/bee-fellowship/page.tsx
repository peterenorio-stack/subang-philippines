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
