import {
  useEffect,
  useState,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
  useRef,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Check,
  Cpu,
  FileText,
  Github,
  Layers,
  LayoutDashboard,
  Rocket,
  Bell,
  Download,
  EllipsisVertical,
  Chrome,
  SquarePlus,
  Share,
  Compass,
  LayoutGrid,
  Briefcase,
  Tag,
  Award,
  Wallet,
  Radio,
  UserRound,
  ShieldCheck,
  ShieldAlert,
  Clock,
  Languages,
  ClipboardCheck,
  Smartphone,
  WifiOff,
  RefreshCw,
  Timer,
  Activity,
  Store,
  Search,
  KeyRound,
  MousePointerClick,
  Lock,
  Target,
  QrCode,
  Sparkles,
  Workflow,
  Wrench,
} from "lucide-react";
import {
  SiCloudflare,
  SiLaravel,
  SiPostgresql,
  SiReact,
  SiRender,
  SiResend,
  SiSupabase,
  SiFlask,
  SiRailway,
  SiVite,
  SiSqlalchemy,
  SiGoogle,
  SiExpress,
  SiNodedotjs,
  SiFirebase,
  SiNextdotjs,
  SiFlutter,
  SiDart,
  SiNetlify,
  SiGithubactions,
  SiNeon,
  SiDocker,
  SiBrevo,
  SiTailwindcss,
  SiTelegram,
  SiTypescript,
  SiVercel,
} from "react-icons/si";
import CountUp from "@/components/ui/CountUp";
import { LOOMORA_QR } from "@/assets/loomora-qr";
import { GlareHover } from "@/components/ui/GlareHover";
import type { CaseStudy, Project } from "@/content/portfolio";
import { ProjectCover } from "./ProjectCover";

/**
 * Bookly case study (inside the project dialog). Short, scannable blocks, each with its own
 * colour, in the order a recruiter reads: what it is, why, how I built it, what it does,
 * how it fits together, how it is kept safe, what went wrong, what I learned.
 */

type Icon = ComponentType<{ className?: string; style?: CSSProperties; strokeWidth?: number }>;

const FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus)]";
const EASE = [0.23, 1, 0.32, 1] as const;

// One hue per block, so the long dialog has landmarks.
const HUE = {
  overview: "#6366f1",
  built: "#0ea5e9",
  features: "#f59e0b",
  architecture: "#10b981",
  engineering: "#8b5cf6",
  challenges: "#f43f5e",
  lessons: "#eab308",
} as const;

function Rise({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, filter: "blur(4px)" }}
      whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Tinted icon tile: the block's hue at low opacity behind a solid icon. */
