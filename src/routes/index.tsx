import { createFileRoute } from "@tanstack/react-router";
import { SEO_META, SITE_URL } from "@/lib/seo";
import { SiteNav } from "@/components/site/SiteNav";
import { PortfolioBackground } from "@/components/site/PortfolioBackground";
import { Hero } from "@/components/site/Hero";
import { About } from "@/components/site/About";
import { Skills } from "@/components/site/Skills";
import { Projects } from "@/components/site/Projects";
import { Experience } from "@/components/site/Experience";
import { Education } from "@/components/site/Education";
import { Contact, SiteFooter } from "@/components/site/Contact";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: SEO_META,
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="relative min-h-screen overflow-x-clip text-fg">
      <a
        href="#main-content"
        className="sr-only z-[60] rounded-control bg-fg px-4 py-2.5 text-[14px] font-medium text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>
      <PortfolioBackground />
      <SiteNav />
      <main id="main-content" className="relative z-10">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <Contact />
      </main>
      <div className="relative z-10">
        <SiteFooter />
      </div>
    </div>
  );
}
