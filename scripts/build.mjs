import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "site");
const output = path.join(root, "dist");

async function readContactEndpoint() {
  if (process.env.CONTACT_FORM_ENDPOINT) return process.env.CONTACT_FORM_ENDPOINT.trim();
  const envFile = path.join(root, ".env");
  if (!existsSync(envFile)) return "";
  const contents = await readFile(envFile, "utf8");
  const line = contents.split(/\r?\n/).find((entry) => /^\s*CONTACT_FORM_ENDPOINT\s*=/.test(entry));
  return line ? line.replace(/^\s*CONTACT_FORM_ENDPOINT\s*=/, "").trim().replace(/^(['"])(.*)\1$/, "$2") : "";
}

function validateEndpoint(value) {
  if (!value) return "";
  const endpoint = new URL(value);
  if (endpoint.protocol !== "https:" || endpoint.hostname !== "formspree.io" || !/^\/f\/[A-Za-z0-9]+$/.test(endpoint.pathname)) {
    throw new Error("CONTACT_FORM_ENDPOINT must be an HTTPS Formspree URL in the form https://formspree.io/f/your-form-id");
  }
  return endpoint.href;
}

const contactEndpoint = validateEndpoint(await readContactEndpoint());
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true, force: true });
const configPath = path.join(output, "js", "site-config.js");
const config = `window.PORTFOLIO_CONFIG = Object.freeze(${JSON.stringify({ contactEndpoint })});\n`;
await writeFile(configPath, config);

const projectData = JSON.parse(await readFile(path.join(output, "data", "projects.json"), "utf8"));
const caseStudyFiles = await readdir(path.join(output, "case-studies"));
for (const project of projectData) {
  const caseFile = path.basename(project.caseStudy);
  if (!caseStudyFiles.includes(caseFile)) throw new Error(`Missing case study for ${project.id}: ${caseFile}`);
}
console.log(`Built ${projectData.length} project entries into dist${contactEndpoint ? " (contact form configured)" : " (contact form disabled until configured)"}.`);