function Tile({ icon: I, hue, size = 36 }: { icon: Icon; hue: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="grid shrink-0 place-items-center rounded-[10px]"
      style={{
        width: size,
        height: size,
        background: `color-mix(in oklab, ${hue} 14%, transparent)`,
        boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${hue} 22%, transparent)`,
      }}
    >
      <I className="h-[18px] w-[18px]" style={{ color: hue }} strokeWidth={1.75} />
    </span>
  );
}

function Block({
  id,
  title,
  icon,
  hue,
  children,
}: {
  id: string;
  title: string;
  icon: Icon;
  hue: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="pt-2">
      <Rise className="flex items-center gap-3">
        <Tile icon={icon} hue={hue} />
        <h4
          id={id}
          className="text-[19px] font-semibold tracking-[-0.025em] text-fg sm:text-[21px]"
        >
          {title}
        </h4>
      </Rise>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/* ---------------- 1. Hero ---------------- */

function LinkKey({
  href,
  label,
  children,
  primary,
}: {
  href: string;
  label: string;
  children: ReactNode;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className={`btn-apple ${primary ? "btn-apple-primary" : "btn-apple-secondary"} group/l inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-medium ${FOCUS}`}
    >
      {children}
    </a>
  );
}

/** Icon and calm accent for each fact card, picked from its label. */
const FACT_HUES = ["#4338ca", "#047857", "#0369a1", "#b45309"];
function factLook(label: string, i: number): { icon: Icon; hue: string } {
  const l = label.toLowerCase();
  const icon: Icon = l.includes("role")
    ? UserRound
    : l.includes("status")
      ? Radio
      : l.includes("language")
        ? Languages
        : l.includes("payment")
          ? Wallet
          : l.includes("award")
            ? Award
            : l.includes("engine")
              ? Cpu
              : l.includes("platform")
                ? Smartphone
                : l.includes("exam")
                  ? ClipboardCheck
                  : l.includes("business") || l.includes("store")
                    ? Store
                    : l.includes("sign")
                      ? KeyRound
                      : l.includes("start")
                        ? Rocket
                        : l.includes("works")
                          ? WifiOff
                          : Tag;
  return { icon, hue: FACT_HUES[i % FACT_HUES.length]! };
}

function Hero({ project, cs }: { project: Project; cs: CaseStudy }) {
  const repos = project.repos ?? [{ label: "Source", url: project.githubUrl }];
  return (
    <div className="grid gap-6">
      <Rise>
        <GlareHover
          glareColor="#ffffff"
          glareOpacity={0.16}
          variant="sheen"
          borderRadius="20px"
          transitionDuration={900}
          width="100%"
          className="block w-full"
        >
          <div className="w-full overflow-hidden rounded-[20px] border border-[var(--edge)]">
            <ProjectCover project={project} hover={false} banner />
          </div>
        </GlareHover>
      </Rise>

      <Rise delay={0.05}>
        <p className="max-w-[40em] text-pretty text-[17px] leading-[1.55] text-fg">{cs.pitch}</p>
      </Rise>

      <Rise delay={0.1}>
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {cs.facts.map((f, i) => {
            const { icon: I, hue } = factLook(f.label, i);
            return (
              <div
                key={f.label}
                className="relative overflow-hidden rounded-2xl border border-[var(--edge)] bg-surface-2 p-4 shadow-[var(--elev-1)]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-[3px]"
                  style={{ background: hue }}
                />
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="grid h-7 w-7 place-items-center rounded-lg"
                    style={{
                      color: hue,
                      background: `color-mix(in oklab, ${hue} 12%, transparent)`,
                    }}
                  >
                    <I className="h-4 w-4" strokeWidth={1.75} />
                  </span>
                  <dt className="text-[12.5px] font-medium text-fg-muted">{f.label}</dt>
                </div>
                <dd className="mt-2.5 text-[15px] font-semibold leading-snug tracking-[-0.01em] text-fg">
                  {f.value}
                </dd>
              </div>
            );
          })}
        </dl>
      </Rise>

      <Rise delay={0.14}>
        <div className="flex flex-wrap gap-2">
          {project.notLive ? null : (
            <LinkKey href={project.liveUrl} label={`Open the live ${project.title} site`} primary>
              Live site
              <ArrowUpRight
                aria-hidden="true"
                strokeWidth={1.75}
                className="h-4 w-4 transition-transform duration-150 ease-[var(--ease-out)] group-hover/l:-translate-y-px group-hover/l:translate-x-px"
              />
            </LinkKey>
          )}
          {project.demoUrl ? (
            <LinkKey href={project.demoUrl} label={`Open the ${project.title} demo site`}>
              Demo site
              <ArrowUpRight aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
            </LinkKey>
          ) : null}
          {repos.map((r, i) => (
            <LinkKey
              key={r.url}
              href={r.url}
              label={
                r.label === "Team repo"
                  ? `${project.title} team repo on GitHub`
                  : i === 0 || r.label === "Source"
                    ? `${project.title} source on GitHub`
                    : `${project.title} ${r.label} source on GitHub`
              }
            >
              <Github aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
              {r.label}
            </LinkKey>
          ))}
          {project.apiDocsUrl ? (
            <LinkKey href={project.apiDocsUrl} label={`${project.title} API documentation`}>
              <FileText aria-hidden="true" strokeWidth={1.5} className="h-4 w-4" />
              API docs
            </LinkKey>
          ) : null}
        </div>
      </Rise>
    </div>
  );
}

/* ---------------- 2. Overview ---------------- */

function Overview({ cs }: { cs: CaseStudy }) {
  const rows = [
    { k: "The problem", v: cs.problem, hue: "#f43f5e" },
    { k: "What I built", v: cs.solution, hue: "#10b981" },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {rows.map((r, i) => (
        <Rise key={r.k} delay={i * 0.06}>
          <div
            className="h-full rounded-2xl border border-[var(--edge)] bg-surface-1/50 p-5"
            style={{ boxShadow: `inset 3px 0 0 ${r.hue}` }}
          >
            <p className="text-[12.5px] font-medium" style={{ color: r.hue }}>
              {r.k}
            </p>
            <p className="mt-1.5 text-pretty text-[15px] leading-[1.55] text-fg">{r.v}</p>
          </div>
        </Rise>
      ))}
    </div>
  );
}

/* ---------------- 4. Features: one synced showcase (laptop + iPhone) ---------------- */

type Screen = CaseStudy["screens"][number];
const SLIDE_MS = 4000;

/** Browser window frame around a desktop screenshot. */
function Browser({
  children,
  url,
  ratio = "1440/900",
}: {
  children: ReactNode;
  url: string;
  ratio?: string | undefined;
}) {
  return (
    <div className="w-full overflow-hidden rounded-[10px] bg-white shadow-[0_24px_48px_-18px_rgba(0,0,0,0.7)]">
      <div className="flex h-5 items-center gap-1 border-b border-black/5 bg-[#f4f4f6] px-2">
        {[0, 1, 2].map((k) => (
          <span key={k} aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-black/15" />
        ))}
        <span className="mx-auto flex items-center gap-1 font-mono text-[8px] text-black/45">
          <Lock aria-hidden="true" className="h-2 w-2" strokeWidth={2} />
          {url}
        </span>
      </div>
      <div className="relative overflow-hidden bg-white" style={{ aspectRatio: ratio }}>
        {children}
      </div>
    </div>
  );
}

/**
 * iPhone 15 Pro Max shell (430×932 screen): titanium band, black bezel, Dynamic Island, side buttons.
 */
function IPhone({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-[224px]">
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-[18%] h-[5%] w-[3px] rounded-l bg-[#6b6862]"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-[26%] h-[9%] w-[3px] rounded-l bg-[#6b6862]"
      />
      <span
        aria-hidden="true"
        className="absolute -left-[3px] top-[37%] h-[9%] w-[3px] rounded-l bg-[#6b6862]"
      />
      <span
        aria-hidden="true"
        className="absolute -right-[3px] top-[30%] h-[13%] w-[3px] rounded-r bg-[#6b6862]"
      />
      <div className="rounded-[44px] bg-[linear-gradient(145deg,#8d8a83,#4a4843_40%,#7b7872_70%,#3d3b37)] p-[3px] shadow-[0_30px_60px_-24px_rgba(0,0,0,0.6)]">
        <div className="rounded-[41px] bg-black p-[7px]">
          <div className="relative overflow-hidden rounded-[34px] bg-white [aspect-ratio:430/932]">
            {/* status bar: the app starts below it, so the Dynamic Island never covers the page */}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 z-30 flex h-[6.2%] items-center justify-between bg-white px-[9%] text-[9px] font-semibold text-[#111]"
            >
              <span className="tabular-nums">9:41</span>
              <span className="flex items-center gap-[3px]">
                <span className="flex items-end gap-[1.5px]">
                  {[3, 4.5, 6, 7.5].map((h) => (
                    <span
                      key={h}
                      className="w-[2px] rounded-[1px] bg-[#111]"
                      style={{ height: h }}
                    />
                  ))}
                </span>
                <span className="ml-[3px] h-[7px] w-[14px] rounded-[2.5px] border border-[#111]/60 p-[1px]">
                  <span className="block h-full w-[75%] rounded-[1px] bg-[#111]" />
                </span>
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 top-[6.2%] overflow-hidden">{children}</div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[1.4%] z-40 h-[3.4%] w-[32%] -translate-x-1/2 rounded-full bg-black"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Slides an image in from the side it is coming from. */
function SlideImage({ src, alt, dir, k }: { src: string; alt: string; dir: number; k: string }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence initial={false} custom={dir}>
      <motion.img
        key={k}
        src={src}
        alt={alt}
        draggable={false}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-top"
        custom={dir}
        initial={reduce ? { opacity: 0 } : { x: `${dir * 100}%` }}
        animate={reduce ? { opacity: 1 } : { x: "0%" }}
        exit={reduce ? { opacity: 0 } : { x: `${dir * -100}%` }}
        transition={{ duration: 0.55, ease: EASE }}
      />
    </AnimatePresence>
  );
}

const GROUP = {
  Customer: { label: "Customer", hue: "#4338ca", kind: "user" },
  Staff: { label: "Staff", hue: "#0f766e", kind: "work" },
  Admin: { label: "Admin", hue: "#334155", kind: "admin" },
  Patient: { label: "Patient", hue: "#0f766e", kind: "user" },
  Doctor: { label: "Doctor", hue: "#1d4ed8", kind: "work" },
  Plan: { label: "Plan", hue: "#15803d", kind: "list" },
  Focus: { label: "Focus", hue: "#c2410c", kind: "list" },
  Review: { label: "Review", hue: "#6d28d9", kind: "list" },
  Account: { label: "Account", hue: "#0369a1", kind: "user" },
  Learn: { label: "Learn", hue: "#15803d", kind: "list" },
  Exam: { label: "Exam", hue: "#b91c1c", kind: "list" },
  Practice: { label: "Practice", hue: "#b45309", kind: "list" },
  Booking: { label: "Booking", hue: "#15803d", kind: "user" },
  Owner: { label: "Owner", hue: "#1d4ed8", kind: "work" },
  Shop: { label: "Shop", hue: "#be123c", kind: "user" },
  "Back office": { label: "Back office", hue: "#334155", kind: "work" },
  Atelier: { label: "Atelier", hue: "#6d28d9", kind: "list" },
  "After you buy": { label: "After you buy", hue: "#0f766e", kind: "list" },
} as const;

const GROUP_ICON = {
  user: UserRound,
  work: Briefcase,
  admin: ShieldCheck,
  list: LayoutGrid,
} as const;

function Arrow({ dir, onClick }: { dir: -1 | 1; onClick: () => void }) {
  const I = dir < 0 ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      aria-label={dir < 0 ? "Previous screen" : "Next screen"}
      onClick={onClick}
      className={`btn-apple btn-apple-secondary absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full ${
        dir < 0 ? "left-2 sm:-left-4" : "right-2 sm:-right-4"
      } ${FOCUS}`}
    >
      <I aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
    </button>
  );
}

function Features({
  cs,
  name,
  url,
  base,
}: {
  cs: CaseStudy;
  name: string;
  url: string;
  base: string;
}) {
  const reduce = useReducedMotion();
  const screens = cs.screens;
  const [[index, dir], setState] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const go = (next: number, d: number) => setState([(next + screens.length) % screens.length, d]);

  // Autoplay only while the showcase is on screen; each time it comes into view it starts at screen 1.
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const v = !!e && e.isIntersecting;
        setInView((was) => {
          if (v && !was) setState([0, 1]);
          return v;
        });
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // One timer drives both screens, so the laptop and the phone always change together.
  useEffect(() => {
    if (reduce || paused || !inView) return;
    const t = window.setTimeout(() => go(index + 1, 1), SLIDE_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, paused, reduce, inView]);

  const s: Screen = screens[index]!;
  const g = GROUP[s.group];
  const hue: string = g.hue;
  const GI = GROUP_ICON[g.kind];

  // Phone-only apps: details and a screen list on the left, one large phone on the right.
  if (!s.desktop) {
    return (
      <Rise>
        <div
          ref={rootRef}
          role="region"
          aria-roledescription="carousel"
          aria-label={`${name} screens`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          className="grid gap-6 md:grid-cols-[minmax(0,1fr)_250px] md:items-center"
        >
          <div className="flex min-w-0 flex-col gap-5">
            <div
              className="min-w-0 border-l-[3px] pl-3.5 transition-colors duration-500"
              style={{ borderColor: hue }}
              aria-live={paused ? "polite" : "off"}
            >
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold text-white shadow-[0_6px_14px_-8px_rgba(0,0,0,0.5)]"
                  style={{ background: g.hue }}
                >
                  <GI aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                  {g.label}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-fg-subtle">
                  <span className="font-semibold text-fg">
                    {String(index + 1).padStart(2, "0")}
                  </span>{" "}
                  / {screens.length}
                </span>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={index}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -14 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <h5 className="mt-2.5 text-[21px] font-semibold tracking-[-0.02em] text-fg">
                    {s.title}
                  </h5>
                  <p className="mt-1 text-[15px] leading-[1.55] text-fg">{s.text}</p>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* every screen, grouped; click to jump */}
            <ol className="grid gap-1 sm:grid-cols-2">
              {screens.map((x, i) => {
                const active = i === index;
                const xh = GROUP[x.group].hue;
                return (
                  <li key={x.title}>
                    <button
                      type="button"
                      onClick={() => go(i, i >= index ? 1 : -1)}
                      aria-current={active ? "true" : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13.5px] transition-colors duration-150 ${active ? "bg-surface-1 font-medium text-fg" : "text-fg-muted hover:bg-surface-1/60 hover:text-fg"} ${FOCUS}`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{
                          background: active ? xh : `color-mix(in oklab, ${xh} 35%, transparent)`,
                        }}
                      />
                      {x.title}
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(index - 1, -1)}
                aria-label="Previous screen"
                className={`grid h-10 w-10 place-items-center rounded-full border border-[var(--line-strong)] bg-surface-2 text-fg transition-colors hover:bg-surface-1 ${FOCUS}`}
              >
                <ChevronLeft aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => go(index + 1, 1)}
                aria-label="Next screen"
                className={`grid h-10 w-10 place-items-center rounded-full border border-[var(--line-strong)] bg-surface-2 text-fg transition-colors hover:bg-surface-1 ${FOCUS}`}
              >
                <ChevronRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div
            className="min-w-0 rounded-[28px] p-5 transition-[background] duration-700"
            style={{
              background: `radial-gradient(90% 80% at 50% 0%, color-mix(in oklab, ${hue} 18%, ${base}), ${base})`,
            }}
          >
            <IPhone>
              <SlideImage src={s.phone} alt={`${s.title}, on a phone`} dir={dir} k={`p-${index}`} />
            </IPhone>
          </div>
        </div>
      </Rise>
    );
  }

  return (
    <Rise>
      <div
        ref={rootRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${name} screens`}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
        className="grid gap-6 md:grid-cols-[minmax(0,1fr)_190px] md:items-center lg:grid-cols-[minmax(0,1fr)_224px]"
      >
        <div className="flex min-w-0 flex-col gap-4">
          {/* details */}
          <div
            className="flex items-end justify-between gap-4 px-1"
            aria-live={paused ? "polite" : "off"}
          >
            <div
              className="min-w-0 border-l-[3px] pl-3.5 transition-colors duration-500"
              style={{ borderColor: hue }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold text-white shadow-[0_6px_14px_-8px_rgba(0,0,0,0.5)]"
                  style={{ background: g.hue }}
                >
                  <GI aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={2} />
                  {g.label} view
                </span>
                <span className="font-mono text-[12px] tabular-nums text-fg-subtle">
                  <span className="font-semibold text-fg">
                    {String(index + 1).padStart(2, "0")}
                  </span>{" "}
                  / {screens.length}
                </span>
              </div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={index}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -14 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <h5 className="mt-2.5 text-[21px] font-semibold tracking-[-0.02em] text-fg">
                    {s.title}
                  </h5>
                  <p className="mt-1 text-[15px] leading-[1.55] text-fg">{s.text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* laptop, with the arrows on its sides */}
          <div className="relative">
            <div
              className="rounded-[20px] p-[4%] transition-[background] duration-700"
              style={{
                background: `radial-gradient(90% 90% at 30% 10%, color-mix(in oklab, ${hue} 70%, ${base}), ${base})`,
              }}
            >
              <Browser url={url} ratio={cs.desktopRatio}>
                <SlideImage
                  src={s.desktop}
                  alt={`${s.title}, on a laptop`}
                  dir={dir}
                  k={`d-${index}`}
                />
              </Browser>
            </div>
            <Arrow dir={-1} onClick={() => go(index - 1, -1)} />
            <Arrow dir={1} onClick={() => go(index + 1, 1)} />
          </div>

          {/* progress: one bar per screen, coloured by who sees it */}
          <div className="flex items-center gap-1 px-1" aria-hidden="true">
            {screens.map((x, i) => {
              const hue = GROUP[x.group].hue;
              return (
                <span
                  key={x.title}
                  className="relative h-1 flex-1 overflow-hidden rounded-full"
                  style={{ background: `color-mix(in oklab, ${hue} 22%, transparent)` }}
                >
                  {i < index || (i === index && reduce) ? (
                    <span className="absolute inset-0" style={{ background: hue }} />
                  ) : i === index ? (
                    <motion.span
                      key={`${index}-${paused || !inView}`}
                      className="absolute inset-y-0 left-0"
                      style={{ background: hue }}
                      initial={{ width: paused || !inView ? "100%" : "0%" }}
                      animate={{ width: "100%" }}
                      transition={{
                        duration: paused || !inView ? 0 : SLIDE_MS / 1000,
                        ease: "linear",
                      }}
                    />
                  ) : null}
                </span>
              );
            })}
          </div>
        </div>

        {/* phone: same screen, same moment */}
        <div className="min-w-0">
          <IPhone>
            <SlideImage src={s.phone} alt={`${s.title}, on a phone`} dir={dir} k={`p-${index}`} />
          </IPhone>
        </div>
      </div>
    </Rise>
  );
}

/* ---------------- 5. Architecture: three lanes + services ---------------- */

type Node = { name: string; note: string; icon: Icon; color: string };

type Lane = { title: string; host: string; hostIcon: Icon; hue: string; nodes: Node[] };

const LANES: Lane[] = [
  {
    title: "Frontend",
    host: "Vercel",
    hostIcon: SiVercel,
    hue: "#0ea5e9",
    nodes: [
      { name: "React", note: "Storefront + admin", icon: SiReact, color: "#58c4dc" },
      { name: "TypeScript", note: "Typed API client", icon: SiTypescript, color: "#3178c6" },
      { name: "Tailwind", note: "Design system", icon: SiTailwindcss, color: "#38bdf8" },
    ],
  },
  {
    title: "Backend",
    host: "Render",
    hostIcon: SiRender,
    hue: "#f43f5e",
    nodes: [
      { name: "Laravel API", note: "REST /api/v1", icon: SiLaravel, color: "#ff2d20" },
      { name: "Sanctum auth", note: "OTP · Google · 2FA", icon: SiLaravel, color: "#ff2d20" },
      { name: "Queue jobs", note: "Emails, payments", icon: Timer, color: "#7c3aed" },
    ],
  },
  {
    title: "Data",
    host: "Supabase",
    hostIcon: SiSupabase,
    hue: "#10b981",
    nodes: [
      { name: "PostgreSQL", note: "Books, orders, users", icon: SiPostgresql, color: "#4f8cc9" },
      { name: "pgvector", note: "Similar books", icon: SiPostgresql, color: "#336791" },
      { name: "Cloudflare R2", note: "Covers, ebooks", icon: SiCloudflare, color: "#f38020" },
    ],
  },
];

const SERVICES: Node[] = [
  { name: "Bakong KHQR", note: "Payments", icon: QrCode, color: "#e11d48" },
  { name: "Resend", note: "Email", icon: SiResend, color: "currentColor" },
  { name: "Telegram", note: "Order updates", icon: SiTelegram, color: "#26a5e4" },
  { name: "Turnstile", note: "Bot check", icon: SiCloudflare, color: "#f38020" },
];

const DX_LANES: Lane[] = [
  {
    title: "Frontend",
    host: "Vercel",
    hostIcon: SiVercel,
    hue: "#0ea5e9",
    nodes: [
      { name: "React", note: "Patient, doctor, admin", icon: SiReact, color: "#58c4dc" },
      { name: "Tailwind", note: "shadcn/ui components", icon: SiTailwindcss, color: "#38bdf8" },
      { name: "Vite", note: "Fast builds", icon: SiVite, color: "#8b5cf6" },
    ],
  },
  {
    title: "Backend",
    host: "Railway",
    hostIcon: SiRailway,
    hue: "#f43f5e",
    nodes: [
      { name: "Flask API", note: "REST + rule engine", icon: SiFlask, color: "currentColor" },
      { name: "Auth", note: "JWT · roles · Google", icon: Lock, color: "#f59e0b" },
      { name: "SQLAlchemy", note: "Models, migrations", icon: SiSqlalchemy, color: "#d71f00" },
    ],
  },
  {
    title: "Data",
    host: "Supabase",
    hostIcon: SiSupabase,
    hue: "#10b981",
    nodes: [
      {
        name: "PostgreSQL",
        note: "Patients, results, rules",
        icon: SiPostgresql,
        color: "#4f8cc9",
      },
      { name: "Rule versions", note: "Every change saved", icon: Layers, color: "#10b981" },
    ],
  },
];

const DX_SERVICES: Node[] = [
  { name: "Google", note: "Sign-in", icon: SiGoogle, color: "#4285f4" },
  { name: "Rule engine", note: "Forward chaining", icon: Cpu, color: "#8b5cf6" },
];

const LM_LANES: Lane[] = [
  {
    title: "Frontend",
    host: "Vercel",
    hostIcon: SiVercel,
    hue: "#0ea5e9",
    nodes: [
      { name: "React", note: "Installable PWA", icon: SiReact, color: "#58c4dc" },
      { name: "TypeScript", note: "Strict mode", icon: SiTypescript, color: "#3178c6" },
      { name: "Dexie", note: "Guest data offline", icon: Layers, color: "#10b981" },
    ],
  },
  {
    title: "Backend",
    host: "Render",
    hostIcon: SiRender,
    hue: "#f43f5e",
    nodes: [
      { name: "Laravel API", note: "REST /api/v1", icon: SiLaravel, color: "#ff2d20" },
      { name: "Auth", note: "Sanctum · Google", icon: Lock, color: "#f59e0b" },
      { name: "Docker", note: "Runs on Render", icon: SiDocker, color: "#2496ed" },
    ],
  },
  {
    title: "Data",
    host: "Neon",
    hostIcon: SiNeon,
    hue: "#10b981",
    nodes: [
      { name: "PostgreSQL", note: "Plans, focus, notes", icon: SiPostgresql, color: "#4f8cc9" },
      { name: "Migrations", note: "23 so far", icon: Layers, color: "#10b981" },
    ],
  },
];

const LM_SERVICES: Node[] = [
  { name: "Google", note: "Sign-in", icon: SiGoogle, color: "#4285f4" },
  { name: "Brevo", note: "Email codes", icon: SiBrevo, color: "#0b996e" },
];

const DR_LANES: Lane[] = [
  {
    title: "App",
    host: "Flutter",
    hostIcon: SiFlutter,
    hue: "#0ea5e9",
    nodes: [
      { name: "Flutter", note: "Phone, web, desktop", icon: SiFlutter, color: "#02569b" },
      { name: "Dart", note: "Exam logic", icon: SiDart, color: "#0175c2" },
      { name: "GetX", note: "State, routes, languages", icon: Layers, color: "#8b5cf6" },
    ],
  },
  {
    title: "On the phone",
    host: "Offline",
    hostIcon: Smartphone,
    hue: "#10b981",
    nodes: [
      { name: "Question bank", note: "249 questions as JSON", icon: Layers, color: "#10b981" },
      { name: "GetStorage", note: "Results, mistakes, settings", icon: Lock, color: "#f59e0b" },
    ],
  },
  {
    title: "Ship",
    host: "Netlify",
    hostIcon: SiNetlify,
    hue: "#f43f5e",
    nodes: [
      { name: "Web build", note: "Live on Netlify", icon: SiNetlify, color: "#00ad9f" },
      { name: "GitHub Actions", note: "Analyze + test", icon: SiGithubactions, color: "#2088ff" },
    ],
  },
];

/** Dark backdrop behind the devices, in each project's own colour. */
const BASE: Record<string, string> = {
  bookly: "#0b1147",
  diabetes: "#0b2a26",
  loomora: "#0f2722",
  driving: "#3d110b",
  pitchkh: "#062616",
  sport: "#0d1430",
  silou: "#16112f",
};

const PK_LANES: Lane[] = [
  {
    title: "App",
    host: "Vercel",
    hostIcon: SiVercel,
    hue: "#0ea5e9",
    nodes: [
      { name: "Next.js", note: "Website + Mini App", icon: SiNextdotjs, color: "currentColor" },
      { name: "React", note: "Booking screens", icon: SiReact, color: "#58c4dc" },
      { name: "TypeScript", note: "Shared types + zod", icon: SiTypescript, color: "#3178c6" },
    ],
  },
  {
    title: "API",
    host: "Vercel",
    hostIcon: SiVercel,
    hue: "#f43f5e",
    nodes: [
      { name: "REST routes", note: "7 endpoints", icon: Layers, color: "#8b5cf6" },
      { name: "Staff check", note: "Telegram HMAC", icon: Lock, color: "#f59e0b" },
      { name: "Bot messages", note: "Alerts + replies", icon: SiTelegram, color: "#26a5e4" },
    ],
  },
  {
    title: "Data",
    host: "Neon",
    hostIcon: SiNeon,
    hue: "#10b981",
    nodes: [
      { name: "PostgreSQL", note: "Bookings, branches", icon: SiPostgresql, color: "#4f8cc9" },
      { name: "No overlaps", note: "Exclusion rule", icon: Layers, color: "#10b981" },
    ],
  },
];

const SH_LANES: Lane[] = [
  {
    title: "Shop",
    host: "Static",
    hostIcon: Layers,
    hue: "#0ea5e9",
    nodes: [
      { name: "React", note: "Shop + back office", icon: SiReact, color: "#58c4dc" },
      { name: "TypeScript", note: "Typed API client", icon: SiTypescript, color: "#3178c6" },
      { name: "TanStack Query", note: "Data + caching", icon: Layers, color: "#ef4444" },
    ],
  },
  {
    title: "API",
    host: "Render",
    hostIcon: SiRender,
    hue: "#f43f5e",
    nodes: [
      { name: "Express 5", note: "REST /v1", icon: SiExpress, color: "currentColor" },
      { name: "Node.js", note: "TypeScript, strict", icon: SiNodedotjs, color: "#5fa04e" },
      { name: "Sweeper job", note: "Every minute", icon: Cpu, color: "#8b5cf6" },
    ],
  },
  {
    title: "Data",
    host: "PostgreSQL",
    hostIcon: SiPostgresql,
    hue: "#10b981",
    nodes: [
      { name: "PostgreSQL 16", note: "Orders, stock, users", icon: SiPostgresql, color: "#4f8cc9" },
      { name: "Drizzle ORM", note: "16 migrations", icon: Layers, color: "#10b981" },
    ],
  },
];

const SI_LANES: Lane[] = [
  {
    title: "App",
    host: "Flutter",
    hostIcon: SiFlutter,
    hue: "#0ea5e9",
    nodes: [
      { name: "Flutter", note: "iOS, Android, web", icon: SiFlutter, color: "#02569b" },
      { name: "GetX", note: "State + routes", icon: Layers, color: "#8b5cf6" },
      { name: "Controllers", note: "Loading, ready, error", icon: Cpu, color: "#f59e0b" },
    ],
  },
  {
    title: "Data layer",
    host: "Mock API",
    hostIcon: Layers,
    hue: "#10b981",
    nodes: [
      { name: "Repositories", note: "Catalogue, account", icon: Layers, color: "#10b981" },
      { name: "Mock API client", note: "Stands in for REST", icon: Lock, color: "#f43f5e" },
      { name: "GetStorage", note: "Saved on the device", icon: Layers, color: "#0ea5e9" },
    ],
  },
  {
    title: "Ship",
    host: "Netlify",
    hostIcon: SiNetlify,
    hue: "#f43f5e",
    nodes: [
      { name: "Web build", note: "Live demo", icon: SiNetlify, color: "#00ad9f" },
      { name: "Dart", note: "57 tests", icon: SiDart, color: "#0175c2" },
    ],
  },
];

const ARCH: Record<string, { lanes: Lane[]; services: Node[]; caption: string }> = {
  bookly: {
    lanes: LANES,
    services: SERVICES,
    caption:
      "React app on Vercel calls the Laravel API on Render, which stores data in PostgreSQL on Supabase. The API also uses Bakong KHQR, Resend, Telegram, Gemini and Turnstile.",
  },
  silou: {
    lanes: SI_LANES,
    services: [],
    caption:
      "A Flutter app where screens talk to GetX controllers, controllers to repositories, and repositories to an API client. Today the client is a mock with demo data; a REST API can take its place. The web build is live on Netlify.",
  },
  sport: {
    lanes: SH_LANES,
    services: [
      { name: "Firebase Auth", note: "Phone + Google", icon: SiFirebase, color: "#ffca28" },
      { name: "Bakong KHQR", note: "Bank apps", icon: QrCode, color: "#e11d48" },
      { name: "ABA PayWay", note: "KHQR + card", icon: QrCode, color: "#0ea5e9" },
      { name: "Telegram", note: "Staff alerts", icon: SiTelegram, color: "#26a5e4" },
      { name: "Resend", note: "Email", icon: SiResend, color: "currentColor" },
    ],
    caption:
      "The React shop calls the Express API, which stores orders and stock in PostgreSQL with Drizzle. It signs people in with Firebase, takes payments through Bakong KHQR and ABA PayWay, and alerts staff on Telegram.",
  },
  pitchkh: {
    lanes: PK_LANES,
    services: [{ name: "Telegram", note: "Mini App + bot", icon: SiTelegram, color: "#26a5e4" }],
    caption:
      "One Next.js app on Vercel serves the booking screens and the REST API. It stores bookings in PostgreSQL on Neon and talks to customers and staff through a Telegram bot.",
  },
  driving: {
    lanes: DR_LANES,
    services: [],
    caption:
      "A Flutter app that carries its own question bank and saves progress on the phone, so it works offline. The web build is hosted on Netlify, and GitHub Actions runs the checks.",
  },
  loomora: {
    lanes: LM_LANES,
    services: LM_SERVICES,
    caption:
      "React app on Vercel keeps guest data in the browser and calls the Laravel API on Render, which stores accounts in PostgreSQL on Neon. Sign-in also works with Google, and emails go through Brevo.",
  },
  diabetes: {
    lanes: DX_LANES,
    services: DX_SERVICES,
    caption:
      "React app on Vercel calls the Flask API on Railway, which runs the rule engine and stores data in PostgreSQL on Supabase. Sign-in also works with Google.",
  },
};

function Connector() {
  const reduce = useReducedMotion();
  return (
    <div aria-hidden="true" className="relative flex items-center justify-center md:h-full">
      <span className="block h-6 w-px border-l border-dashed border-[var(--line-strong)] md:h-px md:w-full md:border-l-0 md:border-t" />
      {reduce ? null : (
        <motion.span
          className="absolute h-1.5 w-1.5 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981]"
          animate={{ x: ["-120%", "120%"], opacity: [0, 1, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          style={{ left: "50%", top: "50%", translateX: "-50%", translateY: "-50%" }}
        />
      )}
    </div>
  );
}

function Lane({ lane }: { lane: Lane }) {
  const H = lane.hostIcon;
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--edge)] bg-surface-2 shadow-[var(--elev-1)]">
      <div
        className="flex items-center justify-between px-3.5 py-2.5"
        style={{ background: `color-mix(in oklab, ${lane.hue} 12%, transparent)` }}
      >
        <span className="text-[13px] font-semibold" style={{ color: lane.hue }}>
          {lane.title}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-muted">
          <H aria-hidden="true" className="h-3 w-3" />
          {lane.host}
        </span>
      </div>
      <ul className="grid gap-1 p-2">
        {lane.nodes.map((n) => {
          const I = n.icon;
          return (
            <li key={n.name} className="flex items-center gap-2.5 rounded-xl px-2 py-1.5">
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
                style={{
                  background:
                    n.color === "currentColor"
                      ? "var(--surface-1)"
                      : `color-mix(in oklab, ${n.color} 13%, transparent)`,
                  boxShadow:
                    n.color === "currentColor"
                      ? undefined
                      : `inset 0 0 0 1px color-mix(in oklab, ${n.color} 22%, transparent)`,
                }}
              >
                <I
                  aria-hidden="true"
                  className="h-4 w-4"
                  style={{ color: n.color }}
                  strokeWidth={1.75}
                />
              </span>
              <span className="min-w-0">
                <span className="block text-[13.5px] font-medium leading-tight text-fg">
                  {n.name}
                </span>
                <span className="block text-[11.5px] text-fg-subtle">{n.note}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Architecture({ id }: { id: string }) {
  const a = ARCH[id];
  if (!a) return null;
  return (
    <Rise>
      <figure
        className="rounded-[22px] border border-[var(--edge)] p-3 sm:p-5"
        style={{
          background:
            "radial-gradient(120% 80% at 0% 0%, color-mix(in oklab, #10b981 7%, transparent), transparent 60%), var(--surface-1)",
        }}
      >
        <div className="grid items-stretch gap-0 md:grid-cols-[1fr_36px_1fr_36px_1fr]">
          <Lane lane={a.lanes[0]!} />
          <Connector />
          <Lane lane={a.lanes[1]!} />
          <Connector />
          <Lane lane={a.lanes[2]!} />
        </div>
        <div
          className={`mt-4 rounded-2xl border border-dashed border-[var(--line-strong)] p-3 ${a.services.length ? "" : "hidden"}`}
        >
          <p className="px-1 text-[12px] text-fg-subtle">Also part of it</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {a.services.map((s) => {
              const I = s.icon;
              return (
                <li
                  key={s.name}
                  className="inline-flex h-8 items-center gap-2 rounded-full border border-[var(--edge)] bg-surface-2 pl-2 pr-3 text-[12.5px]"
                >
                  <I
                    aria-hidden="true"
                    className="h-3.5 w-3.5"
                    style={{ color: s.color }}
                    strokeWidth={1.75}
                  />
                  <span className="font-medium text-fg">{s.name}</span>
                  <span className="text-fg-subtle">{s.note}</span>
                </li>
              );
            })}
          </ul>
        </div>
        <figcaption className="sr-only">{a.caption}</figcaption>
      </figure>
    </Rise>
  );
}

/* ---------------- 6. Engineering ---------------- */

const STAT_HUES = ["#8b5cf6", "#0ea5e9", "#10b981", "#f59e0b"];

function Engineering({ cs }: { cs: CaseStudy }) {
  return (
    <div className="grid gap-4">
      <Rise>
        <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {cs.stats.map((s, i) => (
            <div
              key={s.label}
              className="relative overflow-hidden rounded-2xl border border-[var(--edge)] bg-surface-2 p-4 shadow-[var(--elev-1)]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px]"
                style={{ background: STAT_HUES[i] }}
              />
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="block text-[28px] font-semibold leading-none tracking-[-0.04em] text-fg tabular-nums">
                  <CountUp to={s.value} separator="," suffix={s.suffix ?? ""} duration={1.6} />
                </span>
                <span aria-hidden="true" className="mt-2 block text-[12.5px] text-fg-muted">
                  {s.label}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </Rise>
      <Rise delay={0.08}>
        <ul
          className={`flex flex-wrap gap-1.5 ${cs.practices.length ? "" : "hidden"}`}
          aria-label="Security and quality"
        >
          {cs.practices.map((p) => (
            <li
              key={p}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--edge)] bg-surface-1/60 px-3 text-[12.5px] text-fg"
            >
              <Check aria-hidden="true" className="h-3.5 w-3.5 text-[#10b981]" strokeWidth={2.25} />
              {p}
            </li>
          ))}
        </ul>
      </Rise>
    </div>
  );
}

/* ---------------- 7. Challenges ---------------- */

/* ---------------- 8. Future scale development ---------------- */

const WHEN_HUE: Record<string, string> = { Now: "#10b981", Next: "#0ea5e9", Later: "#8b5cf6" };

function Future({ cs }: { cs: CaseStudy }) {
  return (
    <ol className="relative grid gap-3 md:grid-cols-4">
      {/* the road ahead, drawn behind the cards on wide screens */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-4 right-4 top-[22px] hidden h-[2px] rounded-full bg-[linear-gradient(90deg,#10b981,#0ea5e9,#8b5cf6)] opacity-40 md:block"
      />
      {(cs.future ?? []).map((f, i) => {
        const hue = WHEN_HUE[f.when] ?? "#6366f1";
        return (
          <Rise key={f.title} delay={i * 0.07}>
            <li className="relative flex h-full flex-col">
              <span
                className="relative z-10 inline-flex h-[44px] self-start items-center gap-2 rounded-full border bg-surface-2 px-3.5 text-[12.5px] font-semibold"
                style={{ color: hue, borderColor: `color-mix(in oklab, ${hue} 35%, transparent)` }}
              >
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full"
                  style={{ background: hue }}
                />
                {f.when}
              </span>
              <div
                className="mt-3 flex-1 rounded-2xl border border-[var(--edge)] bg-surface-1/50 p-4"
                style={{ boxShadow: `inset 0 3px 0 ${hue}` }}
              >
                <p className="text-[15px] font-semibold tracking-[-0.01em] text-fg">{f.title}</p>
                <p className="mt-1.5 text-pretty text-[13.5px] leading-[1.55] text-fg-muted">
                  {f.text}
                </p>
              </div>
            </li>
          </Rise>
        );
      })}
    </ol>
  );
}

/* ---------------- 7b. Security ---------------- */

const SEC = {
  auth: { icon: KeyRound, hue: "#4f46e5" },
  access: { icon: ShieldCheck, hue: "#0d9488" },
  session: { icon: Clock, hue: "#d97706" },
  guard: { icon: ShieldAlert, hue: "#e11d48" },
} as const;

function Security({ cs }: { cs: CaseStudy }) {
  return (
    <Rise>
      <dl className="divide-y divide-[var(--edge)] overflow-hidden rounded-2xl border border-[var(--edge)] bg-surface-2 shadow-[var(--elev-1)]">
        {(cs.security ?? []).map((row) => {
          const { icon: I, hue } = SEC[row.kind];
          return (
            <div
              key={row.title}
              className="grid gap-3 p-4 sm:grid-cols-[190px_minmax(0,1fr)] sm:items-center sm:gap-5"
            >
              <dt className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                  style={{
                    color: hue,
                    background: `color-mix(in oklab, ${hue} 12%, transparent)`,
                    boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${hue} 25%, transparent)`,
                  }}
                >
                  <I className="h-[18px] w-[18px]" strokeWidth={1.75} />
                </span>
                <span className="text-[15px] font-semibold tracking-[-0.01em] text-fg">
                  {row.title}
                </span>
              </dt>
              <dd className="flex flex-wrap gap-1.5">
                {row.points.map((p) => (
                  <span
                    key={p.label}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-surface-1 px-3 text-[13px] text-fg"
                  >
                    {p.brand === "cloudflare" ? (
                      <SiCloudflare aria-hidden="true" className="h-3.5 w-3.5 text-[#f38020]" />
                    ) : p.brand === "google" ? (
                      <SiGoogle aria-hidden="true" className="h-3 w-3 text-[#4285f4]" />
                    ) : (
                      <Check
                        aria-hidden="true"
                        className="h-3.5 w-3.5"
                        style={{ color: hue }}
                        strokeWidth={2.25}
                      />
                    )}
                    {p.label}
                  </span>
                ))}
              </dd>
            </div>
          );
        })}
      </dl>
    </Rise>
  );
}

