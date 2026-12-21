import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { filterProjects } from "../site/js/filter-projects.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const projects = JSON.parse(await readFile(path.join(root, "site/data/projects.json"), "utf8"));
const categories = new Set(["ai-ml", "backend", "full-stack", "computer-vision"]);

test("project inventory has unique ids, verified repository links, local case studies and visuals", async () => {
  assert.equal(new Set(projects.map((project) => project.id)).size, projects.length);
  for (const project of projects) {
    assert.ok(project.title && project.summary && project.problem);
    assert.ok(project.technologies.length > 0);
    for (const category of project.categories) assert.ok(categories.has(category));
    assert.match(project.caseStudy, /^case-studies\/[\w-]+\.html$/);
    await access(path.join(root, "site", project.caseStudy));
    const imagePath = project.image || project.diagram;
    await access(path.join(root, "site", imagePath));
    if (project.repository) assert.match(project.repository, /^https:\/\/github\.com\/Adil-2006\/[\w-]+$/);
    assert.equal(project.demo, "", "unverified demo URLs must not be published");
  }
});

test("category filtering returns only matching project types", () => {
  assert.deepEqual(filterProjects(projects, "computer-vision", "").map(({ id }) => id), ["nexus-isp", "patentvision-ai"]);
  assert.deepEqual(filterProjects(projects, "backend", "").map(({ id }) => id), ["patentvision-ai", "restaurant-management"]);
});

test("project search matches titles, summaries and technologies", () => {
  assert.equal(filterProjects(projects, "all", "Naive Bayes").length, 1);
  assert.equal(filterProjects(projects, "all", "traceability")[0].id, "bio-track");
  assert.equal(filterProjects(projects, "all", "no-match").length, 0);
});

test("combined search and category filters are applied together", () => {
  assert.equal(filterProjects(projects, "ai-ml", "SQLAlchemy")[0].id, "patentvision-ai");
  assert.equal(filterProjects(projects, "full-stack", "TF-IDF").length, 0);
});

test("site includes required metadata, accessible form states and keyboard support", async () => {
  const html = await readFile(path.join(root, "site/index.html"), "utf8");
  const js = await readFile(path.join(root, "site/js/main.js"), "utf8");
  assert.match(html, /name="description"/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /id="contact-submit"[^>]*disabled/);
  assert.match(html, /id="contact-note"[^<]*<a href="mailto:smdadilahmedbtech24@rvu\.edu\.in">email me directly<\/a>/);
  assert.match(js, /event\.key === "\/"/);
  assert.match(js, /response\.ok/);
});

test("theme tokens meet AA contrast for small muted text and primary button text", async () => {
  const css = await readFile(path.join(root, "site/styles.css"), "utf8");
  const darkBlock = css.match(/:root\s*\{([^}]+)\}/)?.[1];
  const lightBlock = css.match(/html\[data-theme="light"\]\s*\{([^}]+)\}/)?.[1];
  assert.ok(darkBlock && lightBlock);

  const variables = (block) => Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(([, name, value]) => [name, value])
  );
  const luminance = (hex) => {
    const channels = [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16) / 255);
    const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  };
  const contrast = (foreground, background) => {
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
    return (values[0] + 0.05) / (values[1] + 0.05);
  };

  for (const block of [variables(darkBlock), variables(lightBlock)]) {
    for (const background of [block.page, block["page-soft"], block.surface, block["surface-raised"]]) {
      assert.ok(contrast(block.quiet, background) >= 4.5, `quiet text must be AA against ${background}`);
      assert.ok(contrast(block.muted, background) >= 4.5, `muted text must be AA against ${background}`);
      assert.ok(contrast(block.accent, background) >= 4.5, `accent text must be AA against ${background}`);
    }
    assert.ok(contrast(block["accent-ink"], block.accent) >= 4.5, "primary button text must be AA");
  }
});

test("all case studies have unique titles, descriptions, canonicals and social preview metadata", async () => {
  const pages = await Promise.all(projects.map((project) => readFile(path.join(root, "site", project.caseStudy), "utf8")));
  const titles = pages.map((page) => page.match(/<title>(.*?)<\/title>/)?.[1]);
  assert.ok(titles.every(Boolean));
  assert.equal(new Set(titles).size, titles.length);
  for (const page of pages) {
    assert.match(page, /name="description"/);
    assert.match(page, /rel="canonical"/);
    assert.match(page, /property="og:image"/);
  }
});
