import { access, readFile } from "node:fs/promises";

const required = [
  "index.html",
  "manifest.webmanifest",
  "service-worker.js",
  "src/main.js",
  "src/styles.css",
  "assets/nom-logo-light.png",
  "scripts/static-server.mjs",
  "netlify/functions/nom-profile.js",
  "netlify/database/migrations/20260619000100_nom_accounts.sql",
  "netlify.toml"
];

for (const file of required) {
  await access(file);
}

const index = await readFile("index.html", "utf8");
const manifest = await readFile("manifest.webmanifest", "utf8");
const sw = await readFile("service-worker.js", "utf8");
const main = await readFile("src/main.js", "utf8");

const checks = [
  [index, 'href="src/styles.css"', "index references src/styles.css"],
  [index, 'src="src/main.js"', "index references src/main.js"],
  [index, 'href="manifest.webmanifest"', "index references manifest"],
  [manifest, '"src": "assets/nom-logo-light.png"', "manifest references app icon"],
  [sw, "./assets/nom-logo-light.png", "service worker caches light logo"],
  [sw, "./src/main.js", "service worker caches main script"],
  [main, "localStorage.setItem", "app persists local state"],
  [main, "navigator.serviceWorker.register('./service-worker.js')", "app registers service worker"],
  [main, "generatedShoppingEntries", "app generates shopping lists"],
  [main, "buildWholegrainLinkUrl", "app links Wholegrain accounts"],
  [main, "nomRestoreToken", "app restores linked accounts"]
];

const missing = checks.filter(([content, needle]) => !content.includes(needle));
if (missing.length) {
  throw new Error(`Missing expected app features:\n${missing.map(([, , label]) => `- ${label}`).join("\n")}`);
}

console.log("Nom static build check passed.");