/* ---------------- 8a. Tech highlights ---------------- */

const HL_ICON = {
  ai: Sparkles,
  qr: QrCode,
  shield: ShieldCheck,
  live: Activity,
  offline: WifiOff,
  sync: RefreshCw,
  timer: Timer,
  lang: Languages,
  exam: ClipboardCheck,
} as const;
const HL_HUES = ["#7c3aed", "#e11d48", "#0d9488", "#2563eb"];

function Highlights({ cs }: { cs: CaseStudy }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {(cs.highlights ?? []).map((h, i) => {
        const I = HL_ICON[h.icon];
        const hue = HL_HUES[i % HL_HUES.length]!;
        return (
          <Rise key={h.title} delay={i * 0.06}>
            <li className="flex h-full items-start gap-4 rounded-2xl border border-[var(--edge)] bg-surface-2 p-4 shadow-[var(--elev-1)]">
              <span
                aria-hidden="true"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
                style={{
                  color: hue,
                  background: `color-mix(in oklab, ${hue} 12%, transparent)`,
                  boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${hue} 25%, transparent)`,
                }}
              >
                <I className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-mono text-[12px]" style={{ color: hue }}>
                  {h.tag}
                </span>
                <span className="mt-0.5 block text-[15.5px] font-semibold tracking-[-0.01em] text-fg">
                  {h.title}
                </span>
                <span className="mt-1 block text-[14px] leading-[1.55] text-fg-muted">
                  {h.text}
                </span>
              </span>
            </li>
          </Rise>
        );
      })}
    </ul>
  );
}

/* ---------------- 8b. Try it yourself ---------------- */

const TRY_ICON = { store: Store, search: Search, key: KeyRound, qr: QrCode } as const;
const TRY_HUES = ["#4f46e5", "#0d9488", "#d97706", "#e11d48"];

function TryIt({ cs }: { cs: CaseStudy }) {
  return (
    <ol className="grid gap-3 sm:grid-cols-2">
      {(cs.tryIt ?? []).map((t, i) => {
        const I = TRY_ICON[t.icon];
        const hue = TRY_HUES[i % TRY_HUES.length]!;
        return (
          <Rise key={t.title} delay={i * 0.06}>
            <li className="h-full">
              <a
                href={t.href}
                target="_blank"
                rel="noreferrer"
                className={`group/t flex h-full items-start gap-4 rounded-2xl border border-[var(--edge)] bg-surface-2 p-4 shadow-[var(--elev-1)] transition-[transform,box-shadow] duration-200 ease-[var(--ease-out)] hover:-translate-y-0.5 hover:shadow-[var(--elev-2)] ${FOCUS}`}
              >
                <span
                  aria-hidden="true"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
                  style={{
                    color: hue,
                    background: `color-mix(in oklab, ${hue} 12%, transparent)`,
                    boxShadow: `inset 0 0 0 1px color-mix(in oklab, ${hue} 25%, transparent)`,
                  }}
                >
                  <I className="h-5 w-5" strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-[12px] tabular-nums" style={{ color: hue }}>
                      Step {i + 1}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[15.5px] font-semibold tracking-[-0.01em] text-fg">
                    {t.title}
                  </span>
                  <span className="mt-1 block text-[14px] leading-[1.5] text-fg-muted">
                    {t.text}
                  </span>
                  <span
                    className="mt-3 inline-flex items-center gap-1 text-[13px] font-medium"
                    style={{ color: hue }}
                  >
                    {t.cta}
                    <ArrowUpRight
                      aria-hidden="true"
                      strokeWidth={2}
                      className="h-3.5 w-3.5 transition-transform duration-150 ease-[var(--ease-out)] group-hover/t:-translate-y-px group-hover/t:translate-x-px"
                    />
                  </span>
                </span>
              </a>
            </li>
          </Rise>
        );
      })}
    </ol>
  );
}

/* ---------------- Emails and staff alerts ---------------- */

function Alerts({ items }: { items: NonNullable<CaseStudy["alerts"]> }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      {items.map((a, i) => (
        <Rise key={a.title} delay={i * 0.06}>
          <figure className="flex h-full flex-col gap-4 rounded-2xl border border-[var(--edge)] bg-surface-2 p-4 shadow-[var(--elev-1)] sm:p-5">
            <div className="mx-auto w-full max-w-[250px] overflow-hidden rounded-[26px] border-[5px] border-[#1c1c1e] bg-black shadow-[0_18px_36px_-16px_rgba(0,0,0,0.55)]">
              <img
                src={a.image}
                alt={`${a.title}: a real message from Bookly on a phone`}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </div>
            <figcaption>
              <p className="text-[16px] font-semibold tracking-[-0.01em] text-fg">{a.title}</p>
              <p className="mt-1 text-[14.5px] leading-[1.55] text-fg-muted">{a.text}</p>
            </figcaption>
          </figure>
        </Rise>
      ))}
    </div>
  );
}

/* ---------------- Install on your phone ---------------- */

const INSTALL_STEPS = {
  iphone: [
    { icon: Compass, text: "Open it in Safari" },
    { icon: Share, text: "Tap Share at the bottom" },
    { icon: SquarePlus, text: "Choose Add to Home Screen" },
    { icon: Check, text: "Tap Add. It opens like an app" },
  ],
  android: [
    { icon: Chrome, text: "Open it in Chrome" },
    { icon: EllipsisVertical, text: "Tap the ⋮ menu, top right" },
    { icon: Download, text: "Choose Install app" },
    { icon: Check, text: "Tap Install. It opens like an app" },
  ],
} as const;

function InstallApp({ url, name }: { url: string; name: string }) {
  const [os, setOs] = useState<"iphone" | "android">("iphone");
  useEffect(() => {
    if (/android/i.test(navigator.userAgent)) setOs("android");
  }, []);
  const steps = INSTALL_STEPS[os];
  return (
    <Rise>
      <div className="grid gap-6 rounded-2xl border border-[var(--edge)] bg-surface-2 p-5 shadow-[var(--elev-1)] sm:p-6 md:grid-cols-[minmax(0,1fr)_200px] md:items-center">
        <div className="min-w-0">
          <p className="text-[15px] leading-[1.55] text-fg-muted">
            {name} is an installable web app. Add it to your home screen and it opens full screen,
            works offline and needs no app store.
          </p>

          <div
            role="tablist"
            aria-label="Choose your phone"
            className="mt-4 inline-flex rounded-full border border-[var(--line-strong)] bg-surface-1 p-1"
          >
            {(["iphone", "android"] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={os === k}
                onClick={() => setOs(k)}
                className={`h-9 rounded-full px-4 text-[13.5px] font-semibold transition-colors duration-150 ${os === k ? "bg-fg text-bg" : "text-fg-muted hover:text-fg"} ${FOCUS}`}
              >
                {k === "iphone" ? "iPhone" : "Android"}
              </button>
            ))}
          </div>

          <ol className="mt-4 grid gap-2 sm:grid-cols-2">
            {steps.map((st, i) => {
              const I = st.icon;
              return (
                <li
                  key={st.text}
                  className="flex items-center gap-3 rounded-xl border border-[var(--edge)] bg-surface-1/60 px-3 py-2.5"
                >
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#15803d]/12 text-[#15803d] dark:text-[#4ade80]">
                    <I aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
                  </span>
                  <span className="text-[14px] leading-snug text-fg">
                    <span className="mr-1 font-mono text-[12px] text-fg-subtle">{i + 1}.</span>
                    {st.text}
                  </span>
                </li>
              );
            })}
          </ol>

          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className={`btn-apple btn-apple-primary mt-5 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[14px] font-semibold ${FOCUS}`}
          >
            <Smartphone aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
            Open {name} to install
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" strokeWidth={1.9} />
          </a>
        </div>

        <figure className="hidden flex-col items-center gap-2 md:flex">
          <div className="rounded-2xl border border-[var(--edge)] bg-white p-3 shadow-[var(--elev-1)]">
            <svg
              viewBox={`-1 -1 ${LOOMORA_QR.size + 2} ${LOOMORA_QR.size + 2}`}
              className="h-[150px] w-[150px]"
              role="img"
              aria-label={`QR code for ${url}`}
              shapeRendering="crispEdges"
            >
              <rect
                x="-1"
                y="-1"
                width={LOOMORA_QR.size + 2}
                height={LOOMORA_QR.size + 2}
                fill="#fff"
              />
              <path d={LOOMORA_QR.path} fill="#0f2722" />
            </svg>
          </div>
          <figcaption className="text-center text-[12.5px] leading-snug text-fg-muted">
            On a laptop? Scan with
            <br />
            your phone camera
          </figcaption>
        </figure>
      </div>
    </Rise>
  );
}

export function BooklyCaseStudy({ project, header }: { project: Project; header: ReactNode }) {
  const cs = project.caseStudy!;
  return (
    <div className="grid gap-12">
      <div className="grid gap-6">
        {header}
        <Hero project={project} cs={cs} />
      </div>
      <Block id="cs-overview" title="Why I built it" icon={Target} hue={HUE.overview}>
        <Overview cs={cs} />
      </Block>
      <Block id="cs-features" title="What it does" icon={Sparkles} hue={HUE.features}>
        <Features
          cs={cs}
          name={project.title}
          url={
            project.id === "bookly"
              ? "booklykh.vercel.app"
              : project.notLive
                ? `${project.title} · demo`
                : new URL(project.liveUrl).host
          }
          base={BASE[project.id] ?? "#0b1147"}
        />
      </Block>
      {cs.alerts ? (
        <Block id="cs-alerts" title="Emails and staff alerts" icon={Bell} hue={HUE.lessons}>
          <Alerts items={cs.alerts} />
        </Block>
      ) : null}
      {cs.install ? (
        <Block
          id="cs-install"
          title="Put it on your phone"
          icon={Smartphone}
          hue={HUE.architecture}
        >
          <InstallApp url={cs.install.url} name={cs.install.name} />
        </Block>
      ) : null}
      <Block
        id="cs-architecture"
        title="How it fits together"
        icon={Workflow}
        hue={HUE.architecture}
      >
        <Architecture id={project.id} />
      </Block>
      {cs.security?.length ? (
        <Block id="cs-security" title="Security" icon={ShieldCheck} hue={HUE.challenges}>
          <Security cs={cs} />
        </Block>
      ) : null}
      <Block id="cs-engineering" title="Built to last" icon={Lock} hue={HUE.engineering}>
        <Engineering cs={cs} />
      </Block>
      {cs.highlights?.length ? (
        <Block id="cs-highlights" title="Tech highlights" icon={Cpu} hue={HUE.overview}>
          <Highlights cs={cs} />
        </Block>
      ) : null}
      {cs.tryIt?.length ? (
        <Block id="cs-try" title="Try it yourself" icon={MousePointerClick} hue={HUE.overview}>
          <TryIt cs={cs} />
        </Block>
      ) : null}
      {cs.future?.length ? (
        <Block id="cs-results" title="Future scale development" icon={Rocket} hue={HUE.lessons}>
          <Future cs={cs} />
        </Block>
      ) : null}
    </div>
  );
}
