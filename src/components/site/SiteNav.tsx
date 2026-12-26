import { useEffect, useRef, useState } from "react";
import { FileText, Menu, Moon, Sun, X } from "lucide-react";
import { NAV_LINKS, PROFILE } from "@/content/portfolio";
import { CV_HREF, getCvLinkProps } from "@/lib/cv-link";
import { useTheme } from "@/lib/use-theme";
import { PillNav } from "@/components/ui/PillNav";
import { SlingButton } from "@/components/ui/SlingButton";
import { installAnchorScroll } from "@/lib/anchor-scroll";

const SECTION_IDS = NAV_LINKS.map((l) => l.href.slice(1));

function useActiveSection() {
  const [active, setActive] = useState<string>("");

  // Long in-page jumps skip most of the distance instantly, then glide (no slow trip through the deck).
  useEffect(() => installAnchorScroll(), []);

  useEffect(() => {
    const allIds = ["home", ...SECTION_IDS];
    const els = allIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (!els.length || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            if (e.target.id === "home") {
              setActive("");
            } else {
              setActive(e.target.id);
            }
          }
        }
      },
      { rootMargin: "-30% 0px -50% 0px" },
    );

    els.forEach((el) => io.observe(el));

    const aboutEl = document.getElementById("about");
    let raf = 0;
    const checkTop = () => {
      raf = 0;
      if (aboutEl) {
        if (aboutEl.getBoundingClientRect().top > window.innerHeight * 0.45) {
          setActive("");
        }
      } else if (window.scrollY < 200) {
        setActive("");
      }
    };
    const handleScroll = () => {
      if (!raf) raf = requestAnimationFrame(checkTop);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    checkTop();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", handleScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return active;
}

