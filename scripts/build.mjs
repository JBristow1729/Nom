import { copyFile, mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";

await import("./build-check.mjs");

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });

for (const entry of ["index.html", "manifest.webmanifest", "service-worker.js", "src", "assets"]) {
  await copyEntry(entry, `dist/${entry}`);
}

console.log("Nom static files copied to dist.");

async function copyEntry(from, to) {
  const entries = await readdir(from, { withFileTypes: true }).catch(() => null);
  if (!entries) {
    await mkdir(join(to, ".."), { recursive: true });
    await copyFile(from, to);
    return;
  }

  await mkdir(to, { recursive: true });
  for (const entry of entries) {
    await copyEntry(join(from, entry.name), join(to, entry.name));
  }
}
