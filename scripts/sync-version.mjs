// La versión de la app vive en package.json. Tauri la lee desde
// tauri.conf.json (`"version": "../package.json"`). Este script mantiene
// sincronizada la versión de Cargo.toml, que Cargo exige como literal.
//
// Uso:
//   node scripts/sync-version.mjs          # copia la versión a Cargo.toml
//   node scripts/sync-version.mjs --check  # falla si no coinciden
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const packagePath = resolve(root, "package.json");
const cargoPath = resolve(root, "src-tauri/Cargo.toml");

const { version } = JSON.parse(readFileSync(packagePath, "utf8"));
if (typeof version !== "string" || version.length === 0) {
  console.error("package.json no tiene un campo version válido.");
  process.exit(1);
}

const cargo = readFileSync(cargoPath, "utf8");
const packageVersionPattern = /^(\[package\][\s\S]*?^version = ")([^"]*)(")/m;
const match = cargo.match(packageVersionPattern);
if (!match) {
  console.error("No se encontró la versión en la sección [package] de Cargo.toml.");
  process.exit(1);
}

const cargoVersion = match[2];
if (cargoVersion === version) {
  console.log(`Versión sincronizada: ${version}`);
  process.exit(0);
}

if (process.argv.includes("--check")) {
  console.error(
    `La versión de Cargo.toml (${cargoVersion}) no coincide con package.json (${version}). ` +
      "Ejecuta `node scripts/sync-version.mjs`.",
  );
  process.exit(1);
}

const updated = cargo.replace(packageVersionPattern, (_whole, start, _old, end) => `${start}${version}${end}`);
writeFileSync(cargoPath, updated);
console.log(`Cargo.toml actualizado a la versión ${version}.`);
