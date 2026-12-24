export interface PortfolioImage {
  readonly src: string;
  readonly fallbackSrc: string;
  readonly alt: string;
  readonly className?: string;
}

export interface ServiceItem {
  readonly index: string;
  readonly name: string;
  readonly description: string;
}

export interface ProjectItem {
  readonly index: string;
  readonly category: "Client" | "Personal";
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly images: {
    readonly topLeft: PortfolioImage;
    readonly bottomLeft: PortfolioImage;
    readonly right: PortfolioImage;
  };
}

export interface NavItem {
  readonly label: string;
  readonly href: string;
}

export const SITE_META = {
  name: "Jack",
  title: "Jack — 3D Creator",
  description:
    "A 3D creator driven by crafting striking and unforgettable projects across 3D modeling, rendering, motion design, branding, and web design.",
  email: "hello@jack3d.studio",
} as const;

export const NAV_ITEMS: readonly NavItem[] = [
  { label: "About", href: "#about" },
  { label: "Price", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
] as const;

/**
 * Supplied hero portrait URL from the prompt.
 * Falls back cleanly to a generated studio 3D sculpture if remote loading fails.
 */
export const HERO_PORTRAIT: PortfolioImage = {
  src: "https://shrug-person-78902957.figma.site/_components/v2/d24c01ad3a56fc65e942a1f501eb73db42d7cf9a/Rectangle_40443.81459862.png",
  fallbackSrc: "/images/about-object.jpg",
  alt: "Portrait of Jack, 3D creator",
};

/**
 * Marquee showcase items: 21 slots total (11 in row one, 10 in row two).
 * NOTE: The reference brief's 21 remote image URLs were not provided in the request.
 * Local generated 3D renders fill every slot cleanly and can be swapped 1:1 with remote URLs here.
 */
const LOCAL_SHOWCASE_POOL: readonly PortfolioImage[] = [
  {
    src: "/images/project-nextlevel-main.jpg",
    fallbackSrc: "/images/project-nextlevel-main.jpg",
    alt: "Futuristic dark glass monolith encircled by floating chrome rings",
  },
  {
    src: "/images/about-object.jpg",
    fallbackSrc: "/images/about-object.jpg",
    alt: "Twisted brushed-chrome and frosted-glass 3D torus knot",
  },
  {
    src: "/images/project-aura-main.jpg",
    fallbackSrc: "/images/project-aura-main.jpg",
    alt: "Minimalist frosted-glass vessel and glowing alabaster sphere",
  },
  {
    src: "/images/about-moon.jpg",
    fallbackSrc: "/images/about-moon.jpg",
    alt: "Sculpted matte pale-gray 3D cratered moon sphere",
  },
  {
    src: "/images/project-solaris-main.jpg",
    fallbackSrc: "/images/project-solaris-main.jpg",
    alt: "Dark eclipse sphere surrounded by metallic gold and silver orbital rings",
  },
  {
    src: "/images/about-lego.jpg",
    fallbackSrc: "/images/about-lego.jpg",
    alt: "Interlocking silver, titanium, and smoked-glass 3D geometric blocks",
  },
  {
    src: "/images/about-group.jpg",
    fallbackSrc: "/images/about-group.jpg",
    alt: "Floating cluster of matte spheres, aluminum cubes, and frosted rings",
  },
] as const;

export const MARQUEE_ROW_ONE: readonly PortfolioImage[] = Array.from(
  { length: 11 },
  (_, i) => LOCAL_SHOWCASE_POOL[i % LOCAL_SHOWCASE_POOL.length]
);

export const MARQUEE_ROW_TWO: readonly PortfolioImage[] = Array.from(
  { length: 10 },
  (_, i) => LOCAL_SHOWCASE_POOL[(i + 3) % LOCAL_SHOWCASE_POOL.length]
);

/**
 * Four decorative 3D assets positioned around the About section corners.
 * NOTE: Reference brief URLs were not included in the request; local cohesive 3D renders are used.
 */
export const ABOUT_DECOR_ASSETS = {
  moon: {
    src: "/images/about-moon.jpg",
    fallbackSrc: "/images/about-moon.jpg",
    alt: "Decorative 3D moon sculpture",
  },
  object: {
    src: "/images/about-object.jpg",
    fallbackSrc: "/images/about-object.jpg",
    alt: "Decorative abstract chrome 3D torus knot",
  },
  lego: {
    src: "/images/about-lego.jpg",
    fallbackSrc: "/images/about-lego.jpg",
    alt: "Decorative interlocking geometric 3D blocks",
  },
  group: {
    src: "/images/about-group.jpg",
    fallbackSrc: "/images/about-group.jpg",
    alt: "Decorative floating cluster of 3D shapes",
  },
} as const;

export const ABOUT_COPY =
  "With more than five years of experience in design, I focus on branding, web design, and user experience. I truly enjoy working with businesses that aim to stand out and present their best image. Let’s build something incredible together!";

export const SERVICES: readonly ServiceItem[] = [
  {
    index: "01",
    name: "3D Modeling",
    description:
      "Detailed objects, characters, and environments for games, products, and visualizations.",
  },
  {
    index: "02",
    name: "Rendering",
    description:
      "Photorealistic renders with custom lighting, textures, and materials.",
  },
  {
    index: "03",
    name: "Motion Design",
    description:
      "Dynamic animation and motion graphics for brands and digital experiences.",
  },
  {
    index: "04",
    name: "Branding",
    description:
      "Memorable visual identities, from logos to complete brand systems.",
  },
  {
    index: "05",
    name: "Web Design",
    description:
      "Modern, conversion-focused websites with careful layout, typography, and user experience.",
  },
] as const;

/**
 * Three featured sticky scroll-stacking projects.
 * NOTE: Reference brief URLs were not included in the request; local cohesive 3D renders are used.
 */
export const PROJECTS: readonly ProjectItem[] = [
  {
    index: "01",
    category: "Client",
    title: "Nextlevel Studio",
    description:
      "Architectural monoliths, brushed alloy textures, and metallic orbital forms crafted for a next-generation creative studio launch.",
    href: "#contact",
    images: {
      topLeft: {
        src: "/images/about-lego.jpg",
        fallbackSrc: "/images/about-lego.jpg",
        alt: "Nextlevel Studio interlocking titanium and smoked-glass blocks study",
      },
      bottomLeft: {
        src: "/images/about-object.jpg",
        fallbackSrc: "/images/about-object.jpg",
        alt: "Nextlevel Studio brushed chrome torus knot study",
      },
      right: {
        src: "/images/project-nextlevel-main.jpg",
        fallbackSrc: "/images/project-nextlevel-main.jpg",
        alt: "Nextlevel Studio hero dark glass monolith with floating chrome rings",
      },
    },
  },
  {
    index: "02",
    category: "Personal",
    title: "Aura Brand Identity",
    description:
      "A tactile visual exploration pairing frosted glass vessels, alabaster warmth, and balanced studio geometry.",
    href: "#contact",
    images: {
      topLeft: {
        src: "/images/about-group.jpg",
        fallbackSrc: "/images/about-group.jpg",
        alt: "Aura Brand Identity sculptural cluster of matte shapes and glass rings",
      },
      bottomLeft: {
        src: "/images/about-moon.jpg",
        fallbackSrc: "/images/about-moon.jpg",
        alt: "Aura Brand Identity textured matte lunar sphere study",
      },
      right: {
        src: "/images/project-aura-main.jpg",
        fallbackSrc: "/images/project-aura-main.jpg",
        alt: "Aura Brand Identity frosted-glass vessel and glowing alabaster sphere",
      },
    },
  },
  {
    index: "03",
    category: "Client",
    title: "Solaris Digital",
    description:
      "Orbital metallic geometry and dark obsidian optics designed to anchor an immersive digital campaign and product reveal.",
    href: "#contact",
    images: {
      topLeft: {
        src: "/images/about-moon.jpg",
        fallbackSrc: "/images/about-moon.jpg",
        alt: "Solaris Digital high-contrast cratered sphere rim-light study",
      },
      bottomLeft: {
        src: "/images/about-object.jpg",
        fallbackSrc: "/images/about-object.jpg",
        alt: "Solaris Digital frosted glass and brushed chrome reflection study",
      },
      right: {
        src: "/images/project-solaris-main.jpg",
        fallbackSrc: "/images/project-solaris-main.jpg",
        alt: "Solaris Digital dark eclipse sphere with metallic orbital rings",
      },
    },
  },
] as const;
