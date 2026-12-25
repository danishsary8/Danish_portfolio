import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Clock, MessagesSquare, Puzzle, Shuffle, Users, ScanSearch, Zap } from "lucide-react";
import { SKILL_GROUPS } from "@/content/portfolio";
import { Reveal, SectionHeader } from "./Reveal";
import { SkillIcon, themedSkillColor } from "./SkillIcon";

// Soft skills, verbatim from the CV.
// Each gets a matching icon and its own soft hue (owner: colourful, not boring).
const SOFT_SKILLS = [
  { name: "Teamwork", icon: Users, hue: "#3B82F6" },
  { name: "Adaptable", icon: Shuffle, hue: "#14B8A6" },
  { name: "Problem-solving", icon: Puzzle, hue: "#F59E0B" },
  { name: "Communication", icon: MessagesSquare, hue: "#EC4899" },
  { name: "Time management", icon: Clock, hue: "#8B5CF6" },
  { name: "Attention to detail", icon: ScanSearch, hue: "#06B6D4" },
  { name: "Fast learner", icon: Zap, hue: "#22C55E" },
] as const;

// The everyday stack, top (what people touch) to bottom (where data lives).
const CORE = [
  { tool: "React", layer: "Interface" },
  { tool: "Laravel", layer: "API" },
  { tool: "PostgreSQL", layer: "Data" },
] as const;

// Official full-colour logos (Devicon, MIT), same pinned source as the Hero and About.
// Tools without a Devicon mark (REST APIs, SQL, Render, Neon) keep the brand-coloured icon.
const DEVICON = "https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons";
const LOGO: Record<string, string> = {
  JavaScript: "javascript/javascript-original",
  TypeScript: "typescript/typescript-original",
  PHP: "php/php-original",
  Python: "python/python-original",
  Java: "java/java-original",
  HTML5: "html5/html5-original",
  CSS3: "css3/css3-original",
  React: "react/react-original",
  Laravel: "laravel/laravel-original",
  Flask: "flask/flask-original",
  "Tailwind CSS": "tailwindcss/tailwindcss-original",
  Bootstrap: "bootstrap/bootstrap-original",
  "Framer Motion": "framermotion/framermotion-original",
  Flutter: "flutter/flutter-original",
  "Node.js": "nodejs/nodejs-original",
  "Next.js": "nextjs/nextjs-original",
  PostgreSQL: "postgresql/postgresql-original",
  Supabase: "supabase/supabase-original",
  Oracle: "oracle/oracle-original",
  Git: "git/git-original",
  GitHub: "github/github-original",
  Docker: "docker/docker-original",
  Postman: "postman/postman-original",
  "VS Code": "vscode/vscode-original",
  Vercel: "vercel/vercel-original",
  Firebase: "firebase/firebase-original",
  Cloudflare: "cloudflare/cloudflare-original",
};
// Black marks that need flipping to stay visible on the dark theme.
const INVERT_IN_DARK = new Set(["Flask", "GitHub", "Next.js", "Vercel"]);

