import { useEffect, useRef, useState, useMemo } from "react";
import { SiGithub } from "react-icons/si";
import { useTheme } from "@/lib/use-theme";

interface AnimatedGithubIconProps {
  className?: string;
  dark?: boolean;
  "aria-hidden"?: boolean | "true" | "false";
}

export function AnimatedGithubIcon({
  className,
  dark: propDark,
  "aria-hidden": ariaHidden = true,
}: AnimatedGithubIconProps) {
  const [animation, setAnimation] = useState<typeof import("./github-animation") | null>(null);
  const [inView, setInView] = useState(false);
  const probe = useRef<HTMLSpanElement>(null);
  const { dark: contextDark } = useTheme();
  const isDark = propDark !== undefined ? propDark : contextDark;

  // Performance: the Lottie loop repaints its SVG on every frame, forever. It only runs while
  // the icon is on screen (and never under reduced motion); otherwise the static mark shows.
  useEffect(() => {
    const el = probe.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((entries) =>
      setInView(entries.some((e) => e.isIntersecting)),
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || animation) return;
    let active = true;
    import("./github-animation")
      .then((mod) => {
        if (active) {
          setAnimation(mod);
        }
      })
      .catch(() => {
        /* Fallback remains active */
      });
    return () => {
      active = false;
    };
  }, [inView, animation]);

  const githubLottieData = animation?.data;

  // Adapt the Lottie fill color according to theme
  // In dark theme: bright white [1, 1, 1, 1]
  // In light theme: rich dark [0.07, 0.07, 0.07, 1]
  const animationData = useMemo(() => {
    if (!githubLottieData) return null;
    try {
      const cloned = JSON.parse(JSON.stringify(githubLottieData));
      const targetColor = isDark ? [1, 1, 1, 1] : [0.07, 0.07, 0.07, 1];
      if (
        cloned?.layers?.[0]?.shapes?.[0]?.it?.[1]?.c?.k &&
        Array.isArray(cloned.layers[0].shapes[0].it[1].c.k)
      ) {
        cloned.layers[0].shapes[0].it[1].c.k = targetColor;
      }
      return cloned;
    } catch {
      return githubLottieData;
    }
  }, [isDark, githubLottieData]);

  const Lottie = animation?.LottieLight;
  const live = Boolean(Lottie && inView);

  // One stable wrapper, so the observer keeps watching the same element when the icon swaps.
  return (
    <span
      ref={probe}
      className={`inline-flex items-center justify-center pointer-events-none ${
        live ? `animated-github-lottie ${className || "h-5 w-5"}` : ""
      }`}
      aria-hidden={ariaHidden}
    >
      {live && Lottie ? (
        <Lottie
          src={animationData}
          loop={true}
          autoplay={true}
          style={{ width: "100%", height: "100%" }}
          rendererSettings={{ preserveAspectRatio: "xMidYMid meet" }}
        />
      ) : (
        <SiGithub className={className} aria-hidden={ariaHidden} />
      )}
    </span>
  );
}
