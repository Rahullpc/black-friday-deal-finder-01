// DealVerdict — Black Friday deal finder, program/v1 entry.
// The site is plain static files under app/ (index.html + ES modules + CSS, no build
// step, no network at runtime). This program hands it in: it copies app/ and
// screenshots/ from beside this file into /output and writes /output/dossier.json
// with the kit's vendored library, exactly as the scorer rebuilds it.
// Run locally with:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve locally with: node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// Caps mirror the scorer's gate: at most 4 screenshots, each at most 256 KiB;
// app/ at most 993 files/dirs and 16 MiB; dossier text capped at 160 KiB.
// buildDossier throws a DossierError if any cap is breached, so a bad build
// fails here loudly instead of silently shipping an invalid entry.
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`DealVerdict handed in: ${out} (${dossier.length} bytes of dossier)`);
