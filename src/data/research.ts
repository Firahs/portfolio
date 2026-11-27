export interface Research {
  id: string;
  title: string;
  abstract: string;
  description?: string;
  domain: string;
  status: "Exploring" | "Ongoing" | "Submitted" | "Published" | "Completed";
  affiliation: string;
  date: string;
  keywords: string[];
  venue?: string;
  paperUrl?: string;
  pdfUrl?: string;
  githubUrl?: string;
  thumbnailUrl?: string;
  featured?: boolean;
  orderIndex?: number;
}

export interface Publication {
  id: string;
  title: string;
  authors: string;
  journalConference: string;
  publisher?: string;
  year: string;
  publicationDate?: string;
  doi?: string;
  abstract?: string;
  paperUrl?: string;
  pdfUrl?: string;
  type: "Conference" | "Journal" | "Workshop" | "Preprint";
  status: "Published" | "Accepted" | "Under Review" | "In Press";
  featured?: boolean;
  orderIndex?: number;
}

export interface ResearchSettings {
  scholarUrl?: string;
  scholarEnabled?: boolean;
  scholarButtonText?: string;
  featuredResearchLimit?: number;
  featuredPublicationsLimit?: number;
}

export interface ResearchStats {
  totalResearch: number;
  publishedPapers: number;
  ongoingResearch: number;
  researchAreas: number;
}

export const research: Research[] = [
  {
    id: "mcp-security",
    title: "Security Analysis and Attack Surfaces in Model Context Protocol (MCP)",
    abstract:
      "Investigating security vulnerabilities, tool authorization boundaries, and potential data exfiltration vectors in the Model Context Protocol (MCP). Focuses on mitigating tool poisoning, prompt injection passthrough, and privilege escalation in LLM-to-environment integration.",
    description:
      "Investigating security vulnerabilities, tool authorization boundaries, and potential data exfiltration vectors in the Model Context Protocol (MCP). Focuses on mitigating tool poisoning, prompt injection passthrough, and privilege escalation in LLM-to-environment integration.",
    domain: "Protocol & Agent Security",
    status: "Ongoing",
    affiliation: "Security and Privacy Lab, Islamic University",
    date: "2024 — Present",
    keywords: ["Model Context Protocol", "Tool Poisoning", "Prompt Injection", "Authorization"],
    githubUrl: "https://github.com",
    featured: true,
  },
  {
    id: "agentic-ai-sec",
    title: "Threat Modeling and Defensive Frameworks for Autonomous AI Agents",
    abstract:
      "A systematic evaluation of security implications surrounding multi-step autonomous AI agents. Examines unintended tool chaining, cascading prompt injection, and sandbox escape vectors, proposing runtime policy guardrails for safe execution.",
    description:
      "A systematic evaluation of security implications surrounding multi-step autonomous AI agents. Examines unintended tool chaining, cascading prompt injection, and sandbox escape vectors, proposing runtime policy guardrails for safe execution.",
    domain: "AI Security",
    status: "Ongoing",
    affiliation: "Security and Privacy Lab, Islamic University",
    date: "2024 — Present",
    keywords: ["Agentic AI", "Threat Modeling", "Runtime Guardrails", "Cascading Exploits"],
    featured: true,
  },
  {
    id: "a2a-protocol-sec",
    title: "Agent-to-Agent (A2A) Secure Communication & Identity Verification",
    abstract:
      "Exploring cryptographic identity, mutual authentication, and verifiable attestation mechanisms in distributed multi-agent systems where agents delegate subtasks and negotiate resource access across untrusted networks.",
    description:
      "Exploring cryptographic identity, mutual authentication, and verifiable attestation mechanisms in distributed multi-agent systems where agents delegate subtasks and negotiate resource access across untrusted networks.",
    domain: "Distributed Systems Security",
    status: "Exploring",
    affiliation: "Independent & Academic Research",
    date: "2024 — Present",
    keywords: ["A2A Protocol", "Mutual Authentication", "Multi-Agent Systems", "Zero Trust"],
    featured: true,
  },
  {
    id: "security-regression-testing",
    title: "Security-Aware Regression Testing Framework for Web Applications",
    abstract:
      "Formulating an automated testing methodology that correlates code commits with automated DAST/SAST rule sets to detect newly introduced access-control flaws, IDOR vulnerabilities, and regression anomalies before deployment.",
    description:
      "Formulating an automated testing methodology that correlates code commits with automated DAST/SAST rule sets to detect newly introduced access-control flaws, IDOR vulnerabilities, and regression anomalies before deployment.",
    domain: "Software Security & VAPT",
    status: "Exploring",
    affiliation: "Academic Research Exploration",
    date: "2024 — Present",
    keywords: ["Regression Testing", "DAST", "SAST", "IDOR Detection", "CI/CD Security"],
    featured: true,
  },
];
