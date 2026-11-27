export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  skills: string[];
  proficiency?: number;
  icon?: string;
  orderIndex?: number;
}

export interface SkillMatrixMetric {
  label: string;
  value: number; // 0 - 100
}

export interface SkillMatrixProfile {
  id: string;
  name: string;
  roleTitle?: string;
  description?: string;
  metrics: SkillMatrixMetric[];
  orderIndex?: number;
}

export interface SkillsetSettings {
  matrixEnabled: boolean;
  domainsEnabled: boolean;
  techStackEnabled: boolean;
  exploringEnabled: boolean;
  defaultProfileId: string;
}

export const skillCategories: SkillCategory[] = [
  {
    id: "security-testing",
    name: "Web Security & VAPT",
    description: "Vulnerability discovery, exploitation assessment, and API security testing",
    proficiency: 92,
    icon: "shield",
    skills: [
      "Web Application Security",
      "Vulnerability Assessment",
      "Penetration Testing",
      "OWASP Top 10",
      "API Security",
      "IDOR & Access Control Flaws",
      "SQL Injection & XSS",
      "Privilege Escalation",
    ],
  },
  {
    id: "security-tools",
    name: "Security Tools & Scanners",
    description: "Industry-standard offensive, defensive, and analysis tooling",
    proficiency: 90,
    icon: "wrench",
    skills: [
      "Burp Suite",
      "Nmap",
      "Metasploit Framework",
      "Nuclei",
      "FFUF",
      "SQLmap",
      "Wireshark",
      "Tenable Nessus",
      "LinPEAS",
      "Suricata",
    ],
  },
  {
    id: "programming",
    name: "Programming & Scripting",
    description: "Tool development, automated exploit scripts, and secure software engineering",
    proficiency: 88,
    icon: "code",
    skills: ["Python", "Bash / Shell", "C / C++", "JavaScript", "SQL", "Go", "PHP"],
  },
  {
    id: "infrastructure",
    name: "Infrastructure & Systems",
    description: "Operating systems, network routing, packet inspection, and container isolation",
    proficiency: 85,
    icon: "server",
    skills: [
      "Kali Linux & Ubuntu",
      "Docker Containers",
      "Computer Networking (TCP/IP)",
      "iptables & fail2ban",
      "Basic Cloud Security",
      "SIEM Concepts",
    ],
  },
  {
    id: "forensics",
    name: "Digital Forensics & Incident Response",
    description: "Evidence handling, memory dump inspection, and artifact reconstruction",
    proficiency: 82,
    icon: "search",
    skills: [
      "Autopsy",
      "Volatility Framework",
      "FTK Imager",
      "NetworkMiner",
      "Foremost",
      "EXIF & GPS Metadata Analysis",
      "Steganography Analysis",
      "Cryptographic Hash Integrity (MD5/SHA)",
    ],
  },
];

export const defaultSkillMatrixProfiles: SkillMatrixProfile[] = [
  {
    id: "foundational",
    name: "Foundational",
    roleTitle: "Foundational Cybersecurity",
    description: "Core security principles, computer networking, protocols, and foundational tooling.",
    metrics: [
      { label: "Network Security", value: 88 },
      { label: "Web App Security", value: 84 },
      { label: "Vulnerability Assessment", value: 80 },
      { label: "Security Tools", value: 86 },
      { label: "Scripting & Dev", value: 82 },
      { label: "Incident Response", value: 78 },
    ],
    orderIndex: 0,
  },
  {
    id: "security-analyst",
    name: "Security Analyst",
    roleTitle: "Security Operations & Analysis",
    description: "Network telemetry, packet investigation, log correlation, and forensic triage.",
    metrics: [
      { label: "Network Security", value: 92 },
      { label: "Web App Security", value: 82 },
      { label: "Vulnerability Assessment", value: 85 },
      { label: "Security Tools", value: 94 },
      { label: "Scripting & Dev", value: 80 },
      { label: "Incident Response", value: 90 },
    ],
    orderIndex: 1,
  },
  {
    id: "penetration-tester",
    name: "Penetration Tester",
    roleTitle: "Offensive Security & VAPT",
    description: "Web application penetration testing, OWASP exploit chains, and vulnerability discovery.",
    metrics: [
      { label: "Network Security", value: 86 },
      { label: "Web App Security", value: 96 },
      { label: "Vulnerability Assessment", value: 94 },
      { label: "Security Tools", value: 92 },
      { label: "Scripting & Dev", value: 88 },
      { label: "Incident Response", value: 76 },
    ],
    orderIndex: 2,
  },
  {
    id: "security-engineer",
    name: "Security Engineer",
    roleTitle: "Systems & Security Automation",
    description: "Infrastructure hardening, custom security automation, and protocol security.",
    metrics: [
      { label: "Network Security", value: 90 },
      { label: "Web App Security", value: 86 },
      { label: "Vulnerability Assessment", value: 82 },
      { label: "Security Tools", value: 88 },
      { label: "Scripting & Dev", value: 94 },
      { label: "Incident Response", value: 84 },
    ],
    orderIndex: 3,
  },
];

export const defaultSkillsetSettings: SkillsetSettings = {
  matrixEnabled: true,
  domainsEnabled: true,
  techStackEnabled: true,
  exploringEnabled: true,
  defaultProfileId: "foundational",
};
