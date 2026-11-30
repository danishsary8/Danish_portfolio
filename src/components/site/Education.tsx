import type { CSSProperties } from "react";
import { BadgeCheck, BookOpen, GraduationCap, Languages } from "lucide-react";
import { CERTIFICATES, EDUCATION } from "@/content/portfolio";
import { OrgLogo } from "./OrgLogo";
import { CertificateThumb } from "./CertificateThumb";
import certFrontend from "@/assets/certificates/etec-frontend.webp";
import { Reveal, SECTION, SectionHeader } from "./Reveal";

const [DEGREE, ENGLISH] = EDUCATION;

// One colour per school, shared by the timeline bands and the cards.
const NORTON = "#B4233C";
const ACE = "#2563EB";
const ETEC = "#7C3AED";
const BACKEND = "#EA580C";
const NOW_GREEN = "#34C759";

// Timeline: months from Jan 2024 (0) to Jan 2028 (48). "Now" is late Nov 2026; the degree runs on, dashed, to graduation in 2027.
const SPAN = 48;
const NOW = 34.9;
const GRAD = 47;
const YEARS = [2024, 2025, 2026, 2027];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// One tick per quarter; Jul gets a small label (skipped where "Now" sits). Calmer than a tick per month.
const MONTH_TICKS = Array.from({ length: SPAN / 3 }, (_, q) => q * 3).map((m) => ({
  m,
  label: m % 12 === 6 && Math.abs(m - NOW) > 2 ? MONTHS[m % 12] : "",
}));
const pct = (m: number) => `${(m / SPAN) * 100}%`;

const LANES = [
  [
    {
      name: "Norton University",
      sub: "Software Development",
      when: "Jan 2024 – Present · graduating 2027",
      from: 0,
      to: NOW,
      color: NORTON,
      live: true,
      planned: GRAD,
    },
  ],
  [
    {
      name: "ACE",
      sub: "English program (IELTS)",
      when: "Jan 2024 – Nov 2026 · completed",
      from: 0,
      to: 34.6,
      color: ACE,
    },
  ],
  [
    {
      name: "ETEC",
      sub: "Frontend course",
      when: "Jan – Aug 2025",
      from: 12,
      to: 20,
      color: ETEC,
      course: true,
    },
    {
      name: "ETEC",
      sub: "Backend course",
      when: "Nov 2025 – Mar 2026",
      from: 22,
      to: 27,
      color: BACKEND,
      course: true,
    },
  ],
] as const;

