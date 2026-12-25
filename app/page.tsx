import type { JSX } from "react";
import { AboutSection } from "@/components/portfolio/about-section";
import { ContactSection } from "@/components/portfolio/contact-section";
import { CurrentlyExploringSection } from "@/components/portfolio/currently-exploring-section";
import { HeroSection } from "@/components/portfolio/hero-section";
import { JourneySection } from "@/components/portfolio/journey-section";
import { MotionProvider } from "@/components/portfolio/motion-provider";
import { SelectedWorkSection } from "@/components/portfolio/selected-work-section";
import { TaglineMarqueeSection } from "@/components/portfolio/tagline-marquee-section";
import { WhatIBuildSection } from "@/components/portfolio/what-i-build-section";
import { getWeatherMonitoringMedia } from "@/lib/project-media";

export default function Home(): JSX.Element {
  const weatherMedia = getWeatherMonitoringMedia();

  return (
    <MotionProvider>
      <main className="relative w-full overflow-x-clip bg-[#0C0C0C] text-[#D7E2EA]">
        <HeroSection />
        <AboutSection />
        <WhatIBuildSection />
        <SelectedWorkSection weatherMedia={weatherMedia} />
        <TaglineMarqueeSection />
        <JourneySection />
        <CurrentlyExploringSection />
        <ContactSection />

      </main>
    </MotionProvider>
  );
}
