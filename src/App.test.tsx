import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen } from "@testing-library/react";
import App from "./App.tsx";
import {
  principles,
  publishedPages,
  CLOSING_LINE,
  FINANCING_LINE,
  FINANCING_PATH,
  REFERRALS_LINE,
  REFERRALS_PATH,
  HOME_DESCRIPTION,
  INTRO_EMPHASIS,
  INTRO_LEAD,
  INTRO_TAIL,
  POSITIONING,
  SAZMINING_LINE,
} from "./data/pages.ts";

const banned = [
  /\bmining\b/i,
  /bitcoin/i,
  /hashrate/i,
  /\bpython\b/i,
  /BMaaS/,
  /\bOCEAN\b/,
  /money rails/i,
  /\bcrypto/i,
  /open to work/i,
  /first-of-its-kind/i,
  /first of its kind/i,
  /\bwallet\b/i,
  new RegExp("Za" + "prite", "i"),
  /graphql/i,
  /\bstranded\b/i,
  /heimdall/i,
  /langchain/i,
  /\bdrizzle\b/i,
  /\bdjango\b/i,
  /next\.js/i,
  /throttl/i,
  /immutable/i,
  /event-driven/i,
  /temporarily sole/i,
  /three purpose-built/i,
  /owned through production/i,
  /for each facility/i,
  /only engineer/i,
  /idempotent processing/i,
  /kentucky/i,
];

test("renders one h1 with Brandon's name and role", () => {
  render(<App />);
  const headings = screen.getAllByRole("heading", { level: 1 });
  expect(headings).toHaveLength(1);
  expect(headings[0]).toHaveTextContent(/brandon delgado/i);
  expect(headings[0]).toHaveTextContent(/senior full-stack engineer/i);
  expect(headings[0]).toHaveTextContent(/what i hold to/i);
});

test("renders hero stack chips and a resume download", () => {
  render(<App />);

  const stack = screen.getByRole("list", { name: /core stack/i });
  expect(stack).toHaveTextContent("TypeScript");
  expect(stack).toHaveTextContent("React");
  expect(stack).toHaveTextContent("Node.js");
  expect(stack).toHaveTextContent("Postgres");
  expect(stack).toHaveTextContent("Supabase");
  expect(stack).toHaveTextContent("Redis");
  expect(stack).toHaveTextContent("NestJS / Express");

  const resume = screen.getByRole("link", { name: /download resume/i });
  expect(resume).toHaveAttribute("href", "/Brandon-Delgado-Resume.pdf");
  expect(resume).toHaveAttribute("download", "Brandon-Delgado-Resume.pdf");
  expect(resume).not.toHaveAttribute("target");
});

test("leads with checkout and earnings, and states the payments positioning", () => {
  expect(INTRO_LEAD + INTRO_EMPHASIS + INTRO_TAIL).toBe(POSITIONING);
  render(<App />);
  expect(screen.getByText(INTRO_LEAD, { exact: false })).toBeInTheDocument();
  expect(principles.map((principle) => principle.path)).toEqual([
    "/proof/commerce-rebuild",
    "/proof/earnings-integration",
    "/proof/customer-dashboard",
    "/proof/revenue-ledger",
    "/proof/hardware-dispatch",
    "/proof/how-i-work",
  ]);
  expect(screen.getByRole("link", { name: "Shipmind Systems" })).toHaveAttribute(
    "href",
    "https://shipmindsystems.com",
  );
  expect(screen.getByRole("link", { name: "Shipmind Systems" })).not.toHaveAttribute("rel");
});

test("renders the six principles as h2s with h3 proofs", () => {
  render(<App />);
  expect(screen.getByText(INTRO_EMPHASIS)).toBeInTheDocument();
  for (const principle of principles) {
    expect(screen.getByRole("heading", { level: 2, name: principle.statement })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: `The proof · ${principle.proofName}` }),
    ).toBeInTheDocument();
    expect(screen.getByText(principle.proofLine)).toBeInTheDocument();
  }
});

