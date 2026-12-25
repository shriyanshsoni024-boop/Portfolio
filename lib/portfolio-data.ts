export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export interface FocusArea {
  readonly index: string;
  readonly title: string;
  readonly description: string;
  readonly exploringNote: string;
}

export interface PortfolioProject {
  readonly index: string;
  readonly status: string;
  readonly category: string;
  readonly title: string;
  readonly summary: string;
  readonly timeline: string;
  readonly stack: readonly string[];
  readonly repoUrl: string;
}

export interface ProjectOverviewItem {
  readonly label: string;
  readonly value: string;
}

export interface HardwareComponentItem {
  readonly name: string;
  readonly role: string;
}

export interface TeamPortfolioProject {
  readonly index: string;
  readonly status: string;
  readonly category: string;
  readonly projectTypeLabel: string;
  readonly year: string;
  readonly contributor: string;
  readonly title: string;
  readonly summary: string;
  readonly stack: readonly string[];
  readonly hardwareComponents: readonly HardwareComponentItem[];
  readonly overview: readonly ProjectOverviewItem[];
  readonly contributions: readonly string[];
  readonly repoUrl: string;
  readonly linkedinUrl: string;
}

export interface JourneyMilestone {
  readonly year: string;
  readonly phase: string;
  readonly title: string;
  readonly description: string;
  readonly status: "past" | "current" | "future";
}

export interface ContactChannel {
  readonly index: string;
  readonly label: string;
  readonly value: string;
  readonly href: string;
  readonly isExternal: boolean;
}

const START_YEAR = 2025;
const END_YEAR = 2029;
const CURRENT_CALENDAR_YEAR = 2026;
const IS_SECOND_YEAR = CURRENT_CALENDAR_YEAR === 2026;

export const SITE_META = {
  fullName: "Shriyansh Soni",
  shortName: "Shriyansh",
  role: "B.Tech Student & Developer",
  title: "Shriyansh Soni — B.Tech Student & Developer",
  description:
    "Personal developer portfolio of Shriyansh Soni, a B.Tech student and developer (2025–2029). I build. I learn. I experiment.",
  tagline: "I build. I learn. I experiment.",
  journeyRange: `${START_YEAR}–${END_YEAR}`,
  academicYearLabel: IS_SECOND_YEAR ? "2nd Year · 2026" : `${START_YEAR}–${END_YEAR}`,
  aboutCopy:
    "I’m a B.Tech student and developer focused on learning how things work, building useful digital experiences, and improving through real projects and experimentation.",
  siteUrl: "https://portfolio-psi-cyan-sax901cl8v.vercel.app/",
  githubUrl: "https://github.com/shriyanshsoni024-boop",
  portfolioRepoUrl: "https://github.com/shriyanshsoni024-boop/portfolio",
  linkedinUrl: "https://linkedin.com/in/shriyansh-soni-306344378",
  email: "shriyanshsoni024@gmail.com",
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "About", href: "#about" },
  { label: "Build", href: "#what-i-build" },
  { label: "Work", href: "#work" },
  { label: "Journey", href: "#journey" },
  { label: "Contact", href: "#contact" },
] as const;

export const FOCUS_AREAS: readonly FocusArea[] = [
  {
    index: "01",
    title: "Web Development",
    description:
      "Building responsive, accessible web interfaces while deepening my grasp of modern frontend architecture.",
    exploringNote:
      "Going deeper into modern React, Next.js App Router, layout craft, and clean responsive design.",
  },
  {
    index: "02",
    title: "Software Development",
    description:
      "Strengthening programming fundamentals, problem solving, and practical software engineering habits.",
    exploringNote:
      "Practicing structured code, data structures, debugging workflows, and maintainable project architecture.",
  },
  {
    index: "03",
    title: "Linux / Systems",
    description:
      "Exploring Linux environments, command-line workflows, shell scripting, and how systems operate underneath.",
    exploringNote:
      "Spending more time in the terminal, learning operating system concepts, and automating small tasks.",
  },
  {
    index: "04",
    title: "APIs & Backend",
    description:
      "Learning how applications communicate through APIs, handle data, and power reliable backend workflows.",
    exploringNote:
      "Understanding REST fundamentals, server-side logic, data modeling, and connecting frontends to APIs.",
  },
  {
    index: "05",
    title: "AI / ML",
    description:
      "Exploring artificial intelligence and machine learning concepts through learning tracks and future experiments.",
    exploringNote:
      "Building intuition around core ML ideas and where practical AI tools genuinely help solve problems.",
  },
  {
    index: "06",
    title: "Experimentation",
    description:
      "Testing new tools, ideas, and workflows through focused experiments to learn by actually building.",
    exploringNote:
      "Trying unfamiliar technologies early and turning small curiosity-driven prototypes into real lessons.",
  },
] as const;