/** Real logo when Devicon has one; the brand-coloured icon otherwise or if the image fails. */
function Logo({ name, size }: { name: string; size: string }) {
  const [failed, setFailed] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  const path = LOGO[name];
  // An image that failed before hydration never fires onError for React; check it once mounted.
  useEffect(() => {
    const el = img.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, []);
  const icon = (
    <SkillIcon
      name={name}
      className={path && !failed ? "hidden" : "shrink-0"}
      style={{ color: themedSkillColor(name), width: size, height: size }}
    />
  );
  return (
    <>
      {path && !failed ? (
        <img
          ref={img}
          loading="lazy"
          fetchPriority="low"
          src={`${DEVICON}/${path}.svg`}
          alt=""
          decoding="async"
          draggable={false}
          onError={() => setFailed(true)}
          className={`shrink-0 object-contain ${INVERT_IN_DARK.has(name) ? "dark:invert" : ""}`}
          style={{ width: size, height: size }}
        />
      ) : null}
      {icon}
    </>
  );
}

// Where each "Also used" skill came from (owner: learned at uni or used in a project).
const SOURCE: Record<string, string> = {
  Python: "Uni",
  Java: "Uni",
  Flutter: "Driving app",
  Flask: "Expert system",
  "Node.js": "Sport shop",
  "Next.js": "PitchKH",
  Firebase: "Sign-in",
};

const group = (title: string) => SKILL_GROUPS.find((g) => g.title === title)!;

/** One bento cell: tactile card that lifts on hover. */
function Cell({
  className = "",
  i,
  children,
}: {
  className?: string | undefined;
  i: number;
  children: ReactNode;
}) {
  return (
    <div
      className={`skills-cell tactile squircle [--r:22px] relative overflow-hidden bg-surface-2 px-[var(--cell-px)] py-[var(--cell-py)] ${className}`}
      style={{ "--i": i } as CSSProperties}
    >
      {children}
    </div>
  );
}

function GroupCell({
  title,
  i,
  className,
  note,
}: {
  title: string;
  i: number;
  className?: string | undefined;
  note?: string;
}) {
  const g = group(title);
  return (
    <Cell i={i} className={className}>
      <h3 className="text-[15px] font-medium tracking-[-0.01em] text-fg">{g.title}</h3>
      {note ? <p className="-mb-1 mt-0.5 text-[12.5px] text-fg-subtle">{note}</p> : null}
      <ul className="mt-3 flex flex-wrap gap-2">
        {g.skills.map((skill) => (
          <li
            key={skill}
            className="skills-pill inline-flex h-[var(--pill-h)] items-center gap-2 rounded-[9px] border border-line bg-surface-1 pl-2 pr-3 text-[length:var(--pill-fs)] text-fg"
            style={{ "--brand": themedSkillColor(skill) } as CSSProperties}
          >
            <Logo name={skill} size="var(--logo)" />
            {skill}
            {SOURCE[skill] ? (
              <span className="-mr-1 ml-0.5 border-l border-line pl-2 text-[11.5px] text-fg-subtle">
                {SOURCE[skill]}
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </Cell>
  );
}

/**
 * Bento showcase (owner's pick): a tall "core stack" card beside cards for each CV group and
 * the soft skills. The core card repeats three tool names through CSS (`data-label`), so each
 * skill still appears once as text.
 */
export function Skills() {
  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="mx-auto flex w-full max-w-[1180px] flex-col justify-center px-5 py-20 sm:px-6 sm:py-24 lg:min-h-[calc(100dvh-88px)] lg:py-6 [&>div:first-child]:lg:mb-6"
    >
      <SectionHeader
        id="skills-title"
        title="Skills"
        lede="Grouped by where I use them, with my core stack first."
      />

      <Reveal className="skills-bento grid grid-cols-12 gap-3">
        {/* Core stack: tall card, the three layers stacked with a connecting rail */}
        <Cell i={0} className="col-span-12 flex flex-col lg:col-span-5 lg:row-span-2">
          <div
            aria-hidden="true"
            className="skills-core-glow pointer-events-none absolute inset-0"
          />
          <p className="relative text-[15px] font-medium tracking-[-0.01em] text-fg">Core stack</p>
          <p className="relative mt-1 text-[13px] text-fg-muted">
            A React interface on a secure Laravel API, backed by PostgreSQL.
          </p>
          <div aria-hidden="true" className="relative mt-auto pt-4">
            <span className="absolute bottom-8 left-[calc(var(--core-tile)/2)] top-14 w-px bg-line-strong" />
            {CORE.map(({ tool, layer }, k) => (
              <div key={tool} className={`relative flex items-center gap-4 ${k ? "mt-3.5" : ""}`}>
                <span
                  className="skills-core-tile grid h-[var(--core-tile)] w-[var(--core-tile)] shrink-0 place-items-center rounded-[16px] border border-line bg-surface-1"
                  style={{ "--brand": themedSkillColor(tool) } as CSSProperties}
                >
                  <Logo name={tool} size="var(--core-logo)" />
                </span>
                <div>
                  <p
                    className="skills-core-name text-[length:var(--core-name)] font-semibold leading-tight tracking-[-0.02em] text-fg"
                    data-label={tool}
                  />
                  <p className="text-[12.5px] text-fg-subtle">{layer}</p>
                </div>
              </div>
            ))}
          </div>
        </Cell>

        <GroupCell title="Front-End" i={1} className="col-span-12 lg:col-span-7" />
        <GroupCell title="Back-End" i={2} className="col-span-12 lg:col-span-4" />
        <GroupCell title="Databases" i={3} className="col-span-12 lg:col-span-3" />
        <GroupCell title="Tools & DevOps" i={4} className="col-span-12 lg:col-span-3" />
        <Cell i={5} className="col-span-12 lg:col-span-4">
          <h3 className="text-[15px] font-medium tracking-[-0.01em] text-fg">Soft skills</h3>
          {/* div list (not ul/li): the Skills test counts one svg per tech skill li */}
          <div role="list" className="mt-3 flex flex-wrap gap-2">
            {SOFT_SKILLS.map(({ name, icon: Icon, hue }) => (
              <div
                role="listitem"
                key={name}
                className="soft-pill inline-flex h-[var(--pill-h)] items-center gap-2 rounded-full pl-1 pr-3.5 text-[length:var(--pill-fs)] font-medium text-fg"
                style={{ "--hue": hue } as CSSProperties}
              >
                <span
                  aria-hidden="true"
                  className="soft-pill-dot grid aspect-square h-[calc(var(--pill-h)-8px)] place-items-center rounded-full"
                >
                  <Icon strokeWidth={2} className="h-[55%] w-[55%]" />
                </span>
                {name}
              </div>
            ))}
          </div>
        </Cell>
        <GroupCell
          title="Also used"
          i={6}
          className="col-span-12 lg:col-span-5"
          note="Learned at uni, used in projects."
        />
      </Reveal>
    </section>
  );
}

export default Skills;
