"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useSmoothScroll } from "@/components/ui/SmoothScrollProvider";
import { useFloraTheme } from "@/components/ui/ThemeProvider";
import { EASE_CINEMATIC } from "@/animations/transitions";

const NAV_ITEMS = [
  { label: "Home", href: "#home" },
  { label: "Philosophy", href: "#philosophy" },
  { label: "The Language", href: "#language" },
  { label: "The Garden", href: "#garden" },
  { label: "The Seasons", href: "#seasons" },
];

export const Navbar: React.FC = () => {
  const { scrollTo } = useSmoothScroll();
  const { isNocturnal, toggleMode } = useFloraTheme();
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ids = NAV_ITEMS.map((item) => item.href.replace("#", ""));
    const observers: IntersectionObserver[] = [];

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveId(id);
            }
          });
        },
        { rootMargin: "-40% 0px -45% 0px" }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const handleNavigate = (href: string) => {
    setMenuOpen(false);
    scrollTo(href);
  };

  return (
    <>
      {/* Navigation bar uses Deep Forest (#263D30) in Nature's Essence mode */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 border-b border-[#D4AE5E]/20 transition-all duration-500 backdrop-blur-md ${
          scrolled ? "py-3.5 shadow-md" : "py-4"
        }`}
        style={{ backgroundColor: "var(--nav-bg)" }}
      >
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex max-w-[1400px] items-center justify-between px-6 sm:px-10 lg:px-14"
        >
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavigate("#home");
            }}
            aria-label="Flora home"
            className="flex h-10 items-center transition-opacity hover:opacity-80 sm:h-11"
          >
            <Image
              src="/flora-logo.webp"
              alt="Flora - The Language of Flowers"
              width={2172}
              height={724}
              priority
              className="h-10 w-auto object-contain sm:h-11"
            />
          </a>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-7 md:flex lg:gap-9">
            <ul className="flex items-center gap-7 lg:gap-9">
              {NAV_ITEMS.map((item) => {
                const id = item.href.replace("#", "");
                const isActive = activeId === id;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigate(item.href);
                      }}
                      aria-current={isActive ? "page" : undefined}
                      className={`label-micro relative py-1 transition-colors duration-300 ${
                        isActive
                          ? "text-[var(--nav-text)]"
                          : "text-[var(--nav-text-muted)] hover:text-[var(--nav-text)]"
                      }`}
                    >
                      {item.label}
                      <span
                        className={`absolute bottom-0 left-0 h-px bg-[#D4AE5E] transition-all duration-300 ${
                          isActive ? "w-full opacity-100" : "w-0 opacity-0"
                        }`}
                      />
                    </a>
                  </li>
                );
              })}
            </ul>

            {/* Nature's Essence / Nocturne Atmosphere Toggle */}
            <button
              type="button"
              onClick={toggleMode}
              aria-label={
                isNocturnal
                  ? "Switch to Nature's Essence daylight palette"
                  : "Switch to Nocturnal Obsidian palette"
              }
              className="inline-flex items-center gap-2 rounded-full border border-[#D4AE5E]/40 bg-[#596B45]/45 px-3.5 py-1.5 text-[10px] tracking-[0.2em] text-[#D6C6A9] uppercase transition-all hover:border-[#D4AE5E] hover:bg-[#596B45]"
            >
              {isNocturnal ? (
                <>
                  <Sun className="h-3 w-3 text-[#D4AE5E]" aria-hidden="true" />
                  <span>Essence</span>
                </>
              ) : (
                <>
                  <Moon className="h-3 w-3 text-[#D4AE5E]" aria-hidden="true" />
                  <span>Nocturne</span>
                </>
              )}
            </button>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={toggleMode}
              aria-label={
                isNocturnal
                  ? "Switch to Nature's Essence palette"
                  : "Switch to Nocturnal palette"
              }
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AE5E]/35 bg-[#596B45]/40 text-[#D6C6A9]"
            >
              {isNocturnal ? (
                <Sun className="h-4 w-4 text-[#D4AE5E]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[#D4AE5E]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AE5E]/35 bg-[#596B45]/40 text-[#D6C6A9]"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Fullscreen Editorial Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_CINEMATIC }}
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#263D30]/98 px-8 py-8 text-[#D6C6A9] backdrop-blur-xl md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation"
          >
            <div className="flex items-center justify-between">
              <span className="font-editorial text-xl tracking-[0.28em] text-[#D6C6A9]">
                FLORA
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#D4AE5E]/40 text-[#D6C6A9]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <ul className="flex flex-col gap-7">
              {NAV_ITEMS.map((item, idx) => (
                <motion.li
                  key={item.href}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.08 * idx,
                    ease: EASE_CINEMATIC,
                  }}
                >
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate(item.href);
                    }}
                    className="font-editorial text-4xl font-light tracking-wide text-[#D6C6A9] transition-colors hover:text-[#D4AE5E]"
                  >
                    <span className="mr-4 text-sm tracking-[0.25em] text-[#D4AE5E]">
                      0{idx + 1}
                    </span>
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>

            <p className="label-micro text-[#D6C6A9]">
              Earth · Forest · Botanical · Bloom
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