export const SELECTED_PROJECTS: readonly PortfolioProject[] = [
  {
    index: "01",
    status: "Currently Building",
    category: "Personal Build",
    title: "Personal Portfolio",
    summary:
      "My first documented project of the B.Tech journey — built with Next.js, React, TypeScript, Tailwind CSS, and Framer Motion to share what I learn, build, and explore from 2025 to 2029.",
    timeline: "2025–2029",
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Framer Motion"],
    repoUrl: "https://github.com/shriyanshsoni024-boop/portfolio",
  },
] as const;

export const WEATHER_PROJECT: TeamPortfolioProject = {
  index: "02",
  status: "Version 1.0",
  category: "IoT & Embedded Systems",
  projectTypeLabel: "Academic Team Project",
  year: "2026",
  contributor: "Shriyansh Soni",
  title: "Smart Weather Monitoring & Analysis System",
  summary:
    "An ESP32-powered IoT system that monitors environmental conditions through four integrated sensors. A web dashboard refreshes every five seconds, displaying live measurements, historical trends and timestamped sensor data.",
  stack: [
    "ESP32",
    "Embedded C++",
    "Arduino IDE",
    "HTML",
    "CSS",
    "JavaScript",
    "HTTP",
    "IoT",
  ],
  hardwareComponents: [
    { name: "ESP32", role: "Microcontroller & Communication" },
    { name: "DHT11", role: "Temperature & Humidity" },
    { name: "BMP180", role: "Atmospheric Pressure & Altitude Estimation" },
    { name: "Rain Sensor", role: "Rain Detection" },
    { name: "MQ-135", role: "Air Quality Sensing" },
  ],
  overview: [
    { label: "Project Type", value: "IoT & Embedded Systems" },
    { label: "Status", value: "Version 1.0" },
    { label: "Microcontroller", value: "ESP32" },
    { label: "Sensors", value: "4 Integrated Sensors" },
    { label: "Communication", value: "HTTP" },
    { label: "Dashboard", value: "Real-time Visualization" },
    { label: "My Role", value: "Hardware & Software Development" },
    { label: "Year", value: "2026" },
  ],
  contributions: [
    "Integrated DHT11, BMP180, MQ-135 and rain sensors.",
    "Developed ESP32 embedded C++ programs.",
    "Built the web-based monitoring dashboard.",
    "Implemented HTTP communication.",
    "Developed live readings, graphs and measurement history.",
  ],
  repoUrl: "https://github.com/shriyanshsoni024-boop/weather-monitoring-software",
  linkedinUrl: "https://lnkd.in/p/g9awqCnN",
} as const;

export const JOURNEY_MILESTONES: readonly JourneyMilestone[] = [
  {
    year: "2025",
    phase: "1st Year",
    title: "Foundation",
    description:
      "Starting the B.Tech journey. Building fundamentals, exploring technology, and learning how to learn effectively.",
    status: "past",
  },
  {
    year: "2026",
    phase: IS_SECOND_YEAR ? "2nd Year · Current" : "2nd Year",
    title: "Building",
    description:
      "Turning fundamentals into real projects. Building, experimenting, and developing stronger technical instincts.",
    status: IS_SECOND_YEAR ? "current" : "past",
  },
  {
    year: "2027",
    phase: "3rd Year · Ahead",
    title: "Exploring",
    description:
      "Going deeper into software development, systems, APIs, and the areas that genuinely hold my curiosity.",
    status: "future",
  },
  {
    year: "2028",
    phase: "4th Year · Ahead",
    title: "Engineering",
    description:
      "Applying everything learned across the degree to larger, more thoughtful engineering problems.",
    status: "future",
  },
  {
    year: "2029",
    phase: "B.Tech Complete · Ahead",
    title: "Next Chapter",
    description:
      "Carrying the foundation, projects, and curiosity built over four years into the next stage.",
    status: "future",
  },
] as const;

export const CONTACT_CHANNELS: readonly ContactChannel[] = [
  {
    index: "01",
    label: "Email",
    value: "shriyanshsoni024@gmail.com",
    href: "mailto:shriyanshsoni024@gmail.com",
    isExternal: false,
  },
  {
    index: "02",
    label: "GitHub",
    value: "github.com/shriyanshsoni024-boop",
    href: "https://github.com/shriyanshsoni024-boop",
    isExternal: true,
  },
  {
    index: "03",
    label: "LinkedIn",
    value: "linkedin.com/in/shriyansh-soni-306344378",
    href: "https://linkedin.com/in/shriyansh-soni-306344378",
    isExternal: true,
  },
] as const;
