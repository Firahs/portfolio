export interface Project {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  longDescription?: string;
  techStack: string[];
  category: "Web Security" | "Security Automation" | "Digital Forensics" | "AI Security" | "Open Source";
  github?: string;
  liveDemo?: string;
  featured: boolean;
  highlights: string[];
  imageUrl?: string;
}

export const projects: Project[] = [
  {
    id: "sentinel-ids",
    title: "Sentinel: Automated IDS/IPS System",
    subtitle: "Real-time threat detection and automated defense",
    description:
      "Integrated Suricata-based threat detection with automated IP blocking via fail2ban and iptables. Features Telegram-based real-time security alerts, system monitoring, and remote rule management.",
    longDescription:
      "A proactive intrusion detection and prevention system designed for Linux servers. Detects suspicious patterns, port scans, and brute-force attempts in real time, executing automated blocking rules while dispatching instant notification digests through a Telegram bot interface.",
    techStack: ["Suricata", "Python", "fail2ban", "iptables", "Telegram Bot API", "Linux"],
    category: "Security Automation",
    github: "https://github.com/Firahs",
    featured: true,
    highlights: [
      "Real-time packet inspection with Suricata IDS engine",
      "Dynamic firewall rule orchestration via iptables & fail2ban",
      "Interactive Telegram bot command pipeline for sysadmins",
      "Sub-second alert notification latency",
    ],
  },
  {
    id: "iucsc-portal",
    title: "IU Cybersecurity Club Platform",
    subtitle: "Community hub, challenge tracking & resource portal",
    description:
      "Developed a dedicated club web platform featuring CTF challenge tracking, scoreboard updates, event management, and a curated cybersecurity resource library for 30+ club members.",
    longDescription:
      "Built for the Islamic University Cybersecurity Club to streamline member onboarding, host internal training challenges, catalog writeups, and publish announcements for upcoming CTF tournaments.",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Node.js", "PostgreSQL"],
    category: "Open Source",
    github: "https://github.com/Firahs",
    liveDemo: "https://iucsc.org/",
    featured: true,
    highlights: [
      "Custom CTF challenge submission and flag verification engine",
      "Member progress dashboard and category-wise skill analytics",
      "Event scheduling with calendar integration",
    ],
  },
  {
    id: "dfir-investigation",
    title: "DFIR Investigation & Evidence Pipeline",
    subtitle: "Memory & raw image forensic analysis framework",
    description:
      "Conducted detailed forensics on raw .dd images using EXIF/GPS metadata extraction, steganographic detection, and hash integrity verification (MD5/SHA-1) to generate court-ready forensic reports.",
    longDescription:
      "An end-to-end digital forensics workflow analyzing unallocated clusters, file carving hidden payloads, recovering deleted artifacts, and validating evidence chain-of-custody.",
    techStack: ["Kali Linux", "Autopsy", "FTK Imager", "Volatility", "Scapy", "Foremost"],
    category: "Digital Forensics",
    github: "https://github.com/Firahs",
    featured: true,
    highlights: [
      "Memory dump triage and malicious process discovery",
      "Steganographic payload recovery from multimedia files",
      "Cryptographic integrity verification using MD5 & SHA-256",
    ],
  },
  {
    id: "vuln-scanner-pro",
    title: "Automated VAPT Recon & Scan Suite",
    subtitle: "Modular recon, vulnerability scanner & reporter",
    description:
      "A high-speed recon and vulnerability assessment script consolidating subfinder, Nuclei templates, custom header analysis, and IDOR testing patterns with automated HTML reporting.",
    longDescription:
      "Developed to optimize routine VAPT workflows during CyberBangla client assessments. Orchestrates target discovery, port probing, sensitive parameter extraction, and OWASP Top 10 automated test suites.",
    techStack: ["Python", "Nuclei", "Nmap", "Burp Suite API", "Bash", "Requests"],
    category: "Web Security",
    github: "https://github.com/Firahs",
    featured: true,
    highlights: [
      "Automated template matching for critical CVEs and misconfigurations",
      "Parameter fuzzing for IDOR and Information Disclosure endpoints",
      "Consolidated markdown and HTML audit report generator",
    ],
  },
  {
    id: "ai-mcp-security-lab",
    title: "MCP Security Testing & Threat Sandbox",
    subtitle: "Experimental research lab for Model Context Protocol attack vectors",
    description:
      "A controlled research testbed examining security risks in Model Context Protocol (MCP) servers, focusing on prompt injection containment, tool execution authorization, and data leak boundaries.",
    longDescription:
      "Built as part of research activities at the Islamic University Security and Privacy Lab. Implements simulated MCP servers with varying permission profiles to test privilege escalation between LLM agents.",
    techStack: ["Python", "Docker", "FastAPI", "MCP Protocol", "LangChain"],
    category: "AI Security",
    github: "https://github.com/Firahs",
    featured: true,
    highlights: [
      "Tool poisoning and input sanitization benchmark",
      "Sandboxed Docker runtime isolation for untrusted tool calls",
      "Permission boundary validation between multi-agent peers",
    ],
  },
  {
    id: "ctf-writeup-archive",
    title: "CTF Exploitation & Cryptography Archive",
    subtitle: "Documented writeups, solver scripts & challenge creators",
    description:
      "A rich archive of verified writeups from 20+ national and international CTFs, including EWU RoboFest 2026, NSUCEC Cybernauts, and 150+ solved TryHackMe challenge rooms.",
    longDescription:
      "Open-source documentation repository providing step-by-step methodologies for web exploitation, cryptographic cipher breaks, Linux privilege escalation vectors, and steganography decoding.",
    techStack: ["Python", "SageMath", "CyberChef", "Bash", "Markdown"],
    category: "Open Source",
    github: "https://github.com/Firahs",
    liveDemo: "https://tryhackme.com/p/Mr.M33k",
    featured: false,
    highlights: [
      "Modular Python exploit scripts for custom CTF challenges",
      "Cryptographic attack implementations (RSA, AES ECB/CBC, XOR)",
      "Published solutions used by IUCSC training bootcamps",
    ],
  },
];

export const projectCategories = [
  "All",
  "Web Security",
  "Security Automation",
  "Digital Forensics",
  "AI Security",
  "Open Source",
] as const;
