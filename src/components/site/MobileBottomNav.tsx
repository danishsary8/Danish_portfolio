import { useEffect, useRef, useState } from "react";

interface MobileBottomNavProps {
  activeSection?: string;
}

// Text tabs (owner: words, not icons). The row scrolls sideways; the current
// section is a dark ink pill and is kept in view.
const ITEMS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Work" },
  { id: "education", label: "Study" },
  { id: "contact", label: "Contact" },
];

export function MobileBottomNav({ activeSection }: MobileBottomNavProps) {
  const [visible, setVisible] = useState(true);
  const rowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Top tab bar: shown on the first screen (above the name + theme toggle),
    // hides while reading downward, comes back on a small scroll up.
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const d = y - last;
      if (y < 120) setVisible(true);
      else if (d < -6) setVisible(true);
      else if (d > 6) setVisible(false);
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
    const row = rowRef.current;
    const tab = row?.querySelector<HTMLElement>(`[data-id="${activeSection}"]`);
    if (!row || !tab) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left, behavior: "smooth" });
  }, [activeSection]);

  return (
    <nav
      aria-label="Mobile Navigation"
      className={`fixed inset-x-3 top-[calc(10px+env(safe-area-inset-top,0px))] z-40 flex justify-center md:hidden transition-[transform,opacity] duration-300 ease-[var(--ease-out)] ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-[calc(100%+16px)] opacity-0"
      }`}
    >
      <div
        ref={rowRef}
        className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-[var(--edge)] bg-surface-1/90 p-1 shadow-float ring-1 ring-black/5 backdrop-blur-xl [scrollbar-width:none] dark:ring-white/5 [&::-webkit-scrollbar]:hidden"
      >
        {ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <a
              key={item.id}
              data-id={item.id}
              href={`#${item.id}`}
              aria-current={isActive ? "page" : undefined}
              className={`flex min-h-[40px] shrink-0 select-none items-center rounded-full px-3 text-[13px] font-semibold transition-colors duration-200 active:scale-95 ${
                isActive ? "bg-fg text-bg" : "text-fg-muted hover:text-fg"
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
