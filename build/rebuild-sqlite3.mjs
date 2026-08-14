import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

function electronVersion() {
  const pkg = JSON.parse(readFileSync(path.join(projectRoot, "node_modules", "electron", "package.json"), "utf8"));
  return pkg.version;
}

function nodeGypBin() {
  return path.join(projectRoot, "node_modules", ".bin", "node-gyp");
}

function archFlag(arch = process.arch) {
  if (arch === "x64" || arch === "arm64" || arch === "ia32" || arch === "armv7l") {
    return arch;
  }
  return process.arch;
}

// Rebuild better-sqlite3 against Electron's Node headers so the packaged app
// loads a native module whose NODE_MODULE_VERSION matches Electron (not the
// system Node that `npm install` used when `prebuild-install` downloaded a
// system-ABI binary). electron-builder's `npmRebuild` skips hoisted modules in
// this workspace monorepo, so we rebuild explicitly here before packaging.
function main() {
  const target = electronVersion();
  const arch = archFlag(process.argv[2]);
  const moduleDir = path.join(projectRoot, "node_modules", "better-sqlite3");

  const args = [
    "rebuild",
    "--release",
    `--target=${target}`,
    `--arch=${arch}`,
    "--runtime=electron",
    "--dist-url=https://electronjs.org/headers"
  ];

  console.log(`Rebuilding better-sqlite3 for Electron ${target} (${arch})...`);
  execFileSync(nodeGypBin(), args, {
    cwd: moduleDir,
    stdio: "inherit"
  });
  console.log("better-sqlite3 rebuilt for Electron.");
}

main();
