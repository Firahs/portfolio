export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: "Web Security" | "Bug Bounty" | "CTF Writeups" | "AI Security" | "Research Notes" | "Tutorials" | "Security Automation" | string;
  date: string;
  readTime: string;
  tags: string[];
  content: string[];
  featured?: boolean;
  featuredImage?: string | null;
  externalUrl?: string | null;
  orderIndex?: number;
  status?: string;
}

export const blogCategories = [
  "All",
  "Web Security",
  "Bug Bounty",
  "CTF Writeups",
  "AI Security",
  "Research Notes",
  "Tutorials",
  "Security Automation",
] as const;

export const blogPosts: BlogPost[] = [
  {
    id: "mcp-security-threat-model",
    slug: "mcp-security-threat-model",
    title: "Deconstructing Attack Vectors in Model Context Protocol (MCP)",
    summary:
      "A deep dive into how Model Context Protocol clients and servers communicate, identifying potential tool poisoning, prompt injection passthrough, and privilege escalation traps.",
    category: "AI Security",
    date: "February 2026",
    readTime: "7 min read",
    tags: ["MCP", "AI Security", "Threat Modeling", "Prompt Injection"],
    featured: true,
    featuredImage: null,
    externalUrl: null,
    orderIndex: 0,
    status: "published",
    content: [
      "The Model Context Protocol (MCP) revolutionizes how autonomous LLM agents interface with local tools, APIs, and databases. However, granting external tooling capabilities to generative models inherently introduces unprecedented attack surfaces.",
      "In our research at the Security and Privacy Lab, we have identified three principal vulnerability classes: Tool Definition Poisoning, Cascading Prompt Exfiltration, and Sandboxed File System Desynchronization.",
      "When an MCP server registers tools dynamically without strict schema validation and cryptographic attestation, a compromised server can feed malicious system descriptions that trick the host agent into invoking unauthorized destructive actions.",
      "Defenders must implement strict runtime authorization barriers, enforce zero-trust session boundaries between subagents, and never execute system commands without human-in-the-loop validation for sensitive scopes.",
    ],
  },
  {
    id: "practical-idor-hunting",
    slug: "practical-idor-hunting",
    title: "Methodical IDOR Hunting: From Recon to Impactful Reporting",
    summary:
      "How to systematically uncover Insecure Direct Object References in modern REST and GraphQL APIs through traffic manipulation, parameter fuzzing, and multi-tenant testing.",
    category: "Bug Bounty",
    date: "January 2026",
    readTime: "6 min read",
    tags: ["VAPT", "IDOR", "API Security", "Burp Suite"],
    featured: false,
    featuredImage: null,
    externalUrl: null,
    orderIndex: 1,
    status: "published",
    content: [
      "Insecure Direct Object Reference (IDOR) remains one of the most prevalent and critical vulnerabilities in modern web applications. While scanners often miss nuanced logic flaws, a systematic manual approach yields reliable results.",
      "Step 1: Multi-Account Setup. Never hunt for IDORs with a single authenticated session. Always provision two distinct user accounts (User A and User B) with identical permissions, plus an unauthenticated session.",
      "Step 2: Map the Identifier Flow. Capture all state-changing endpoints in Burp Suite. Look beyond numeric IDs (`/api/user/1024`) to UUIDs, hashed values, or base64-encoded composite keys.",
      "Step 3: Test Cross-Tenant Boundary Conditions. Attempt object read, modification, and deletion across user boundaries. Always verify impact by checking if User B's state actually changed before drafting your report.",
    ],
  },
  {
    id: "linux-privesc-suid-misconfigs",
    slug: "linux-privesc-suid-misconfigs",
    title: "Mastering Linux Privilege Escalation: SUID Binaries & Sudo Hijacking",
    summary:
      "A battle-tested playbook for pivoting from initial low-privilege shell to root on Linux targets during CTFs and penetration testing engagements.",
    category: "CTF Writeups",
    date: "December 2025",
    readTime: "8 min read",
    tags: ["Linux", "PrivEsc", "CTF", "Offensive Security"],
    featured: false,
    featuredImage: null,
    externalUrl: null,
    orderIndex: 2,
    status: "published",
    content: [
      "Securing initial shell access on a target is only the beginning. Elevating privileges to root requires methodical enumeration of kernel versions, running processes, cron jobs, and misconfigured file permissions.",
      "One of the fastest vectors is hunting for non-standard SUID binaries using `find / -perm -u=s -type f 2>/dev/null`. When custom utilities or administrative binaries carry the SUID bit, inspecting their strings can reveal unquoted or relative path command executions.",
      "Furthermore, inspecting `sudo -l` output often uncovers scripts executing helper scripts without absolute paths, allowing attackers to manipulate `$PATH` variables and execute arbitrary root commands.",
    ],
  },
  {
    id: "suricata-automated-defense",
    slug: "suricata-automated-defense",
    title: "Building an Autonomous IDS/IPS Pipeline with Suricata and fail2ban",
    summary:
      "Architecting a low-latency intrusion prevention workflow that inspects live packet streams and triggers immediate automated firewall blocks with instant Telegram alerts.",
    category: "Security Automation",
    date: "November 2025",
    readTime: "9 min read",
    tags: ["Suricata", "Automation", "fail2ban", "Defense"],
    featured: false,
    featuredImage: null,
    externalUrl: null,
    orderIndex: 3,
    status: "published",
    content: [
      "Passive intrusion detection without automated response leaves enterprise servers vulnerable during off-hours. Project Sentinel was built to close this feedback loop.",
      "By tapping into Suricata's `eve.json` structured log output, a lightweight Python watchdog daemon parses alert severity, matches suspicious IP frequency thresholds, and programmatically injects temporary drop rules into iptables via fail2ban.",
      "Simultaneously, an encrypted Telegram webhook sends formatted digests directly to system administrators, allowing one-tap unblocking or emergency lockdown from anywhere in the world.",
    ],
  },
  {
    id: "graphql-jwt-authorization-flaws",
    slug: "graphql-jwt-authorization-flaws",
    title: "Deep Exploitation of Broken Object Level Authorization in GraphQL",
    summary:
      "An in-depth guide to bypassing GraphQL field-level resolvers, batch query authorization loopholes, and exploiting JWT algorithm confusion attacks.",
    category: "Web Security",
    date: "October 2025",
    readTime: "7 min read",
    tags: ["GraphQL", "JWT", "BOLA", "Web Security"],
    featured: false,
    featuredImage: null,
    externalUrl: null,
    orderIndex: 4,
    status: "published",
    content: [
      "GraphQL APIs present unique attack surfaces compared to traditional REST architectures. The unified endpoint (`/graphql`) frequently obscures access control boundaries between parent and child resolvers.",
      "By leveraging introspection or cyclic query fuzzing, security researchers can identify nested mutations that fail to enforce JWT claims on nested entities. We demonstrate how batch requests allow bypassing rate-limiting mechanisms to extract sensitive tenant records.",
      "Defenders must implement centralized resolver-level authorization middleware and disable full schema introspection in production deployments.",
    ],
  },
  {
    id: "adversarial-prompt-injection-safeguards",
    slug: "adversarial-prompt-injection-safeguards",
    title: "Defending Against Indirect Prompt Injections in Autonomous Agents",
    summary:
      "Empirical evaluations of semantic guardrails, delimiter isolation, and multi-layered token inspection to mitigate second-order prompt poisoning attacks.",
    category: "Research Notes",
    date: "September 2025",
    readTime: "8 min read",
    tags: ["AI Security", "LLM", "Prompt Injection", "Guardrails"],
    featured: false,
    featuredImage: null,
    externalUrl: null,
    orderIndex: 5,
    status: "published",
    content: [
      "When LLM agents process untrusted external inputs—such as web scrapers, emails, or PDF documents—indirect prompt injection poses an acute threat of unauthorized command execution.",
      "In our experimental benchmark across three frontier models, basic system prompt reminders failed over 42% of jailbreak attempts when instructions were obfuscated through base64 or markdown formatting.",
      "We propose a dual-agent architecture separating untrusted data retrieval from cognitive planning, enforcing deterministic JSON schema contracts before tool invocation.",
    ],
  },
  {
    id: "building-custom-burp-extensions-python",
    slug: "building-custom-burp-extensions-python",
    title: "Developing Custom Burp Suite Montoya Extensions with Jython",
    summary:
      "A practical step-by-step tutorial on building automated request signatures, custom header decryptors, and passive scanner checks using Burp Montoya API.",
    category: "Tutorials",
    date: "August 2025",
    readTime: "6 min read",
    tags: ["Burp Suite", "Python", "Tooling", "VAPT"],
    featured: false,
    featuredImage: null,
    externalUrl: null,
    orderIndex: 6,
    status: "published",
    content: [
      "Commercial vulnerability scanners often fall short when dealing with bespoke cryptographic protocols or proprietary API signing schemes like HMAC-SHA256 headers.",
      "In this tutorial, we build a lightweight Burp extension that intercepts outgoing requests, recalculates microsecond-accurate request signatures, and automatically resigns modified payloads on the fly.",
      "With just 80 lines of Python code, penetration testers can fuzz protected endpoints without manual tampering or session invalidation.",
    ],
  },
  {
    id: "oauth-state-parameter-vulnerabilities",
    slug: "oauth-state-parameter-vulnerabilities",
    title: "OAuth 2.0 Account Takeover: Exploiting Missing State & Redirect Flaws",
    summary:
      "Dissecting real-world OAuth authorization code flow vulnerabilities, CSRF token omission in the state parameter, and open redirect chaining.",
    category: "Web Security",
    date: "July 2025",
    readTime: "5 min read",
    tags: ["OAuth2", "CSRF", "Account Takeover", "Web Security"],
    featured: false,
    featuredImage: null,
    externalUrl: null,
    orderIndex: 7,
    status: "published",
    content: [
      "OAuth 2.0 and OpenID Connect power modern Single Sign-On (SSO). However, implementation oversights frequently allow cross-site request forgery and account takeover.",
      "If the client application omits or fails to validate the `state` parameter, an attacker can trick a victim into authorizing the attacker's account, linking the victim's identity to malicious credentials.",
      "Additionally, loosely configured `redirect_uri` regex validation can be chained with open redirects or path traversals to exfiltrate authorization codes directly to attacker-controlled origins.",
    ],
  },
  {
    id: "zero-trust-cloud-network-telemetry",
    slug: "zero-trust-cloud-network-telemetry",
    title: "Continuous Verification: Architecting eBPF-Powered Zero Trust Observability",
    summary:
      "How to leverage kernel-level eBPF probes for real-time socket monitoring, anomaly detection, and automated pod isolation in Kubernetes environments.",
    category: "Security Automation",
    date: "June 2025",
    readTime: "10 min read",
    tags: ["eBPF", "Kubernetes", "Zero Trust", "Cloud Security"],
    featured: false,
    featuredImage: null,
    externalUrl: null,
    orderIndex: 8,
    status: "published",
    content: [
      "Traditional perimeter defenses crumble in dynamic containerized environments where IP addresses are ephemeral and microservices communicate across distributed clusters.",
      "By loading eBPF programs directly into the Linux kernel, security teams achieve zero-overhead observability into network sockets, file descriptor mutations, and process executions without modifying container images.",
      "We demonstrate how to stream telemetry into an automated policy engine that quarantines pods exhibiting anomalous outbound connection patterns within 12 milliseconds.",
    ],
  },
];
