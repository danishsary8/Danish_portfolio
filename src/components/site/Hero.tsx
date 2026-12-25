import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { ArrowRight, FileText, GraduationCap, Mail } from "lucide-react";
import { AnimatedGithubIcon } from "@/components/ui/AnimatedGithubIcon";
import { PROFILE } from "@/content/portfolio";
import { CV_HREF, getCvLinkProps } from "@/lib/cv-link";
import { ASSETS } from "@/lib/assets";
import { useLocalTime } from "@/lib/use-local-time";
import { useTheme } from "@/lib/use-theme";
import { SplitFlapText } from "@/components/ui/SplitFlapText";
import ShinyText from "@/components/ui/ShinyText";
import LogoLoop from "@/components/ui/LogoLoop";
import { SkillIcon, themedSkillColor } from "./SkillIcon";
import { ProfileModal } from "./ProfileModal";
import { PortraitCard } from "./PortraitCard";

// Main core stack only, from the CV.
const CORE_STACK = [
  "React",
  "JavaScript",
  "TypeScript",
  "Laravel",
  "PHP",
  "PostgreSQL",
  "Tailwind CSS",
  "Docker",
] as const;
const CORE_LOGOS = CORE_STACK.map((tech) => ({ title: tech }));

const FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

const brandColor = themedSkillColor;

// Official full-colour logos (Devicon, MIT), pinned for stable rendering.
const DEVICON = "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons";
const LOGOS: Record<string, { src: string; invertInDark?: boolean }> = {
  React: { src: `${DEVICON}/react/react-original.svg` },
  JavaScript: { src: `${DEVICON}/javascript/javascript-original.svg` },
  Laravel: { src: `${DEVICON}/laravel/laravel-original.svg` },
  PHP: { src: `${DEVICON}/php/php-original.svg` },
  PostgreSQL: { src: `${DEVICON}/postgresql/postgresql-original.svg` },
  "Tailwind CSS": { src: `${DEVICON}/tailwindcss/tailwindcss-original.svg` },
  Docker: { src: `${DEVICON}/docker/docker-original.svg` },
};

function StackChip({ tech }: { tech: string }) {
  const logo = LOGOS[tech];
  return (
    <span
      className="skeuo-key squircle [--r:7px] inline-flex h-8 items-center gap-2 whitespace-nowrap pl-2.5 pr-3 text-[12.5px] font-medium leading-none text-fg transition-[color,border-color,background-color] duration-150 hover:border-[color-mix(in_oklab,var(--brand)_45%,transparent)] hover:bg-[color-mix(in_oklab,var(--brand)_8%,var(--surface-2))] hover:text-fg"
      style={{ "--brand": brandColor(tech) } as CSSProperties}
    >
      {logo ? (
        <img
          fetchPriority="low"
          src={logo.src}
          alt=""
          width={16}
          height={16}
          decoding="async"
          draggable={false}
          // Inline size beats LogoLoop's `.logoloop__item img { height: row }` rule.
          style={{ width: 16, height: 16 }}
          className={`shrink-0 object-contain ${logo.invertInDark ? "dark:invert" : ""}`}
        />
      ) : (
        <SkillIcon name={tech} className="h-4 w-4 shrink-0" style={{ color: "var(--brand)" }} />
      )}
      {tech}
    </span>
  );
}

function scrollToHash(e: MouseEvent<HTMLAnchorElement>, hash: string) {
  const el = document.getElementById(hash.slice(1));
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: "smooth" });
}