test("keeps every route free of banned wording", () => {
  for (const page of publishedPages) {
    const { container, unmount } = render(<App initialPath={page.path} />);
    const text = container.textContent ?? "";
    for (const pattern of banned) {
      expect(text, `${page.path} ${pattern}`).not.toMatch(pattern);
    }
    expect(text).toContain("Brandon Delgado");
    unmount();
  }
});

test("closes the current role as 2024–present", () => {
  const home = render(<App />);
  expect(screen.getByRole("link", { name: "Sazmining 2024–present" })).toHaveAttribute(
    "href",
    "/proof/customer-dashboard",
  );
  home.unmount();

  for (const page of publishedPages) {
    const view = render(<App initialPath={page.path} />);
    expect(view.container.textContent ?? "", page.path).not.toMatch(/20\d{2}[–-]\s*(?=·|$)/);
    view.unmount();
  }
});

test("states the approved checkout financing line on the commerce proof", () => {
  render(<App initialPath="/proof/commerce-rebuild" />);
  expect(
    screen.getByText(
      "In September 2026 I shipped 0% financing at checkout, so customers can spread the cost of hardware over time.",
    ),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Installment financing at checkout" })).toHaveAttribute(
    "href",
    FINANCING_PATH,
  );
});

test("links installment financing from home and publishes the proof", () => {
  render(<App />);
  expect(screen.getByRole("heading", { level: 3, name: "The proof · Installment financing" })).toBeInTheDocument();
  expect(screen.getByText(FINANCING_LINE)).toBeInTheDocument();
  const homeLinks = screen.getAllByRole("link", { name: "Read the full proof →" });
  expect(homeLinks.some((link) => link.getAttribute("href") === FINANCING_PATH)).toBe(true);
});

test("renders the installment financing proof with only the recorded facts", () => {
  render(<App initialPath={FINANCING_PATH} />);
  expect(screen.getByRole("heading", { level: 1, name: FINANCING_LINE })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /the problem/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /the decision/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /the result/i })).toBeInTheDocument();
  expect(
    screen.getByText(
      "In September 2026 I shipped 0% financing at checkout, so customers can spread the cost of hardware over time. One listing sells on both plans, paid in full or 0% financing, from a single stock pool.",
    ),
  ).toBeInTheDocument();
  expect(screen.getByText(/five staged steps without breaking the live store/i)).toBeInTheDocument();
  expect(screen.getByText(/plans on the catalog and a financed price/i)).toBeInTheDocument();
  expect(screen.getByText(/quote builder picks the plan/i)).toBeInTheDocument();
  expect(screen.getByText(/finance or pay-in-full choice/i)).toBeInTheDocument();
  expect(screen.getByText(/merged the duplicate listings and retired them/i)).toBeInTheDocument();
  expect(screen.getByText("Checkout · Sazmining, September–October 2026")).toBeInTheDocument();
  expect(screen.queryByText(/financing total label is clearer/i)).not.toBeInTheDocument();
  expect(
    screen.getByText(
      /installments count toward the customer's account standing in the billing service\. In November 2026 those schedules started billing on the monthly invoice/i,
    ),
  ).toBeInTheDocument();
  expect(screen.getByText(/payment-canceled decision/i)).toBeInTheDocument();
  expect(screen.getByText(/emails accounts receivable/i)).toBeInTheDocument();
  const text = document.body.textContent ?? "";
  expect(text).not.toMatch(/kentucky/i);
});