export function SiteNav() {
  const { dark, toggle } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const active = useActiveSection();
  const menuButton = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  // Single rAF-throttled scroll handler for both header tint and mobile hide-on-scroll.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      const d = y - last;
      if (y < 80) setHidden(false);
      else if (d > 6) setHidden(true);
      else if (d < -6) setHidden(false);
      if (Math.abs(d) > 6) last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  useEffect(() => {
    if (hidden) setMenuOpen(false);
  }, [hidden]);

  useEffect(() => {
    if (!menuOpen) return;
    const desktop = window.matchMedia("(min-width: 48rem)");
    const closeMenu = () => setMenuOpen(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      closeMenu();
      menuButton.current?.focus();
    };
    desktop.addEventListener("change", closeMenu);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const themeLabel = dark ? "Switch to light theme" : "Switch to dark theme";

  const navItems = NAV_LINKS.map((link) => ({
    label: link.label,
    href: link.href,
  }));

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 px-5 py-3 sm:px-6 sm:py-3.5 md:px-4 lg:px-8 transition-[background-color,border-color,box-shadow,transform] duration-200 max-md:duration-300 pointer-events-none ${
          scrolled
            ? "bg-bg/85 backdrop-blur-md border-b border-line/40 shadow-xs"
            : "bg-transparent"
        } ${hidden && !menuOpen ? "max-md:-translate-y-full" : ""}`}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex max-w-[1240px] items-center justify-between md:gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr] pointer-events-auto"
        >
          {/* Left: "DANISH" wordmark (owner request), with a crisp letterpress shadow. */}
          <div className="flex items-center justify-start">
            <a
              href="#home"
              aria-label={`${PROFILE.name}, back to top`}
              title={PROFILE.name}
              className="inline-flex items-center py-1.5 transition-opacity hover:opacity-80 select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-focus rounded-sm"
            >
              <span
                aria-hidden="true"
                className="font-poster text-[22px] font-extrabold leading-none tracking-[-0.03em] text-fg md:hidden"
              >
                <span className="text-gold">SARY</span> DANISH
              </span>
              <span
                aria-hidden="true"
                className="nav-wordmark max-md:hidden font-poster text-[17px] font-extrabold uppercase leading-none tracking-[0.14em] sm:text-[18px]"
              >
                {PROFILE.shortName}
              </span>
            </a>
          </div>

          {/* Center: Dedicated Floating Pill Navigation Capsule */}
          <div className="hidden md:flex justify-center md:max-lg:[&_.pill-nav\_\_item]:!px-1.5 md:max-lg:[&_.pill-nav]:!text-[11px]">
            <PillNav
              items={navItems}
              activeHref={active ? `#${active}` : ""}
              layout="joined"
              surface="glass"
              itemStyle="default"
              hoverEffect="fill"
              indicator="underline"
              collapse="never"
              ariaLabel="Sections"
              theme="auto"
              highlightColor="var(--gold)"
              highlightTextColor="var(--nav-pill-ink)"
              className={`transition-all duration-300 shadow-float ${scrolled ? "scale-[0.99] ring-1 ring-line/30" : ""}`}
            />
          </div>

          {/* Right: Download CV & SlingButton Theme Toggle */}
          <div className="flex items-center justify-end gap-2.5 sm:gap-3 md:gap-1.5 lg:gap-3">
            {/* Download CV Pill Button - Desktop Only */}
            {CV_HREF ? (
              <div className="hidden md:block">
                <a
                  href={CV_HREF}
                  {...getCvLinkProps()}
                  className="ios-glass-pill ios-glass-pill-interactive cursor-target group inline-flex h-9 sm:h-10 items-center justify-center gap-1.5 whitespace-nowrap px-3.5 md:px-3 lg:px-4 text-[12.5px] sm:text-[13px] font-semibold text-fg tracking-tight select-none press shadow-2xs"
                  aria-label="Download CV"
                >
                  <FileText
                    className="h-3.5 w-3.5 text-fg-subtle transition-colors duration-150 group-hover:text-gold"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>Download CV</span>
                </a>
              </div>
            ) : null}

            {/* Phones: sun / moon switch + section menu (owner sample). */}
            <button
              type="button"
              onClick={toggle}
              aria-label={dark ? "Light mode (dark mode is on)" : "Dark mode (light mode is on)"}
              className="relative flex h-10 items-center gap-1 rounded-full border border-line bg-surface-1/80 p-1 shadow-xs md:hidden"
            >
              <span className="grid h-8 w-9 place-items-center rounded-full bg-surface-2 text-fg shadow-sm dark:bg-transparent dark:text-fg-subtle dark:shadow-none">
                <Sun className="h-4.5 w-4.5" strokeWidth={2} aria-hidden="true" />
              </span>
              <span className="grid h-8 w-9 place-items-center rounded-full text-fg-subtle dark:bg-surface-2 dark:text-fg dark:shadow-sm">
                <Moon className="h-4.5 w-4.5" strokeWidth={2} aria-hidden="true" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              ref={menuButton}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="grid h-11 w-11 place-items-center rounded-full text-fg md:hidden"
            >
              {menuOpen ? (
                <X className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
              ) : (
                <Menu className="h-7 w-7" strokeWidth={2} aria-hidden="true" />
              )}
            </button>

            {/* ReactBits SlingButton Theme Toggle */}
            <div className="hidden md:block">
              <SlingButton
                onSend={toggle}
                ariaLabel={themeLabel}
                size={38}
                strokeWidth={2}
                padColor="var(--sl-c-pad)"
                iconColor="var(--sl-c-icon)"
                accentColor="var(--gold)"
                wellColor="var(--sl-c-well)"
                bandColor="var(--sl-c-band)"
                shadow="var(--sl-c-shadow)"
                flight={70}
                particles={8}
                className="group"
              >
                {/* Both icons render; CSS picks one from the `dark` class so the first paint is right. */}
                <Sun
                  className="hidden h-4.5 w-4.5 text-fg transition-transform duration-300 group-hover:rotate-12 group-hover:text-gold dark:block"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <Moon
                  className="h-4.5 w-4.5 text-fg transition-transform duration-300 group-hover:rotate-12 group-hover:text-gold dark:hidden"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </SlingButton>
            </div>
          </div>
        </nav>
        {menuOpen ? (
          <div
            id="mobile-menu"
            className="pointer-events-auto mt-2 rounded-[24px] border border-line bg-surface-2 p-2 shadow-float md:hidden"
          >
            <ul>
              {NAV_LINKS.map((link) => {
                const on = active === link.href.slice(1);
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      aria-current={on ? "page" : undefined}
                      className={`flex min-h-12 items-center justify-between rounded-2xl px-4 text-[16px] font-semibold text-fg ${on ? "bg-surface-1" : ""}`}
                    >
                      {link.label}
                      {on ? (
                        <span className="text-[12.5px] font-medium text-fg-subtle">
                          you're here
                        </span>
                      ) : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </header>
    </>
  );
}

export default SiteNav;
