// Uso: node scripts/with-emulators.mjs <comando> [argumentos]
// Roda o comando com os emuladores de Auth e Firestore ligados, sempre num projeto demo.
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";

const env = { ...process.env };

if (process.platform === "win32") {
  // Em algumas máquinas o Java não abre sockets locais dentro de AppData\Local\Temp e o emulador não arranca.
  const socketDir = join("node_modules", ".cache", "java");
  mkdirSync(socketDir, { recursive: true });
  env.JAVA_TOOL_OPTIONS = `${env.JAVA_TOOL_OPTIONS ?? ""} -Djdk.net.unixdomain.tmpdir=${socketDir.replaceAll("\\", "/")}`;
}

const require = createRequire(import.meta.url);
const packageFile = require.resolve("firebase-tools/package.json");
const firebase = join(dirname(packageFile), require(packageFile).bin.firebase);
const command = process.argv.slice(2).map((arg) => (/^[\w./:=-]+$/.test(arg) ? arg : JSON.stringify(arg)));

const { status } = spawnSync(
  process.execPath,
  [
    relative(process.cwd(), firebase),
    "emulators:exec",
    "--project",
    "demo-hp-construcoes",
    "--only",
    "auth,firestore",
    command.join(" "),
  ],
  { stdio: "inherit", env },
);
process.exit(status ?? 1);
