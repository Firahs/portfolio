export interface Activity {
  id: string;
  title: string;
  organization: string;
  role: string;
  duration: string;
  description: string;
  org_logo?: string | null;
  image_url?: string | null;
  website_url?: string | null;
  badge?: string | null;
  order_index?: number;
  is_visible?: number;
}

export const activities: Activity[] = [
  {
    id: "iucsc-press-secretary",
    title: "Club Media Leadership & Hands-on CTF Workshop Instruction",
    organization: "Islamic University Cybersecurity Club (IUCSC)",
    role: "Press Secretary & Technical Instructor",
    duration: "2023 — Present",
    badge: "Executive Board",
    description:
      "Directing club communications and official public outreach. Designed hands-on Cryptography and Steganography CTF challenges, while conducting guided defensive and offensive security training sessions for 30+ collegiate members.",
    org_logo: "/images/varsity_logo.png",
    image_url: null,
    website_url: "https://facebook.com/iucsc.official",
    order_index: 0,
    is_visible: 1,
  },
  {
    id: "hacktolive-ambassador",
    title: "University Campus Ambassador & Student Cohort Mentorship",
    organization: "HackToLive Academy",
    role: "Campus Ambassador & Batch Coordinator",
    duration: "2023 — 2024",
    badge: "Campus Ambassador",
    description:
      "Served as official academic liaison representing HackToLive Academy across Islamic University. Coordinated learning cohorts, organized campus cybersecurity awareness drives, and mentored peers through foundational security curricula.",
    org_logo: null,
    image_url: null,
    website_url: "https://hacktolive.org",
    order_index: 1,
    is_visible: 1,
  },
  {
    id: "hi-cyber-con-organizer",
    title: "Beginner CTF Track Organizer & Live Workshop Facilitator",
    organization: "HI Cyber Con 2026",
    role: "Workshop Co-Organizer & Challenge Author",
    duration: "2026",
    badge: "Core Organizer",
    description:
      "Co-organized the beginner CTF training track at HI Cyber Con. Authored beginner-friendly Web Exploitation and OSINT challenge sets, providing interactive debugging and walkthrough sessions for participants.",
    org_logo: null,
    image_url: null,
    website_url: "",
    order_index: 2,
    is_visible: 1,
  },
  {
    id: "collegiate-stem-volunteer",
    title: "Engineering & Tech Fest Infrastructure Volunteer",
    organization: "Islamic University Annual Science & Tech Carnival",
    role: "Volunteer Coordinator",
    duration: "2023 — 2024",
    badge: "Volunteer Lead",
    description:
      "Managed venue network infrastructure, event tech operations, and cross-team coordination for over 200 visiting collegiate students during competitive programming and robotics segments.",
    org_logo: "/images/varsity_logo.png",
    image_url: null,
    website_url: "",
    order_index: 3,
    is_visible: 1,
  },
];
