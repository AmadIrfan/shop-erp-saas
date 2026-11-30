import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TARGET_DIRS = [
  path.join(ROOT, "apps/crm-frontend/features"),
  path.join(ROOT, "apps/crm-frontend/app"),
  path.join(ROOT, "apps/crm-backend/src"),
];

const IGNORE_SUBSTRINGS = [".next", "dist", "node_modules", "dist-electron"];
const errors = [];

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (IGNORE_SUBSTRINGS.some((s) => full.includes(s))) continue;
    if (entry.isDirectory()) {
      walk(full);
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      checkFile(full);
    }
  }
}

function checkFile(filePath) {
  const rel = path.relative(ROOT, filePath).replaceAll("\\", "/");
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split("\n");

  if (lines.length > 200) {
    errors.push(`${rel}: ${lines.length} lines (exceeds 200-line limit)`);
  }

  if (/\b:\s*any\b|\bas\s+any\b/.test(content)) {
    errors.push(`${rel}: contains forbidden 'any' type`);
  }

  if (/Tasadaq|Hardware & Foam Center/i.test(content)) {
    errors.push(`${rel}: contains hardcoded store name`);
  }

  if (filePath.includes("crm-frontend") && filePath.endsWith(".tsx")) {
    lines.forEach((line, idx) => {
      if (/<button\b/.test(line)) {
        errors.push(`${rel}:${idx + 1}: uses raw <button> instead of <Button>`);
      }
    });
  }
}

for (const dir of TARGET_DIRS) {
  walk(dir);
}

if (errors.length > 0) {
  console.error("Rule verification failed:\n" + errors.map((e) => `  - ${e}`).join("\n"));
  process.exit(1);
}

console.log("All AGENTS.md automated checks passed (0 violations).");
