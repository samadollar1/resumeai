export interface ResumeData {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website?: string;
  linkedin?: string;
  summary: string;
  experience: Array<{
    role: string;
    company: string;
    location?: string;
    start: string;
    end: string;
    bullets: string[];
  }>;
  education: Array<{
    school: string;
    degree: string;
    location?: string;
    start: string;
    end: string;
    detail?: string;
  }>;
  skills: string[];
  projects?: Array<{ name: string; description: string; tech?: string }>;
  certifications?: string[];
}

export const defaultResume: ResumeData = {
  fullName: "Alex Morgan",
  title: "Senior Product Designer",
  email: "alex.morgan@example.com",
  phone: "+1 (555) 123-4567",
  location: "San Francisco, CA",
  linkedin: "linkedin.com/in/alexmorgan",
  website: "alexmorgan.design",
  summary:
    "Product designer with 7+ years shipping high-impact consumer and B2B experiences. Led cross-functional design at two YC-backed startups, scaling design systems from zero to multi-product. Passionate about turning complex workflows into elegant, accessible interfaces.",
  experience: [
    {
      role: "Senior Product Designer",
      company: "Northwind Labs",
      location: "Remote",
      start: "2022",
      end: "Present",
      bullets: [
        "Led end-to-end redesign of core dashboard, lifting weekly active users by 38% and reducing time-to-insight by 52%.",
        "Built and shipped a 240-component design system adopted across 6 product teams, cutting handoff cycles by 40%.",
        "Partnered with engineering on accessibility audit, raising WCAG AA conformance from 64% to 98%.",
      ],
    },
    {
      role: "Product Designer",
      company: "Helio",
      location: "San Francisco, CA",
      start: "2019",
      end: "2022",
      bullets: [
        "Designed onboarding flow that increased activation conversion by 27% in first quarter post-launch.",
        "Owned mobile app from concept to App Store launch (4.8★, 12k+ reviews).",
      ],
    },
  ],
  education: [
    {
      school: "Rhode Island School of Design",
      degree: "BFA, Graphic Design",
      location: "Providence, RI",
      start: "2014",
      end: "2018",
    },
  ],
  skills: [
    "Figma", "Design Systems", "User Research", "Prototyping",
    "HTML/CSS", "Accessibility (WCAG)", "Motion Design", "Workshop Facilitation",
  ],
  projects: [
    { name: "OpenKit", description: "Open-source accessibility toolkit used by 3k+ designers.", tech: "React, TS" },
  ],
  certifications: ["Nielsen Norman UX Certification (2021)"],
};
