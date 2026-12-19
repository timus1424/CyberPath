/**
 * Core data schema for the Cybersecurity Learning & Threat Intelligence Dashboard (v1).
 * Kept in a standalone module so content can be reviewed, expanded, or swapped for an API in v2.
 */

(function () {
const TRACKS = {
  foundations: {
    id: 'foundations',
    name: 'Foundations Trunk',
    shortName: 'Foundations',
    description: 'Core networking, OS, security principles, and web basics required before branching.',
    certifications: ['ISC2 Certified in Cybersecurity (CC)', 'CompTIA Security+'],
    color: '#38bdf8'
  },
  blue: {
    id: 'blue',
    name: 'Blue Team / SOC',
    shortName: 'Blue Team',
    description: 'Defensive monitoring, log analysis, incident response, and threat hunting.',
    certifications: ['Blue Team Level 1 (BTL1)', 'CompTIA CySA+'],
    color: '#60a5fa'
  },
  red: {
    id: 'red',
    name: 'Red Team / Pentesting',
    shortName: 'Red Team',
    description: 'Offensive security, enumeration, exploitation, and web/network pentesting.',
    certifications: ['INE eJPT', 'PortSwigger BSCP'],
    color: '#f87171'
  },
  cloud: {
    id: 'cloud',
    name: 'Cloud & AppSec',
    shortName: 'Cloud & AppSec',
    description: 'Securing cloud infrastructure, IAM, containers, and application codebases.',
    certifications: ['AWS Certified Security – Specialty', 'CNCF CKS'],
    color: '#a78bfa'
  }
};

const LEARNING_NODES = [
  // --- Foundations Trunk (4 nodes) ---
  {
    id: 'f-networking',
    track: 'foundations',
    order: 1,
    title: 'Networking & TCP/IP Essentials',
    platform: 'TryHackMe / Professor Messer',
    duration: '4–6 hrs',
    summary: 'OSI model, IPv4/subnetting, DNS, HTTP/HTTPS, and packet flow.',
    defaultGoal: 'Complete a packet capture exercise in Wireshark and trace a DNS + HTTP request.',
    prerequisites: []
  },
  {
    id: 'f-linux',
    track: 'foundations',
    order: 2,
    title: 'Linux CLI & OS Internals',
    platform: 'OverTheWire Bandit',
    duration: '4–5 hrs',
    summary: 'File permissions, processes, bash scripting, SSH, and system logs.',
    defaultGoal: 'Reach Level 15 on OverTheWire Bandit without looking up walkthroughs.',
    prerequisites: ['f-networking']
  },
  {
    id: 'f-principles',
    track: 'foundations',
    order: 3,
    title: 'Core Security Principles',
    platform: 'NIST / Cybrary',
    duration: '3 hrs',
    summary: 'CIA triad, least privilege, authentication vs. authorization, and risk basics.',
    defaultGoal: 'Summarise how least privilege and defense-in-depth apply to a small web app.',
    prerequisites: ['f-linux']
  },
  {
    id: 'f-web',
    track: 'foundations',
    order: 4,
    title: 'Web Fundamentals & HTTP',
    platform: 'PortSwigger Academy',
    duration: '4 hrs',
    summary: 'Requests/responses, cookies, sessions, CORS, and browser security model.',
    defaultGoal: 'Inspect and replay an HTTP request using browser DevTools or a proxy.',
    prerequisites: ['f-principles']
  },

  // --- Blue Team / SOC Branch (4 nodes) ---
  {
    id: 'b-logs',
    track: 'blue',
    order: 1,
    title: 'Log Analysis & SIEM Basics',
    platform: 'Blue Team Labs Online',
    duration: '5 hrs',
    summary: 'Windows Event Logs, Sysmon, Linux auth logs, and writing basic SIEM queries.',
    defaultGoal: 'Identify a simulated brute-force login attempt from raw auth logs.',
    prerequisites: ['f-web']
  },
  {
    id: 'b-mitre',
    track: 'blue',
    order: 2,
    title: 'Threat Frameworks & MITRE ATT&CK',
    platform: 'MITRE ATT&CK',
    duration: '3 hrs',
    summary: 'Mapping attacker tactics, techniques, and procedures (TTPs) to detections.',
    defaultGoal: 'Map one phishing-to-lateral-movement incident to 4 ATT&CK techniques.',
    prerequisites: ['b-logs']
  },
  {
    id: 'b-ir',
    track: 'blue',
    order: 3,
    title: 'Incident Response Triage',
    platform: 'CyberDefenders',
    duration: '6 hrs',
    summary: 'Containment, eradication, evidence preservation, and alert triage workflows.',
    defaultGoal: 'Write a 1-page triage checklist for a suspected compromised workstation.',
    prerequisites: ['b-mitre']
  },
  {
    id: 'b-hunting',
    track: 'blue',
    order: 4,
    title: 'Network Forensics & Threat Hunting',
    platform: 'TryHackMe SOC Level 1',
    duration: '6 hrs',
    summary: 'Spotting beaconing, anomalous DNS, and lateral movement in PCAPs.',
    defaultGoal: 'Extract malicious indicators (IOCs) from a sample PCAP challenge.',
    prerequisites: ['b-ir']
  },

  // --- Red Team / Pentesting Branch (4 nodes) ---
  {
    id: 'r-recon',
    track: 'red',
    order: 1,
    title: 'Reconnaissance & Enumeration',
    platform: 'Hack The Box',
    duration: '5 hrs',
    summary: 'Active/passive recon, Nmap scanning, service fingerprinting, and directory busting.',
    defaultGoal: 'Enumerate all open ports and hidden web paths on a beginner HTB machine.',
    prerequisites: ['f-web']
  },
  {
    id: 'r-web-vuln',
    track: 'red',
    order: 2,
    title: 'Web Exploitation (OWASP Top 10)',
    platform: 'PortSwigger Academy',
    duration: '7 hrs',
    summary: 'SQL injection, XSS, broken access control, and authentication bypasses.',
    defaultGoal: 'Solve 5 Apprentice-level SQLi and XSS labs on PortSwigger Academy.',
    prerequisites: ['r-recon']
  },
  {
    id: 'r-privesc',
    track: 'red',
    order: 3,
    title: 'Linux & Windows Privilege Escalation',
    platform: 'TryHackMe',
    duration: '6 hrs',
    summary: 'Sudo misconfigurations, SUID binaries, service permissions, and token abuse.',
    defaultGoal: 'Document 5 common Linux privesc vectors and how defenders detect them.',
    prerequisites: ['r-web-vuln']
  },
  {
    id: 'r-reporting',
    track: 'red',
    order: 4,
    title: 'Exploit Chaining & Pentest Reporting',
    platform: 'Hack The Box',
    duration: '5 hrs',
    summary: 'Combining findings into impact narratives and writing actionable remediation.',
    defaultGoal: 'Write an executive + technical finding report for one completed box.',
    prerequisites: ['r-privesc']
  },

  // --- Cloud & AppSec Branch (4 nodes) ---
  {
    id: 'c-iam',
    track: 'cloud',
    order: 1,
    title: 'Cloud IAM & Least Privilege',
    platform: 'AWS Security Docs / CloudGoat',
    duration: '5 hrs',
    summary: 'Identity policies, role assumption, STS tokens, and common IAM misconfigs.',
    defaultGoal: 'Audit a sample IAM policy and remove wildcard (*) permissions.',
    prerequisites: ['f-web']
  },
  {
    id: 'c-storage',
    track: 'cloud',
    order: 2,
    title: 'Cloud Storage & Metadata Security',
    platform: 'flAWS.cloud',
    duration: '4 hrs',
    summary: 'Public bucket exposure, IMDSv2 hardening, and SSRF-to-metadata risks.',
    defaultGoal: 'Complete the first 3 levels of flAWS.cloud and note the fixes.',
    prerequisites: ['c-iam']
  },
  {
    id: 'c-appsec',
    track: 'cloud',
    order: 3,
    title: 'Secure SDLC & Dependency Scanning',
    platform: 'OWASP SAMM / GitHub Docs',
    duration: '4 hrs',
    summary: 'SAST, SCA, secrets scanning, and securing CI/CD pipelines.',
    defaultGoal: 'Review a sample repo for hardcoded secrets and outdated dependencies.',
    prerequisites: ['c-storage']
  },
  {
    id: 'c-containers',
    track: 'cloud',
    order: 4,
    title: 'Container & Kubernetes Hardening',
    platform: 'OWASP Kubernetes Top 10',
    duration: '6 hrs',
    summary: 'Non-root containers, image scanning, network policies, and RBAC.',
    defaultGoal: 'Harden a sample Dockerfile to run as non-root with minimal base image.',
    prerequisites: ['c-appsec']
  }
];

const THREATS = [
  {
    id: 't-aitm-phish',
    title: 'Adversary-in-the-Middle (AiTM) MFA Bypass Phishing',
    date: '2026-12-10',
    category: 'Identity & Phishing',
    severity: 'Critical',
    tracks: ['blue', 'red'],
    summary: 'Reverse-proxy phishing kits intercept session cookies after MFA approval, bypassing push-based and OTP multi-factor auth.',
    impact: 'Full account takeover of corporate email and cloud SSO sessions without triggering typical MFA failure alerts.',
    affectedSystems: 'Cloud identity providers (Microsoft Entra ID, Okta, Google Workspace) using non-phishing-resistant MFA.',
    mitigation: 'Enforce FIDO2/WebAuthn hardware keys or passkeys, bind session tokens to compliant devices, and alert on impossible-travel or anomalous proxy logins.',
    relatedNodes: ['f-web', 'b-logs', 'b-mitre']
  },
  {
    id: 't-ssrf-imds',
    title: 'SSRF Exploitation Targeting Cloud Metadata Services',
    date: '2026-12-08',
    category: 'Cloud Misconfiguration',
    severity: 'Critical',
    tracks: ['cloud', 'red'],
    summary: 'Server-Side Request Forgery flaws allow attackers to query internal metadata endpoints (169.254.169.254) and steal temporary IAM credentials.',
    impact: 'Lateral escalation from a public web application directly into cloud storage, secrets managers, and compute APIs.',
    affectedSystems: 'Cloud VMs and containers (AWS EC2, GCP, Azure) running IMDSv1 or unrestricted outbound HTTP fetchers.',
    mitigation: 'Enforce IMDSv2 (session-oriented token requirement), validate/allowlist outbound URLs, and scope instance IAM roles to strict least privilege.',
    relatedNodes: ['c-iam', 'c-storage', 'r-web-vuln']
  },
  {
    id: 't-edge-vpn',
    title: 'Unpatched Edge VPN & Firewall Appliance Exploitation',
    date: '2026-12-05',
    category: 'Perimeter & Zero-Day',
    severity: 'Critical',
    tracks: ['blue', 'red'],
    summary: 'Threat actors actively scan for internet-facing SSL-VPN appliances missing recent authentication bypass and command injection patches.',
    impact: 'Pre-authentication remote code execution at the network perimeter, often serving as the initial entry point for ransomware.',
    affectedSystems: 'Internet-exposed SSL-VPN gateways, firewalls, and remote access appliances.',
    mitigation: 'Apply vendor emergency patches within 24–48 hours, restrict management interfaces off the public internet, and monitor appliance logs for unexpected config changes.',
    relatedNodes: ['f-networking', 'b-ir', 'r-recon']
  },
  {
    id: 't-supply-chain',
    title: 'Malicious Package Typosquatting in Public Registries',
    date: '2026-12-02',
    category: 'Supply Chain',
    severity: 'High',
    tracks: ['cloud', 'blue'],
    summary: 'Trojanised open-source packages mimicking popular npm and PyPI libraries execute install-time scripts to exfiltrate CI/CD environment variables.',
    impact: 'Theft of cloud API keys, signing certificates, and source code directly from developer machines and build runners.',
    affectedSystems: 'Developer workstations, GitHub Actions / GitLab CI runners, and Node.js / Python build pipelines.',
    mitigation: 'Pin dependency versions with lockfiles, enable Software Composition Analysis (SCA), disable lifecycle scripts in CI where possible, and use short-lived OIDC tokens instead of static secrets.',
    relatedNodes: ['c-appsec', 'f-linux']
  },
  {
    id: 't-sqli-legacy',
    title: 'SQL Injection in Legacy Internal APIs',
    date: '2026-11-28',
    category: 'Web Application',
    severity: 'High',
    tracks: ['red', 'cloud'],
    summary: 'Unparameterized string concatenation in older REST endpoints exposes backend relational databases to data exfiltration.',
    impact: 'Unauthorized read/write access to customer PII, hashed credentials, and potential OS command execution via DB extensions.',
    affectedSystems: 'Custom web backends, legacy PHP/Java/.NET services, and unauthenticated partner APIs.',
    mitigation: 'Use parameterized queries / prepared statements, enforce least-privilege DB accounts, and run automated DAST/SAST checks in CI.',
    relatedNodes: ['r-web-vuln', 'c-appsec', 'f-web']
  },
  {
    id: 't-smb-lateral',
    title: 'Ransomware Lateral Movement via Exposed SMB & Stolen Credentials',
    date: '2026-11-24',
    category: 'Ransomware & Lateral Movement',
    severity: 'High',
    tracks: ['blue', 'red'],
    summary: 'After initial foothold, operators harvest cached credentials and abuse administrative SMB shares to deploy encryption payloads across endpoints.',
    impact: 'Widespread operational downtime, encrypted file servers, and double-extortion data leaks.',
    affectedSystems: 'Windows Active Directory environments with flat network segmentation and shared local admin passwords.',
    mitigation: 'Disable SMBv1, segment workstation-to-workstation traffic, deploy LAPS for unique local admin passwords, and alert on anomalous PsExec/WMI activity.',
    relatedNodes: ['b-ir', 'b-hunting', 'r-privesc']
  },
  {
    id: 't-s3-exposure',
    title: 'Misconfigured Object Storage Buckets Exposing Backups',
    date: '2026-11-19',
    category: 'Cloud Misconfiguration',
    severity: 'Medium',
    tracks: ['cloud', 'blue'],
    summary: 'Overly permissive bucket ACLs or policies leave database snapshots and internal logs readable from the public internet.',
    impact: 'Silent data exposure discovered by automated internet scanners, leading to compliance violations and credential leakage.',
    affectedSystems: 'Cloud object storage (AWS S3, GCS, Azure Blob) lacking account-level public access blocks.',
    mitigation: 'Enable account-wide Block Public Access, enforce encryption with KMS, and run continuous Cloud Security Posture Management (CSPM) checks.',
    relatedNodes: ['c-storage', 'c-iam']
  },
  {
    id: 't-container-root',
    title: 'Privileged Container Breakout via Mounted Docker Socket',
    date: '2026-11-14',
    category: 'Container Security',
    severity: 'Medium',
    tracks: ['cloud', 'red'],
    summary: 'Workloads running as root with `/var/run/docker.sock` mounted allow an attacker who compromises the app to take over the host node.',
    impact: 'Full host compromise and access to all co-located containers and secrets on the node.',
    affectedSystems: 'Docker hosts and Kubernetes clusters permitting privileged pods or hostPath socket mounts.',
    mitigation: 'Run containers as non-root users, drop Linux capabilities, never mount the Docker socket into untrusted workloads, and enforce Pod Security Standards.',
    relatedNodes: ['c-containers', 'r-privesc']
  }
];

const RESOURCES = [
  {
    id: 'res-thm',
    title: 'TryHackMe',
    type: 'Platform',
    difficulty: 'Beginner',
    tracks: ['foundations', 'blue', 'red'],
    url: 'https://tryhackme.com',
    description: 'Guided, browser-based cybersecurity rooms covering Linux, networking, SOC Level 1, and Jr Penetration Tester paths.'
  },
  {
    id: 'res-portswigger',
    title: 'PortSwigger Web Security Academy',
    type: 'Lab',
    difficulty: 'Beginner',
    tracks: ['foundations', 'red', 'cloud'],
    url: 'https://portswigger.net/web-security',
    description: 'Free, hands-on interactive labs for HTTP, SQLi, XSS, SSRF, and authentication vulnerabilities.'
  },
  {
    id: 'res-bandit',
    title: 'OverTheWire: Bandit',
    type: 'Lab',
    difficulty: 'Beginner',
    tracks: ['foundations'],
    url: 'https://overthewire.org/wargames/bandit/',
    description: 'Progressive SSH wargame designed to build fluency in Linux commands, permissions, and shell tooling.'
  },
  {
    id: 'res-btlo',
    title: 'Blue Team Labs Online',
    type: 'Platform',
    difficulty: 'Intermediate',
    tracks: ['blue'],
    url: 'https://blueteamlabs.online',
    description: 'Defensive investigations covering log analysis, SIEM triage, memory forensics, and incident response.'
  },
  {
    id: 'res-mitre',
    title: 'MITRE ATT&CK Matrix',
    type: 'Docs',
    difficulty: 'Intermediate',
    tracks: ['blue', 'red'],
    url: 'https://attack.mitre.org',
    description: 'Industry-standard knowledge base of adversary tactics and techniques used for detection engineering and threat modeling.'
  },
  {
    id: 'res-htb',
    title: 'Hack The Box',
    type: 'Platform',
    difficulty: 'Intermediate',
    tracks: ['red'],
    url: 'https://www.hackthebox.com',
    description: 'Realistic vulnerable machines and Active Directory labs for practising enumeration, exploitation, and privilege escalation.'
  },
  {
    id: 'res-cyberdefenders',
    title: 'CyberDefenders',
    type: 'Lab',
    difficulty: 'Intermediate',
    tracks: ['blue'],
    url: 'https://cyberdefenders.org',
    description: 'Blue-team challenges focused on PCAP analysis, disk forensics, and threat hunting.'
  },
  {
    id: 'res-owasp',
    title: 'OWASP Top 10 & Cheat Sheet Series',
    type: 'Docs',
    difficulty: 'Beginner',
    tracks: ['foundations', 'cloud', 'red'],
    url: 'https://cheatsheetseries.owasp.org',
    description: 'Concise, practical secure-coding and defense checklists for web apps, APIs, and authentication.'
  },
  {
    id: 'res-flaws',
    title: 'flAWS.cloud',
    type: 'Lab',
    difficulty: 'Beginner',
    tracks: ['cloud'],
    url: 'http://flaws.cloud',
    description: 'Challenge series teaching common AWS misconfigurations, S3 exposure, and metadata service risks.'
  },
  {
    id: 'res-nist',
    title: 'NIST Cybersecurity Framework (CSF 2.0)',
    type: 'Article',
    difficulty: 'Beginner',
    tracks: ['foundations', 'blue'],
    url: 'https://www.nist.gov/cyberframework',
    description: 'Structured framework for understanding Govern, Identify, Protect, Detect, Respond, and Recover functions.'
  },
  {
    id: 'res-k8s-owasp',
    title: 'OWASP Kubernetes Security Cheat Sheet',
    type: 'Docs',
    difficulty: 'Intermediate',
    tracks: ['cloud'],
    url: 'https://cheatsheetseries.owasp.org/cheatsheets/Kubernetes_Security_Cheat_Sheet.html',
    description: 'Actionable hardening guidance for container images, RBAC, secrets, and cluster isolation.'
  }
];

const ADVISOR_DATA = {
  questions: [
    {
      id: 'q1',
      prompt: 'What sounds most rewarding to you on a typical day?',
      options: [
        { label: 'Investigating alerts, spotting attackers in logs, and stopping incidents', track: 'blue' },
        { label: 'Thinking like an attacker to find and exploit weaknesses before criminals do', track: 'red' },
        { label: 'Designing secure cloud infrastructure, IAM, and hardening apps/CI pipelines', track: 'cloud' }
      ]
    },
    {
      id: 'q2',
      prompt: 'Which type of hands-on work do you prefer?',
      options: [
        { label: 'Packet captures, SIEM queries, and forensics timelines', track: 'blue' },
        { label: 'Scanning networks, testing web payloads, and privilege escalation', track: 'red' },
        { label: 'Reviewing architecture, IAM policies, Dockerfiles, and code dependencies', track: 'cloud' }
      ]
    },
    {
      id: 'q3',
      prompt: 'Where does your background or curiosity lean right now?',
      options: [
        { label: 'Operations, monitoring, or defending systems', track: 'blue' },
        { label: 'Ethical hacking, CTFs, and offensive security', track: 'red' },
        { label: 'Software engineering, DevOps, or cloud platforms', track: 'cloud' }
      ]
    }
  ],
  faqs: [
    {
      q: 'Should I skip the Foundations Trunk and jump straight to a branch?',
      a: 'No—almost every Blue, Red, or Cloud task relies on TCP/IP, Linux permissions, and HTTP basics. Finish the 4 trunk nodes first so the branch labs make sense.'
    },
    {
      q: 'Can I switch tracks later?',
      a: 'Yes. Your progress is saved per node. Switching your active track only changes what the Overview and filters prioritise—nothing is lost.'
    },
    {
      q: 'How should I use the Threat Intelligence tab as a beginner?',
      a: 'Start by reading the Impact and Recommended Mitigation sections, then click the linked Learning Tree nodes to see which fundamentals explain that attack.'
    }
  ]
};

window.CYBERPATH_DATA = {
  TRACKS,
  LEARNING_NODES,
  THREATS,
  RESOURCES,
  ADVISOR_DATA
};
})();
