import { spawnSync } from "node:child_process";
import { mkdir, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const input = path.join(root, "site", "resume", "resume.html");
const output = path.join(root, "site", "resume", "resume.pdf");
const browsers = [process.env.CHROME_BIN, "google-chrome", "chromium", "chromium-browser"].filter(Boolean);
await mkdir(path.dirname(output), { recursive: true });

let result;
for (const browser of browsers) {
  result = spawnSync(browser, [
    "--headless",
    "--no-sandbox",
    "--disable-gpu",
    "--disable-dev-shm-usage",
    "--no-pdf-header-footer",
    `--print-to-pdf=${output}`,
    pathToFileURL(input).href
  ], { encoding: "utf8", timeout: 60000 });
  if (result.error?.code === "ENOENT") continue;
  if (result.status !== 0) throw new Error(result.stderr || `PDF generation failed using ${browser}`);
  break;
}

if (result?.error?.code === "ENOENT" || !result) {
  throw new Error("No supported Chromium browser found. Set CHROME_BIN to a Chrome/Chromium executable.");
}
await access(output);
console.log(`Generated ${path.relative(root, output)}`);

