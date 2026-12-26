import { renderToStaticMarkup } from "react-dom/server";
import { fireEvent, render, screen, within } from "@testing-library/react";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { Hero } from "@/components/site/Hero";
import { Skills } from "@/components/site/Skills";
import { Projects } from "@/components/site/Projects";
import { ProjectGallery } from "@/components/site/ProjectGallery";
import { Experience } from "@/components/site/Experience";
import { Education } from "@/components/site/Education";
import { Contact, SiteFooter } from "@/components/site/Contact";
import { SiteNav } from "@/components/site/SiteNav";
import { CERTIFICATES, PROJECTS, SKILL_GROUPS } from "@/content/portfolio";

describe("Hero", () => {
  it("renders the name, role, and calls to action", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Sary Danish");
    // Role line under the name plus the portrait card's role capsule (owner: same title in both).
    expect(screen.getAllByText("Junior Full-Stack Developer")).toHaveLength(2);
    expect(screen.getByRole("link", { name: /Telegram: @sarydanish/ })).toHaveAttribute(
      "href",
      "https://t.me/sarydanish",
    );
    expect(screen.getByRole("link", { name: /Phone: 087 680 999/ })).toHaveAttribute(
      "href",
      "tel:087680999",
    );
    expect(screen.getByRole("button", { name: "View profile" })).toBeInTheDocument();
    expect(screen.getByText(/Phnom Penh/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Email me/ })).toHaveAttribute(
      "href",
      "mailto:danishsary4@gmail.com",
    );
    expect(screen.getByRole("link", { name: /View projects/ })).toHaveAttribute(
      "href",
      "#projects",
    );
    expect(screen.getByRole("link", { name: /GitHub/i })).toHaveAttribute(
      "href",
      "https://github.com/danishsary8",
    );
  });

  it("is fully readable in server-rendered HTML before hydration", () => {
    const html = renderToStaticMarkup(<Hero />);
    expect(html).toContain("Sary Danish");
    expect(html).not.toMatch(/opacity:\s*0[;"]/);
  });
});

describe("Skills", () => {
  it("lists every skill with an icon", () => {
    const { container } = render(<Skills />);
    for (const g of SKILL_GROUPS) {
      expect(screen.getByRole("heading", { level: 3, name: g.title })).toBeInTheDocument();
      for (const s of g.skills) expect(screen.getByText(s)).toBeInTheDocument();
    }
    const total = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);
    expect(container.querySelectorAll("li svg").length).toBe(total);
  });
});

