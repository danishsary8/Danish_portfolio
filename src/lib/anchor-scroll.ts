/**
 * In-page links (#about, #experience…) scroll smoothly, but a long smooth scroll has to play the
 * whole project deck on the way (pinned cards, scroll-driven animations), which feels slow.
 * For long trips we jump most of the way instantly and only glide the last stretch.
 */
export function installAnchorScroll(navOffset = 88) {
  const onClick = (e: MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
    if (!a) return;
    const id = a.getAttribute("href")!.slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    e.preventDefault();
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navOffset);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dist = top - window.scrollY;
    const glide = window.innerHeight * 0.6;
    if (!reduce && Math.abs(dist) > window.innerHeight * 1.5) {
      window.scrollTo({
        top: top - Math.sign(dist) * glide,
        behavior: "instant" as ScrollBehavior,
      });
    }
    window.scrollTo({ top, behavior: reduce ? ("instant" as ScrollBehavior) : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}
