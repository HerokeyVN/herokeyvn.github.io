export type Project = {
  index: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  technologies: string[];
  href: string;
  linkLabel: string;
  sourceNote?: string;
  visual: "protocol" | "product" | "piano";
};

export const profile = {
  name: "HerokeyVN",
  displayName: "HerokeyVN",
  title: "Backend Developer | Node.js & TypeScript",
  description:
    "Building backend systems, exploring software architecture, and developing practical applications.",
  location: "Ho Chi Minh City, Vietnam",
  email: "herokey2018@gmail.com",
  github: "https://github.com/HerokeyVN",
} as const;

export const experience = {
  company: "FIDT",
  role: "Backend Developer",
  duration: "August 2025 - August 2026",
  progression: [
    "Backend Developer Intern · Aug 2025 - Jan 2026",
    "Fresher Backend Developer · Feb 2026 - Aug 2026",
  ],
  responsibilities: [
    "Maintained and developed identity management services.",
    "Migrated the identity and authentication management system from Directus to Ory Kratos.",
    "Developed Admin APIs across multiple functional domains.",
    "Contributed to frontend components and UI improvements across projects.",
  ],
} as const;

export const projects: Project[] = [
  {
    index: "01",
    slug: "fb-messenger-e2ee",
    name: "FB-Messenger-E2EE",
    category: "End-to-End Encrypted Messaging Toolkit",
    description:
      "A TypeScript toolkit for Facebook Messenger's end-to-end encrypted messaging. It implements Signal Protocol and Noise transport for device registration, cryptographic key management, encrypted messaging, and media handling.",
    technologies: [
      "TypeScript",
      "Node.js / Bun",
      "Signal Protocol",
      "Noise Protocol",
      "WebSocket",
      "Protobuf",
    ],
    href: "https://github.com/HerokeyVN/FB-Messenger-E2EE",
    linkLabel: "View repository",
    visual: "protocol",
  },
  {
    index: "02",
    slug: "sky-sheet-store",
    name: "Sky Sheet Store",
    category: "Music Sheet Sharing Platform",
    description:
      "A web platform for discovering, sharing, and practicing music sheets for Sky: Children of the Light. Its service-oriented architecture incorporates sheet hashing, music fingerprinting, and encryption mechanisms for content verification and protection.",
    technologies: ["Go", "Vue / Nuxt", "Directus", "PostgreSQL"],
    href: "https://skysheet.store/",
    linkLabel: "Visit live website",
    sourceNote: "Source code is private",
    visual: "product",
  },
  {
    index: "03",
    slug: "sky-auto-piano",
    name: "Sky Auto Piano",
    category: "Desktop Music Automation Application",
    description:
      "An open-source Windows desktop application that automates music sheet playback for Sky: Children of the Light. It supports multiple sheet formats, adjustable speed, sustained notes, and global keyboard shortcuts through an MVVM-based interface.",
    technologies: ["Electron", "Node.js", "JavaScript"],
    href: "https://github.com/HerokeyVN/Sky-Auto-Piano",
    linkLabel: "View repository",
    visual: "piano",
  },
];

export const skills = [
  { label: "Languages", items: ["TypeScript", "JavaScript"] },
  {
    label: "Backend & Identity",
    items: ["Node.js", "REST APIs", "Ory Kratos", "Directus"],
  },
  { label: "Frontend", items: ["Vue.js", "Nuxt.js", "HTML", "CSS"] },
  { label: "Database", items: ["PostgreSQL"] },
  {
    label: "Additional Technologies",
    items: ["Git", "Electron", "WebSocket", "Signal Protocol"],
  },
] as const;

// Editorial brief, 2026-12-05. Professional facts above remain unchanged.
// Evidence and media provenance: docs/editorial-redesign.md.
export const projectNotes = {
  "sky-sheet-store": {
    role: "Creator & developer",
    summary:
      "A place for the Sky community to discover, share, and practice music sheets.",
    decision:
      "Use sheet hashing and music fingerprinting for content verification, alongside encryption for content protection.",
    detail:
      "A service-oriented platform built with Go, Nuxt, Directus, and PostgreSQL. Developed with contributions from Darki9900.",
    status: "Live product · Private source",
  },
  "fb-messenger-e2ee": {
    role: "Toolkit author",
    summary:
      "A TypeScript toolkit for the encrypted side of Facebook Messenger.",
    decision:
      "Keep encrypted operations separate from the login provider. Since v0.1.10, the caller supplies loginFca or an existing fcaApi instance.",
    detail:
      "Persistent device state keeps identity keys, sessions, prekeys, and sender keys across restarts. Signal handles message encryption; Noise handles transport.",
    status: "Open source · TypeScript",
  },
  "sky-auto-piano": {
    role: "Electron application author",
    summary:
      "From a music sheet to keystrokes: a Windows companion for playing music in Sky.",
    decision:
      "Separate the Electron main process, shared utilities, and MVVM renderer so playback services and interface concerns stay isolated.",
    detail:
      "The Electron edition ends at v1.3.14. The editor, playback services, and shared utilities are kept in separate layers.",
    status: "Electron v1.3.14 · Discontinued",
  },
} as const;

export const otherWork = [
  {
    group: "Messaging",
    items: [
      {
        name: "fca-unofficial",
        href: "https://github.com/VangBanLaNhat/fca-unofficial",
        note: "VangBanLaNhat / repository",
      },
      {
        name: "Y2TB-Bot",
        href: "https://github.com/VangBanLaNhat/Y2TB-Bot",
        note: "VangBanLaNhat / repository",
      },
    ],
  },
  {
    group: "Sky tooling",
    items: [
      {
        name: "SkyLoader",
        href: "https://github.com/HerokeyVN/SkyLoader",
        note: "HerokeyVN / repository",
      },
      {
        name: "SkyToolkit",
        href: "https://github.com/HerokeyVN/SkyToolkit",
        note: "HerokeyVN / repository",
      },
    ],
  },
] as const;
