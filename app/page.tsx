import type { JSX } from "react";
import { AboutSection } from "@/components/portfolio/about-section";
import { HeroSection } from "@/components/portfolio/hero-section";
import { ImageMarqueeSection } from "@/components/portfolio/image-marquee-section";
import { MotionProvider } from "@/components/portfolio/motion-provider";
import { ProjectsSection } from "@/components/portfolio/projects-section";
import { ServicesSection } from "@/components/portfolio/services-section";
import { SiteFooter } from "@/components/portfolio/site-footer";

export default function Home(): JSX.Element {
  return (
    <MotionProvider>
      <main className="relative w-full overflow-x-clip bg-[#0C0C0C] text-[#D7E2EA]">
        <HeroSection />
        <ImageMarqueeSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
      </main>
      <SiteFooter />
    </MotionProvider>
  );
}
