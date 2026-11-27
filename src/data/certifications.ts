export interface Certification {
  id: string;
  name: string;
  organization: string;
  issueDate: string;
  credentialId?: string;
  credentialUrl?: string;
  category: "Offensive Security" | "Foundations" | "Analysis" | "Labs" | string;
  description: string;
  imageUrl?: string;
  orgLogo?: string;
  featured?: boolean;
}

export const certifications: Certification[] = [
  {
    id: "cyberbangla-vapt",
    name: "Web Penetration Testing & Bug Hunting",
    organization: "CyberBangla",
    issueDate: "2024",
    category: "Offensive Security",
    description:
      "Intensive practical training covering OWASP Top 10 vulnerabilities, API reconnaissance, automated scanning with Nuclei/Nessus/OpenVAS, and practical penetration testing methodologies. Ranked as top performer in Batch 11.",
    orgLogo: "/images/cyberbangla_logo.png",
    imageUrl: "/uploads/ce9f8fc1-4afd-4700-910f-948432471aa8.jpeg",
    featured: true,
  },
  {
    id: "hackviser-core",
    name: "Certified Cybersecurity Foundations (CORE)",
    organization: "Hackviser",
    issueDate: "2024",
    category: "Foundations",
    description:
      "Validation of foundational cybersecurity concepts, threat landscapes, defense-in-depth principles, practical networking, and operating system hardening.",
    orgLogo: "/images/hackviser_logo.svg",
    featured: true,
  },
  {
    id: "cyberwarfare-c3sa",
    name: "Certified Cyber Security Analyst (C3SA)",
    organization: "CyberWarFare Labs",
    issueDate: "2024",
    credentialId: "CWL-C3SA",
    category: "Analysis",
    description:
      "Hands-on tactical security analysis, threat hunting, incident investigation, log correlation, and offensive tactics emulation in realistic enterprise environments.",
    orgLogo: "/images/cyberwarfare_logo.webp",
    featured: true,
  },
  {
    id: "tryhackme-sec101",
    name: "Cybersecurity 101 & Offensive Pathways",
    organization: "TryHackMe",
    issueDate: "Ongoing / Verified",
    credentialUrl: "https://tryhackme.com/p/Mr.M33k",
    category: "Labs",
    description:
      "150+ completed rooms across offensive and defensive pathways; maintained Top 3% global rank. Comprehensive hands-on labs in Linux privilege escalation, web exploitation, network enumeration, and forensics.",
    orgLogo: "/images/tryhackme_icon.png",
    featured: true,
  },
];