export function Hero() {
  const time = useLocalTime(PROFILE.timezone, { seconds: true });
  const { dark } = useTheme();
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsProfileModalOpen(true);
    window.addEventListener("open-photo-modal", handleOpen);
    return () => window.removeEventListener("open-photo-modal", handleOpen);
  }, []);

  return (
    <section id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="hero-glow absolute inset-x-0 top-0 -z-10 h-full pointer-events-none opacity-100"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 pointer-events-none opacity-[0.28] dark:opacity-[0.16] [background-image:radial-gradient(var(--fg-subtle)_0.75px,transparent_0.75px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_42%,#000_45%,transparent_100%)]"
      />

      <div className="mx-auto w-full max-w-[1120px] px-5 pt-[104px] max-md:!pt-[92px] pb-14 sm:px-6 sm:pt-[104px] sm:pb-16 lg:py-0">
        <div className="grid grid-cols-1 items-center gap-10 sm:gap-12 lg:min-h-[100dvh] lg:content-center lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-10 lg:pb-10 lg:pt-[86px] xl:grid-cols-[minmax(0,1fr)_285px] xl:gap-12 min-[90rem]:grid-cols-[minmax(0,1fr)_290px] min-[90rem]:gap-14">
          {/* Left column */}
          <div className="min-w-0">
            <div className="max-md:relative max-md:-mx-3 max-md:rounded-[28px] max-md:border max-md:border-gold/20 max-md:bg-surface-2/40 max-md:px-3 max-md:pb-6 max-md:pt-5 max-md:shadow-[var(--elev-1)]">
              {/* Phones: photo left, name + status beside it (owner sample). */}
              <div className="max-md:mb-6 max-md:flex max-md:items-center max-md:gap-4">
                <span className="enter relative shrink-0 md:hidden">
                  <img
                    fetchPriority="high"
                    src={ASSETS.profile.photo}
                    alt=""
                    width={96}
                    height={96}
                    className="h-[88px] w-[88px] max-[379px]:h-[76px] max-[379px]:w-[76px] rounded-full object-cover object-[50%_62%] ring-4 ring-white/90 shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_10px_26px_-8px_rgba(56,148,255,0.55)]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0.5 right-0.5 h-5 w-5 rounded-full border-[3px] border-white bg-[#34C759] dark:border-surface-2"
                  />
                </span>
                <div className="flex min-w-0 flex-col">
                  {/* Status + Phnom Penh time (split-flap telemetry) - placed cleanly above name */}
                  <div
                    className="enter mb-3 sm:mb-4.5 flex items-center gap-2.5 sm:gap-3 max-md:order-2 max-md:mb-0 max-md:mt-2.5"
                    style={step(0)}
                  >
                    <img
                      fetchPriority="high"
                      src={ASSETS.profile.photo}
                      alt=""
                      width={40}
                      height={40}
                      className="h-9 w-9 sm:h-10 sm:w-10 shrink-0 rounded-full object-cover object-[50%_45%] ring-1 ring-[var(--edge)] max-md:hidden lg:hidden"
                    />
                    <div className="inline-flex max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 glass-pill rounded-full min-h-8 py-1.5 px-3.5 text-[12px] leading-none select-none max-md:!min-h-0 max-md:!border-0 max-md:!bg-none max-md:!bg-transparent max-md:!p-0 max-md:!shadow-none max-md:!backdrop-blur-none max-md:!flex-col max-md:!items-start max-md:!gap-y-1.5 max-md:text-[13.5px] max-[379px]:!text-[12.5px]">
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden="true" className="relative flex h-1.5 w-1.5 shrink-0">
                          <span className="absolute inset-0 rounded-full bg-gold max-md:bg-[#34C759] opacity-60 motion-safe:animate-ping motion-safe:[animation-duration:2.6s] motion-safe:[animation-iteration-count:3]" />
                          <span className="relative h-1.5 w-1.5 rounded-full bg-gold max-md:bg-[#34C759]" />
                        </span>
                        <span className="font-medium text-fg">
                          <span className="max-md:hidden">Available for Full-time Work</span>
                          <span className="md:hidden">Looking for full-time work</span>
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden h-3 w-px bg-line-strong md:block"
                      />
                      <span className="font-medium text-fg-muted max-md:pl-3.5">
                        {PROFILE.location.split(",")[0]}
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden h-3 w-px bg-line-strong sm:block"
                      />
                      <span className="hidden sm:inline-flex items-center gap-1.5 text-fg-muted">
                        <SplitFlapText
                          text={time ?? "--:--:--"}
                          padTo={8}
                          charset="0123456789"
                          intro={false}
                          loop={false}
                          tileStyle="minimal"
                          tileColor="transparent"
                          textColor="var(--fg)"
                          fontSize={11.5}
                          gap={0}
                          tileRadius={0}
                          flipsPerChar={1}
                          flipDuration={0.06}
                          stagger={0}
                          glare={0}
                          depth={0}
                          className="hero-clock skeuo-well rounded-[5px] px-1 py-0.5"
                          style={{
                            fontFamily: "var(--font-sans)",
                            fontWeight: 500,
                            letterSpacing: 0,
                          }}
                        />
                        <span className="font-mono text-[11.5px] text-fg-subtle">
                          {PROFILE.timezoneLabel}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Big Name: commanding architectural scale with gold split accent */}
                  <h1
                    id="hero-title"
                    aria-label="Sary Danish"
                    className="max-md:order-1 max-md:!text-[clamp(26px,7.6vw,32px)] uppercase whitespace-nowrap text-[clamp(32px,8.6vw,52px)] sm:text-[62px] lg:text-[68px] xl:text-[74px] font-bold tracking-[-0.038em] leading-[1.04] select-none"
                  >
                    <span className="enter inline-block text-gold" style={step(1)}>
                      <ShinyText
                        text="Sary"
                        color={dark ? "#c9973a" : "#b0822d"}
                        shineColor={dark ? "#f7e3b2" : "#f5dfa0"}
                        speed={4.5}
                        delay={1.5}
                        shineWidth={35}
                        easing="smooth"
                        trigger="loop"
                        pauseOnHover
                      />
                    </span>{" "}
                    <span className="enter inline-block text-fg" style={step(1.3)}>
                      Danish
                    </span>
                  </h1>
                </div>
              </div>

              {/* Role & Academic degree subtitle */}
              <div className="enter mt-4 max-md:mt-0 sm:mt-4" style={step(2)}>
                <p className="text-[20px] sm:text-[25px] font-semibold leading-[1.2] tracking-[-0.025em] text-fg">
                  Junior Full-Stack Developer
                </p>
                <div className="mt-2 max-md:mt-3.5">
                  <span className="inline-flex items-center gap-2 rounded-lg border border-gold/30 bg-gold/[0.08] px-2.5 py-1 text-[13.5px] sm:text-[14.5px] font-medium text-fg">
                    <GraduationCap
                      aria-hidden="true"
                      strokeWidth={1.9}
                      className="h-4 w-4 text-gold shrink-0"
                    />
                    <span>4th-year Software Development student</span>
                  </span>
                </div>
              </div>

              {/* Pitch: fluid editorial typography with balanced optical ragging */}
              <div
                className="enter mt-5 max-md:mt-6 sm:mt-4.5 max-w-[32em] lg:max-w-[38em]"
                style={step(3)}
              >
                <p className="text-[16px] sm:text-[19px] font-medium leading-[1.45] tracking-[-0.015em] text-fg text-balance">
                  Hands-on experience building reliable{" "}
                  <span className="whitespace-nowrap font-semibold">full-stack</span> web apps that
                  solve <span className="whitespace-nowrap font-semibold">real-world</span>{" "}
                  problems&nbsp;— from idea to working software.
                </p>
              </div>
            </div>

            {/* CTAs as physical keys */}
            <div
              className="enter mt-7 sm:mt-6 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
              style={step(4)}
            >
              <a
                href={`mailto:${PROFILE.email}`}
                className={`btn-apple skeuo-key-ink group col-span-2 max-md:!border-transparent max-md:!bg-[linear-gradient(90deg,#4cc3ff_0%,#3b6fe0_50%,#25185f_100%)] max-md:!text-white max-md:!shadow-[0_10px_24px_-10px_rgba(59,111,224,0.8)] inline-flex h-12 sm:h-11 text-[15px] items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 sm:px-6 sm:text-[14px] font-medium tracking-[-0.01em] select-none ${FOCUS}`}
              >
                <Mail
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="h-4 w-4 transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-px group-hover:-rotate-[10deg] motion-reduce:transition-none"
                />
                Email me
              </a>

              <a
                href="#projects"
                onClick={(e) => scrollToHash(e, "#projects")}
                className={`btn-apple skeuo-key group inline-flex h-11 sm:h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 sm:px-5 text-[13px] sm:text-[14px] font-medium tracking-[-0.01em] select-none ${FOCUS}`}
              >
                View projects
                <ArrowRight
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="h-4 w-4 transition-transform duration-300 ease-[var(--ease-out)] group-hover:translate-x-1 motion-reduce:transition-none"
                />
              </a>

              {CV_HREF ? (
                <a
                  href={CV_HREF}
                  {...getCvLinkProps()}
                  className={`btn-apple skeuo-key group inline-flex md:hidden h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-[13px] font-medium tracking-[-0.01em] select-none ${FOCUS}`}
                  aria-label="Download CV"
                >
                  <FileText
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-4 w-4 text-gold transition-transform duration-300 ease-[var(--ease-out)] group-hover:-translate-y-px motion-reduce:transition-none"
                  />
                  Download CV
                </a>
              ) : null}

              {PROFILE.github ? (
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub profile"
                  title="GitHub profile"
                  className={`btn-apple skeuo-key group col-span-2 inline-flex h-11 items-center gap-2 rounded-full text-[13.5px] font-medium max-sm:justify-self-start max-sm:!h-9 max-sm:!border-transparent max-sm:!bg-transparent max-sm:!bg-none max-sm:!px-0 max-sm:text-fg-muted max-sm:!shadow-none sm:w-11 sm:justify-center sm:px-0 ${FOCUS}`}
                >
                  <span className="inline-flex transition-transform duration-300 ease-[var(--ease-out)] group-hover:-rotate-[8deg] group-hover:scale-110 motion-reduce:transition-none">
                    <AnimatedGithubIcon
                      className="h-[18px] w-[18px] shrink-0"
                      dark={dark}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="sm:hidden font-medium underline decoration-line-strong underline-offset-4">
                    GitHub · danishsary8 ↗
                  </span>
                </a>
              ) : null}
            </div>

            {/* Core stack: React Bits LogoLoop of brand chips */}
            <div className="enter mt-9 sm:mt-8 max-w-[560px]" style={step(5.5)}>
              <div className="flex items-center gap-2 text-[13px] font-medium text-fg-subtle">
                <span>Core stack</span>
                <span aria-hidden="true" className="h-px w-10 bg-line-strong" />
              </div>
              <div className="mt-2.5">
                <LogoLoop
                  logos={CORE_LOGOS}
                  renderItem={(item: { title: string }) => <StackChip tech={item.title} />}
                  speed={24}
                  direction="left"
                  logoHeight={32}
                  gap={8}
                  hoverSpeed={6}
                  fadeOut
                  fadeOutWidth={0.045}
                  intro={false}
                  draggable
                  ariaLabel="Core stack"
                  style={{ "--logoloop-pad": "3px" } as CSSProperties}
                />
              </div>
            </div>
          </div>

          {/* Right column: editorial quote + portrait card with handwritten signature.
              Centered with the left column for optical and architectural balance. */}
          <div
            className="enter-settle flex flex-col items-center lg:items-end justify-center gap-2.5 w-full max-w-[276px] sm:max-w-[280px] mx-auto lg:mx-0"
            style={step(2)}
          >
            {/* Editorial quote and handwritten signature above the card - anchored with a subtle gold hairline */}
            <div className="w-full pr-0.5 text-left">
              <blockquote className="border-l-2 border-gold/65 pl-3 max-md:rounded-2xl max-md:border max-md:border-l-2 max-md:border-line max-md:border-l-gold/65 max-md:bg-surface-2/70 max-md:p-4 max-md:italic max-md:shadow-[var(--elev-1)] text-pretty text-fg/80 text-[11.5px] sm:text-[12px] font-normal leading-[1.45] tracking-[-0.01em]">
                <span
                  aria-hidden="true"
                  className="font-serif text-[16px] leading-none text-gold font-normal mr-1 select-none"
                >
                  “
                </span>
                I build complete web apps, from a secure API to a clean screen, and I adapt fast to
                any new technology my team uses.
                <span
                  aria-hidden="true"
                  className="font-serif text-[16px] leading-none text-gold font-normal ml-0.5 select-none"
                >
                  ”
                </span>
              </blockquote>
              <div className="-mt-0.5 flex items-center justify-end pr-0.5">
                <div className="h-6.5 w-25 shrink-0">
                  <img
                    src={ASSETS.profile.signatureTransparent}
                    alt={`Signature of ${PROFILE.name}`}
                    width={679}
                    height={298}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain dark:invert dark:brightness-150"
                  />
                </div>
              </div>
            </div>

            <PortraitCard onView={() => setIsProfileModalOpen(true)} />
          </div>
        </div>
      </div>

      <ProfileModal open={isProfileModalOpen} onOpenChange={setIsProfileModalOpen} />
    </section>
  );
}
