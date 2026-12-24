"use client";

import { useEffect, useState, type JSX } from "react";

interface NavItem {
  readonly label: string;
  readonly href: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: "WORK", href: "#work" },
  { label: "ABOUT", href: "#about" },
  { label: "JOURNEY", href: "#journey" },
  { label: "CONTACT", href: "#contact" },
] as const;

export function Navbar(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("");
  const [isScrolled, setIsScrolled] = useState(false);

  // Close mobile menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  // Track active section and scroll state with rAF throttle
  useEffect(() => {
    if (typeof window === "undefined") return;

    const sections: Array<{ id: string; navHref: string }> = [
      { id: "about", navHref: "#about" },
      { id: "what-i-build", navHref: "#about" },
      { id: "work", navHref: "#work" },
      { id: "journey", navHref: "#journey" },
      { id: "currently-exploring", navHref: "#journey" },
      { id: "contact", navHref: "#contact" },
    ];

    const checkActive = () => {
      const scrolled = window.scrollY > 30;
      setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));

      // Near top of page (Hero) -> no section is active
      if (window.scrollY < 240) {
        setActiveSection("");
        return;
      }

      // Reached bottom of page -> activate contact
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 100
      ) {
        setActiveSection("#contact");
        return;
      }

      const scrollPosition = window.scrollY + window.innerHeight * 0.35;

      let currentActive = "";
      for (const section of sections) {
        const el = document.getElementById(section.id);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            currentActive = section.navHref;
            break;
          }
        }
      }

      if (currentActive !== activeSection) {
        setActiveSection(currentActive);
      }
    };

    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          checkActive();
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    checkActive();

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [activeSection]);

  const handleNavClick = () => {
    setIsOpen(false);
  };

  return (
    <nav
      aria-label="Primary Navigation"
      className={`sticky top-0 z-50 w-full border-b transition-[background-color,border-color,backdrop-filter] duration-300 ${
        isScrolled
          ? "border-[#242424] bg-[#0A0A0A]/95 backdrop-blur-md"
          : "border-[#242424]/60 bg-[#0A0A0A]/80 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8 sm:py-4 lg:px-12">
        {/* Left: Brand / Logo */}
        <a
          href="#"
          className="group flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#F5F5F5] transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] sm:text-sm"
          aria-label="Shriyansh — Return to top"
        >
          <span className="select-none font-mono text-[10px] text-[#242424] transition-colors duration-200 group-hover:text-[#8A8A8A]">+</span>
          <span>SHRIYANSH</span>
        </a>

        {/* Desktop Navigation Links with Active Indicator */}
        <div className="hidden items-center gap-7 md:flex lg:gap-9">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.href;
            return (
              <a
                key={item.label}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] ${
                  isActive
                    ? "text-[#F5F5F5]"
                    : "text-[#8A8A8A] hover:text-[#F5F5F5]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-1 w-1 rounded-full transition-all duration-300 ${
                    isActive
                      ? "scale-100 bg-[#F5F5F5] opacity-100 animate-pulse"
                      : "scale-50 bg-[#8A8A8A] opacity-0 group-hover:scale-75 group-hover:opacity-60"
                  }`}
                />
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center justify-center font-mono text-xs uppercase tracking-[0.2em] text-[#8A8A8A] transition-colors duration-200 hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] md:hidden"
          aria-expanded={isOpen}
          aria-controls="mobile-navigation-panel"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          <span>{isOpen ? "CLOSE" : "MENU"}</span>
        </button>
      </div>

      {/* Mobile Navigation Panel */}
      {isOpen && (
        <div
          id="mobile-navigation-panel"
          role="region"
          aria-label="Mobile Navigation Menu"
          className="animate-menu-slide border-t border-[#242424] bg-[#0A0A0A]/98 backdrop-blur-lg px-5 py-5 sm:px-8 md:hidden shadow-2xl transition-all duration-300"
        >
          <div className="flex flex-col space-y-4">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.href;
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={handleNavClick}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex items-center justify-between py-2 font-mono text-xs uppercase tracking-[0.25em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] ${
                    isActive
                      ? "text-[#F5F5F5]"
                      : "text-[#8A8A8A] hover:text-[#F5F5F5]"
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#F5F5F5]"
                    />
                  )}
                </a>
              );
            })}
          </div>
        </div>
      )}
    </nav>
  );
}