describe("Projects", () => {
  it("lists all four projects", () => {
    render(<Projects />);
    for (const p of PROJECTS) {
      expect(screen.getByRole("button", { name: `${p.title}: view details` })).toBeInTheDocument();
    }
  });

  it("opens a details dialog with live, source, and API links", () => {
    render(<Projects />);
    fireEvent.click(screen.getByRole("button", { name: "Bookly: view details" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: "Bookly" })).toBeInTheDocument();
    expect(within(dialog).getByRole("link", { name: "Open the live Bookly site" })).toHaveAttribute(
      "href",
      "https://booklykh.vercel.app/",
    );
    expect(within(dialog).getByRole("link", { name: "Bookly source on GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/danishsary8/bookly_frontend",
    );
    expect(
      within(dialog).getByRole("link", { name: "Bookly Backend API source on GitHub" }),
    ).toHaveAttribute("href", "https://github.com/danishsary8/bookly_backend_v2");
    expect(within(dialog).getByRole("link", { name: "Bookly API documentation" })).toHaveAttribute(
      "href",
      "https://bookly-api-zasc.onrender.com/docs",
    );
  });

  it("marks the award-winning project", () => {
    render(<Projects />);
    expect(screen.getByText(/1st Place 2026 Award/)).toBeInTheDocument();
  });
});

describe("Experience and education", () => {
  it("shows the internship and the award", () => {
    render(<Experience />);
    expect(screen.getByText("Web Developer Intern")).toBeInTheDocument();
    expect(screen.getAllByText(/ETEC & KRU IT Solution/).length).toBeGreaterThan(0);
    expect(screen.getByText(/Building REST APIs alongside/)).toBeInTheDocument();
    expect(screen.getByText("AI Expert System and Innovation 2026")).toBeInTheDocument();
  });

  it("shows education and every certificate", () => {
    render(<Education />);
    expect(screen.getByText("Bachelor of Software Development")).toBeInTheDocument();
    expect(screen.getAllByText(/Norton University/).length).toBeGreaterThan(0);
    for (const c of CERTIFICATES) expect(screen.getByText(c.title)).toBeInTheDocument();
  });
});

describe("Contact", () => {
  it("offers email, GitHub, Telegram, and the CV", () => {
    render(<Contact />);
    expect(screen.getByRole("link", { name: "danishsary4@gmail.com" })).toHaveAttribute(
      "href",
      "mailto:danishsary4@gmail.com",
    );
    expect(screen.getByRole("button", { name: /Copy email address/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /github.com\/danishsary8/ })).toHaveAttribute(
      "href",
      "https://github.com/danishsary8",
    );
    expect(screen.getByRole("link", { name: /@sarydanish/ })).toHaveAttribute(
      "href",
      "https://t.me/sarydanish",
    );
    expect(screen.getByRole("link", { name: /Download CV/ })).toHaveAttribute(
      "href",
      "/sary-danish-cv.pdf",
    );
  });

  it("asks for a name, email and message before sending", () => {
    render(<Contact />);
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(screen.getByText(/Add your name/)).toBeInTheDocument();
    expect(screen.getByText(/Write a short message/)).toBeInTheDocument();
    expect(screen.getByText(/Add an email/)).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
  });

  it("links the design system from the footer", async () => {
    const rootRoute = createRootRoute({ component: SiteFooter });
    const router = createRouter({
      routeTree: rootRoute.addChildren([
        createRoute({ getParentRoute: () => rootRoute, path: "/" }),
        createRoute({ getParentRoute: () => rootRoute, path: "/design-system" }),
      ]),
      history: createMemoryHistory({ initialEntries: ["/"] }),
    });
    render(<RouterProvider router={router} />);
    expect(await screen.findByRole("link", { name: "Design system" })).toHaveAttribute(
      "href",
      "/design-system",
    );
  });
});

describe("Navigation", () => {
  it("links all six sections and offers a theme toggle", () => {
    render(<SiteNav />);
    const nav = screen.getByRole("navigation", { name: "Primary" });
    for (const label of ["About", "Skills", "Projects", "Experience", "Education", "Contact"]) {
      expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(within(nav).getByRole("link", { name: /Download CV/ })).toHaveAttribute(
      "href",
      "/sary-danish-cv.pdf",
    );
    expect(
      within(nav).getByRole("button", { name: /Switch to (dark|light) theme/ }),
    ).toBeInTheDocument();
  });
});

it("closes the mobile menu on Escape and restores focus to its trigger", () => {
  render(<SiteNav />);
  const trigger = screen.getByRole("button", { name: "Open menu" });
  fireEvent.click(trigger);
  const menu = document.getElementById("mobile-menu")!;
  within(menu).getAllByRole("link")[0]!.focus();
  fireEvent.keyDown(document.activeElement!, { key: "Escape" });
  expect(trigger).toHaveAttribute("aria-expanded", "false");
  expect(trigger).toHaveFocus();
});

it("does not carry a failed screenshot into another project", () => {
  const first = { ...PROJECTS[0]!, images: ["/one.jpg"] };
  const next = { ...PROJECTS[1]!, images: ["/two.jpg"] };
  const { container, rerender } = render(<ProjectGallery project={first} />);
  fireEvent.error(container.querySelector("img")!);
  rerender(<ProjectGallery project={next} />);
  expect(container.querySelector("img")).toHaveAttribute("src", "/two.jpg");
});

it("keeps editor arrows local and accepts a swipe ending at the screen edge", () => {
  const project = { ...PROJECTS[0]!, images: ["/first.jpg", "/second.jpg"] };
  const { container } = render(
    <>
      <input aria-label="Draft" />
      <ProjectGallery project={project} />
    </>,
  );
  fireEvent.keyDown(screen.getByLabelText("Draft"), { key: "ArrowRight" });
  const image = container.querySelector("img")!;
  expect(image).toHaveAttribute("src", "/first.jpg");
  fireEvent.touchStart(image, { targetTouches: [{ clientX: 90 }] });
  fireEvent.touchMove(image, { targetTouches: [{ clientX: 0 }] });
  fireEvent.touchEnd(image);
  expect(container.querySelector("img")).toHaveAttribute("src", "/second.jpg");
});