/** Year ruler with one thin colour track per school or course, labelled directly above it. */
function StudyTimeline() {
  return (
    <div
      aria-hidden="true"
      className="edu-card squircle [--r:24px] px-5 sm:px-8 pb-6 sm:pb-7 pt-5 sm:pt-6"
      style={{ "--c": "var(--fg-subtle)" } as CSSProperties}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="text-[15px] font-semibold tracking-[-0.01em] text-fg">My learning journey</p>
        <div className="flex items-center gap-4 text-[12px] text-fg-subtle">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: NOW_GREEN }} />
            In progress
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-fg-subtle" />
            Completed
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-fg-subtle" />
            Planned
          </span>
        </div>
      </div>
      <p className="-mt-2 mb-3 text-[12px] text-fg-subtle sm:hidden">
        Swipe to see the whole timeline →
      </p>
      <div className="overflow-x-auto scrollbar-none pb-2 -mx-1 px-1 sm:mx-0 sm:px-0">
        <div className="relative min-w-[680px] sm:min-w-0">
          {/* Ruler: years, then quarter months, with a tick for every month */}
          <div className="relative h-11 border-b border-line">
            {YEARS.map((y) => (
              <span
                key={y}
                className="absolute top-0 font-mono text-[12.5px] font-medium tabular-nums text-fg"
                style={{ left: pct((y - 2024) * 12) }}
              >
                {y}
              </span>
            ))}
            {MONTH_TICKS.map(({ m, label }) =>
              label ? (
                <span
                  key={m}
                  className="absolute top-[19px] -translate-x-1/2 font-mono text-[10.5px] text-fg-subtle"
                  style={{ left: pct(m) }}
                >
                  {label}
                </span>
              ) : null,
            )}
            {MONTH_TICKS.map(({ m, label }) => (
              <span
                key={`t${m}`}
                className={`absolute bottom-0 w-px ${m % 12 === 0 ? "h-3 bg-line-strong" : label ? "h-2 bg-line-strong" : "h-1 bg-line"}`}
                style={{ left: pct(m) }}
              />
            ))}
            <span
              className="absolute top-0 -translate-x-full -ml-1.5 rounded-full bg-[#34C759]/12 px-1.5 font-mono text-[11.5px] font-medium text-[#248a3d] dark:text-[#34C759]"
              style={{ left: pct(NOW) }}
            >
              Now
            </span>
          </div>
          {YEARS.slice(1).map((y) => (
            <span
              key={y}
              className="absolute bottom-0 top-11 w-px bg-line"
              style={{ left: pct((y - 2024) * 12) }}
            />
          ))}
          <span
            className="absolute bottom-0 top-11 w-px bg-[#34C759]/50"
            style={{ left: pct(NOW) }}
          />

          <div className="relative grid gap-5 pb-2 pt-5">
            {LANES.map((lane, li) => (
              <div key={li} className="relative h-[44px]">
                {lane.map((b, bi) => (
                  <div
                    key={b.sub}
                    className="edu-track absolute inset-y-0"
                    style={
                      {
                        left: pct(b.from),
                        width: pct(b.to - b.from),
                        "--c": b.color,
                        "--i": li * 2 + bi,
                      } as CSSProperties
                    }
                  >
                    <p className="whitespace-nowrap text-[13.5px] leading-tight">
                      <span className="font-semibold text-fg">{b.name}</span>
                      {"course" in b ? (
                        <span className="font-semibold" style={{ color: b.color }}>
                          {" "}
                          · {b.sub}
                        </span>
                      ) : (
                        <span className="text-fg-muted"> · {b.sub}</span>
                      )}
                    </p>
                    <p className="mt-0.5 whitespace-nowrap font-mono text-[11.5px] tabular-nums text-fg-subtle">
                      {b.when}
                    </p>
                    <span className="edu-track-line absolute inset-x-0 bottom-[1px] h-[4px] rounded-full" />
                    <span
                      className="absolute bottom-[-3.5px] left-0 h-3 w-3 rounded-full border-2 bg-surface-2"
                      style={{ borderColor: b.color }}
                    />
                    {"live" in b ? (
                      <span className="absolute bottom-[-3.5px] right-0 translate-x-1/2">
                        <span
                          className="about-live-dot relative block h-3 w-3 rounded-full"
                          style={{ background: NOW_GREEN }}
                        />
                      </span>
                    ) : (
                      <span
                        className="absolute bottom-[-3.5px] right-0 h-3 w-3 rounded-full"
                        style={{ background: b.color }}
                      />
                    )}
                  </div>
                ))}
                {lane.map((b) =>
                  "planned" in b ? (
                    <span
                      key={`${b.sub}-plan`}
                      className="absolute bottom-[2px] h-0 border-t-2 border-dashed"
                      style={{
                        left: pct(b.to),
                        width: pct(b.planned - b.to),
                        borderColor: `color-mix(in oklab, ${b.color} 55%, transparent)`,
                      }}
                    >
                      <span
                        className="absolute -top-[7px] right-0 h-3 w-3 translate-x-1/2 rounded-full border-2 bg-surface-2"
                        style={{ borderColor: b.color }}
                      />
                      <span className="absolute -top-[26px] right-0 whitespace-nowrap font-mono text-[11px] text-fg-subtle">
                        Graduation · 2027
                      </span>
                    </span>
                  ) : null,
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Education: a colour-coded study timeline, then the degree and English programme first and the
 * ETEC courses after (with the frontend certificate). Cards share the timeline colours.
 */
export function Education() {
  return (
    <section id="education" aria-labelledby="education-title" className={SECTION}>
      <SectionHeader
        id="education-title"
        title="Education"
        lede="A software degree in progress, a completed English program at ACE (IELTS), and two hands-on ETEC courses."
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        {/* Education first */}
        <div className="grid grid-rows-[auto_1fr] gap-5">
          <Reveal className="slide-from-left">
            <article
              className="edu-card squircle [--r:24px] p-5 sm:p-7"
              style={{ "--c": NORTON } as CSSProperties}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                <div className="flex items-center justify-between w-full sm:w-auto gap-3">
                  <OrgLogo org="norton" size={52} className="shrink-0" />
                  <span className="edu-pill sm:hidden inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 font-mono text-[12px] tabular-nums text-fg">
                    <span
                      aria-hidden="true"
                      className="about-live-dot relative h-2 w-2 rounded-full bg-[#34C759]"
                    />
                    {DEGREE.period}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[22px] sm:text-[24px] font-semibold leading-[1.15] tracking-[-0.03em] text-fg">
                    {DEGREE.title}
                  </h3>
                  <p className="mt-1 text-[14px] sm:text-[14.5px] text-fg-muted">
                    {DEGREE.org} · Phnom Penh
                  </p>
                </div>
                <span className="edu-pill hidden sm:inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 font-mono text-[12px] tabular-nums text-fg">
                  <span
                    aria-hidden="true"
                    className="about-live-dot relative h-2 w-2 rounded-full bg-[#34C759]"
                  />
                  {DEGREE.period}
                </span>
              </div>
              <dl className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)] gap-px overflow-hidden rounded-[14px] border border-line bg-[var(--line)] text-[13.5px]">
                <div className="bg-surface-1 px-4 py-3">
                  <dt className="flex items-center gap-1.5 text-fg-subtle">
                    <GraduationCap aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                    Now in
                  </dt>
                  <dd className="mt-1 font-medium text-fg">{DEGREE.detail}</dd>
                </div>
                <div className="bg-surface-1 px-4 py-3">
                  <dt className="flex items-center gap-1.5 text-fg-subtle">
                    <BadgeCheck aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                    Graduating
                  </dt>
                  <dd className="mt-1 font-medium text-fg">Expected 2027</dd>
                </div>
                <div className="bg-surface-1 px-4 py-3">
                  <dt className="flex items-center gap-1.5 text-fg-subtle">
                    <BookOpen aria-hidden="true" strokeWidth={1.75} className="h-4 w-4" />
                    This year
                  </dt>
                  <dd className="mt-1 font-medium text-fg">
                    Software Security Technology · Business Intelligence · and more
                  </dd>
                </div>
              </dl>
            </article>
          </Reveal>

          <Reveal index={1} className="slide-from-left h-full">
            <article
              className="edu-card squircle [--r:24px] flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 p-5 sm:px-7 sm:py-6 h-full"
              style={{ "--c": ACE } as CSSProperties}
            >
              <div className="flex items-center justify-between w-full sm:w-auto gap-3">
                <OrgLogo org="ace" size={44} className="shrink-0" />
                <span className="edu-pill sm:hidden inline-block rounded-full px-3 py-1 font-mono text-[12px] tabular-nums text-fg">
                  {ENGLISH.period}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="flex flex-wrap items-center gap-2 text-[17px] sm:text-[18px] font-semibold tracking-[-0.02em] text-fg">
                  {ENGLISH.title}
                  <span className="inline-flex items-center gap-1 rounded-full border border-line-strong px-2 py-0.5 text-[11.5px] font-medium tracking-normal text-fg-muted">
                    <BadgeCheck aria-hidden="true" strokeWidth={1.75} className="h-3.5 w-3.5" />
                    {ENGLISH.detail}
                  </span>
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-[13px] sm:text-[13.5px] text-fg-muted">
                  <Languages
                    aria-hidden="true"
                    strokeWidth={1.75}
                    className="h-4 w-4 text-fg-subtle"
                  />
                  {ENGLISH.org}
                </p>
              </div>
              <span className="edu-pill hidden sm:inline-block shrink-0 rounded-full px-3 py-1 font-mono text-[12px] tabular-nums text-fg">
                {ENGLISH.period}
              </span>
            </article>
          </Reveal>
        </div>

        {/* Then the courses */}
        <Reveal index={2} className="slide-from-right">
          <article
            className="edu-card squircle [--r:24px] flex h-full flex-col p-7"
            style={{ "--c": ETEC } as CSSProperties}
          >
            <div className="flex items-center gap-3">
              <OrgLogo org="etec" size={44} />
              <div>
                <h3 className="text-[18px] font-semibold tracking-[-0.02em] text-fg">Courses</h3>
                <p className="text-[13px] text-fg-subtle">ETEC Center · Phnom Penh</p>
              </div>
            </div>

            <ol className="mb-2.5 mt-5 grid gap-2.5">
              {CERTIFICATES.map((c) => (
                <li
                  key={c.title}
                  className="edu-course rounded-[14px] border border-line bg-surface-1 px-4 py-3"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-[15px] font-medium text-fg">{c.title}</p>
                    <p className="shrink-0 font-mono text-[12px] tabular-nums text-fg-subtle">
                      {c.date}
                    </p>
                  </div>
                  <p className="mt-1 text-[13.5px] leading-[1.5] text-fg-muted">{c.topics}</p>
                </li>
              ))}
            </ol>

            <div className="edu-course mt-auto flex items-center gap-5 rounded-[14px] border border-line bg-surface-1 px-4 py-3">
              <CertificateThumb
                src={certFrontend}
                width={1100}
                height={1597}
                size={56}
                tilt={-3}
                title="Certificate of Completion: Frontend Development"
                caption="ETEC Center · HTML, CSS, Bootstrap, JavaScript, ReactJS & project courses · Granted August 15, 2025"
              />
              <div>
                <p className="flex items-center gap-1.5 text-[14px] font-medium text-fg">
                  <BadgeCheck
                    aria-hidden="true"
                    strokeWidth={2}
                    className="h-4 w-4 text-[#34C759]"
                  />
                  Frontend certificate
                </p>
                <p className="mt-0.5 text-[12.5px] text-fg-subtle">
                  Granted Aug 15, 2025 · click to view
                </p>
              </div>
            </div>
          </article>
        </Reveal>
      </div>

      <Reveal className="mt-5">
        <StudyTimeline />
      </Reveal>
    </section>
  );
}
