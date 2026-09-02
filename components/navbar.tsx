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

  const handleNavClick = () => {
    setIsOpen(false);
  };

  return (
    <nav
      aria-label="Primary Navigation"
      className="sticky top-0 z-50 w-full border-b border-[#242424] bg-[#0A0A0A]/90 backdrop-blur-md"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-4 sm:px-8 sm:py-5 lg:px-12">
        {/* Left: Brand / Logo */}
        <a
          href="#"
          className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#F5F5F5] transition-colors duration-200 hover:text-[#8A8A8A] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] sm:text-sm"
          aria-label="Shriyansh — Return to top"
        >
          SHRIYANSH
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden items-center gap-8 md:flex lg:gap-10">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="font-mono text-xs uppercase tracking-[0.2em] text-[#8A8A8A] transition-colors duration-200 hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A]"
            >
              {item.label}
            </a>
          ))}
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
          className="animate-menu-slide border-t border-[#242424] bg-[#0A0A0A] px-6 py-6 sm:px-8 md:hidden"
        >
          <div className="flex flex-col space-y-4">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={handleNavClick}
                className="font-mono text-xs uppercase tracking-[0.25em] text-[#8A8A8A] transition-colors duration-200 hover:text-[#F5F5F5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#F5F5F5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0A] py-2"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