test("links customer referrals from home, commerce, and financing", () => {
  const home = render(<App />);
  expect(screen.getByRole("heading", { level: 3, name: "The proof · Customer referrals" })).toBeInTheDocument();
  expect(screen.getByText(REFERRALS_LINE)).toBeInTheDocument();
  const homeLinks = screen.getAllByRole("link", { name: "Read the full proof →" });
  expect(homeLinks.some((link) => link.getAttribute("href") === REFERRALS_PATH)).toBe(true);
  home.unmount();

  const commerce = render(<App initialPath="/proof/commerce-rebuild" />);
  expect(
    screen.getByRole("link", { name: "Customer referrals, from checkout to loyalty credit" }),
  ).toHaveAttribute("href", REFERRALS_PATH);
  commerce.unmount();

  render(<App initialPath={FINANCING_PATH} />);
  expect(
    screen.getByRole("link", { name: "Customer referrals, from checkout to loyalty credit →" }),
  ).toHaveAttribute("href", REFERRALS_PATH);
});

test("renders the customer referrals proof with only the recorded facts", () => {
  render(<App initialPath={REFERRALS_PATH} />);
  expect(screen.getByRole("heading", { level: 1, name: REFERRALS_LINE })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /the problem/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /what i built/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /the rollout/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /the outcome/i })).toBeInTheDocument();
  expect(screen.getByText("Referrals · Sazmining, December 2026")).toBeInTheDocument();
  expect(
    screen.getByText(
      /hardware hosting and managed infrastructure company, wanted existing customers to recommend it to friends/i,
    ),
  ).toBeInTheDocument();
  expect(screen.getByText(/shareable links that automatically apply the code/i)).toBeInTheDocument();
  expect(screen.getByText(/safeguards against self-referrals and repeated code guessing/i)).toBeInTheDocument();
  expect(screen.getByText(/canceled, refunded, or transferred/i)).toBeInTheDocument();
  expect(screen.getByText(/distinguish them from promotional discounts/i)).toBeInTheDocument();
  expect(screen.getByText(/built to the designer's screens/i)).toBeInTheDocument();
  expect(screen.getByText(/quiet \(codes and links worked without being advertised\)/i)).toBeInTheDocument();
  expect(screen.getByText(/December 11, 2026, one week after work began/i)).toBeInTheDocument();
  const text = document.body.textContent ?? "";
  expect(text).not.toMatch(/kentucky/i);
});

test("renders the hardware dispatch proof with the recorded facts", () => {
  render(<App initialPath="/proof/hardware-dispatch" />);
  expect(screen.getByRole("heading", { level: 1, name: /redis queue, paced once a minute/i })).toBeInTheDocument();
  expect(screen.getByText(/build what works in the real world/i)).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /the problem/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /the decision/i })).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 2, name: /the conditions/i })).toBeInTheDocument();
  expect(screen.getByText(/350%/)).toBeInTheDocument();
  expect(screen.getAllByText(/Redis queue/i).length).toBeGreaterThan(0);
  expect(screen.getByText(CLOSING_LINE)).toBeInTheDocument();
  expect(screen.getByText(SAZMINING_LINE)).toBeInTheDocument();
});

test("publishes every route in the sitemap and keeps share metadata", () => {
  const sitemap = readFileSync(resolve(process.cwd(), "public/sitemap.xml"), "utf8");
  for (const page of publishedPages) {
    const loc = page.path === "/" ? "https://brandon-delgado.com/" : `https://brandon-delgado.com${page.path}`;
    expect(sitemap).toContain(`<loc>${loc}</loc>`);
  }

  const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
  expect(html).toContain(`content="${HOME_DESCRIPTION}"`);
  expect(html).toContain(`"description": "${POSITIONING}"`);
  expect(html).toContain('"Payments"');
  expect(html).toContain('"Checkout"');
  expect(html).toContain('"@type": "Person"');
  expect(html).toContain('"@type": "WebSite"');
  expect(html).toContain('rel="canonical"');
  expect(html).toContain("https://brandon-delgado.com/og.jpg");
  expect(html).toContain('href="/favicon.ico"');
  expect(html).toContain('<meta name="theme-color" content="#08080a" />');
});
