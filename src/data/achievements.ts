export interface Achievement {
  id: string;
  title: string;
  organization: string;
  role?: string;
  date: string;
  description: string;
  category?: string;
  badge?: string;
  org_logo?: string | null;
  image_url?: string | null;
  certificate_url?: string | null;
  order_index?: number;
  is_visible?: number;
}

export const achievements: Achievement[] = [
  {
    id: "ewu-robofest-2026",
    title: "11th Place — Onsite CTF Competition",
    organization: "EWU National RoboFest 2026",
    role: "Team Competitor (IUCSC Team)",
    date: "2026",
    category: "CTF Competition",
    badge: "11th Place",
    description:
      "Competed against top university cybersecurity teams nationwide in a rigorous physical onsite CTF, solving challenging web exploitation, reverse engineering, and forensic problems.",
    org_logo: null,
    image_url: null,
    certificate_url: "",
    order_index: 0,
    is_visible: 1,
  },
  {
    id: "nsucec-cybernauts-2026",
    title: "31st Place — Cybernauts 2026 CTF",
    organization: "NSUCEC Cybernauts 2026",
    role: "Team Competitor",
    date: "2026",
    category: "CTF Competition",
    badge: "31st Place",
    description:
      "Solved multi-stage challenges encompassing cryptographic cipher decryptions, vulnerability chaining, and binary exploitation in a competitive national field.",
    org_logo: null,
    image_url: null,
    certificate_url: "",
    order_index: 1,
    is_visible: 1,
  },
  {
    id: "tryhackme-top3",
    title: "Top 3% Global Ranking",
    organization: "TryHackMe Platform",
    role: "Mr.M33k Profile",
    date: "Continuous / Verified",
    category: "Platform Ranking",
    badge: "Top 3% Worldwide",
    description:
      "Successfully completed over 150 offensive and defensive security rooms, mastering privilege escalation, Active Directory attack mechanics, network pivoting, and forensic artifact analysis.",
    org_logo: "/images/tryhackme_icon.png",
    image_url: "/certificates/certificate_tryhackme.png",
    certificate_url: "https://tryhackme.com/p/Mr.M33k",
    order_index: 2,
    is_visible: 1,
  },
  {
    id: "cyberbangla-vapt-top",
    title: "Top Performer & VAPT Project Contributor",
    organization: "CyberBangla VAPT Team",
    role: "VAPT Contributor (Batch 11 Top Rank)",
    date: "May 2024",
    category: "Academic & Professional",
    badge: "Batch Top Performer",
    description:
      "Selected as top performer in the Web Penetration Testing course (Batch 11). Contributed to a 10-day client website security assessment uncovering IDOR and Information Disclosure vulnerabilities.",
    org_logo: "/images/cyberbangla_icon.png",
    image_url: "/certificates/certificate_cyberwarfare.png",
    certificate_url: "/certificates/certificate_cyberwarfare.png",
    order_index: 3,
    is_visible: 1,
  },
];
