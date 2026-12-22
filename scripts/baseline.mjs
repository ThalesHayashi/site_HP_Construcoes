// Mede build, bundle e consultas. Uso: npm run baseline
// Tudo local: dados falsos, projeto demo e emulador. Serve para comparar antes e depois, não como tempo de produção.
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, doc, getDocs, limit, orderBy, query, setDoc, Timestamp, where } from "firebase/firestore";

const median = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
const outDir = "node_modules/.cache/baseline";
const env = { ...process.env };
for (const name of ["API_KEY", "AUTH_DOMAIN", "PROJECT_ID", "APP_ID"]) env[`VITE_FIREBASE_${name}`] = "demo";
env.VITE_ADMIN_EMAIL = "admin@example.com";

const builds = [];
for (let run = 0; run < 5; run++) {
  const start = performance.now();
  const { status, stderr } = spawnSync(
    process.execPath,
    ["node_modules/vite/bin/vite.js", "build", "--outDir", outDir, "--emptyOutDir"],
    { env, encoding: "utf8" },
  );
  if (status !== 0) throw new Error(stderr);
  builds.push(performance.now() - start);
}
console.log(`Build (mediana de 5): ${(median(builds) / 1000).toFixed(1)} s`);

const html = readFileSync(join(outDir, "index.html"), "utf8");
for (const file of readdirSync(outDir, { recursive: true }).toSorted()) {
  const path = join(outDir, file);
  if (!statSync(path).isFile()) continue;
  const content = readFileSync(path);
  const initial = html.includes(file.replaceAll("\\", "/")) ? "inicial" : "";
  console.log(`${file.padEnd(40)} ${content.length} B, gzip ${gzipSync(content).length} B ${initial}`);
}

const rules = readFileSync("firestore.rules", "utf8");
const email = rules.match(/request\.auth\.token\.email == '([^']+)'/)[1];
const environment = await initializeTestEnvironment({ projectId: "demo-hp-baseline", firestore: { rules } });
await environment.clearFirestore();
await environment.withSecurityRulesDisabled(async (context) => {
  const day = 24 * 60 * 60 * 1000;
  await Promise.all(
    Array.from({ length: 500 }, (_, index) =>
      setDoc(doc(context.firestore(), "quoteRequests", randomUUID()), {
        name: `Cliente ${index}`,
        details: "x".repeat(500),
        createdAt: Timestamp.fromMillis(Date.now() - index * 60_000),
        expiresAt: Timestamp.fromMillis(Date.now() + 730 * day),
      }),
    ),
  );
});

const time = async (build) => {
  const times = [];
  for (let run = 0; run < 11; run++) {
    const context = environment.authenticatedContext(`admin-${randomUUID()}`, { email, email_verified: true });
    const quotes = collection(context.firestore(), "quoteRequests");
    const start = performance.now();
    await getDocs(build(quotes));
    times.push(performance.now() - start);
  }
  return `${median(times).toFixed(0)} ms`;
};
console.log("Consultas no emulador, 500 pedidos, ligação nova (mediana de 11):");
console.log(`  lista de 100: ${await time((quotes) => query(quotes, orderBy("createdAt", "desc"), limit(100)))}`);
console.log(
  `  expirados: ${await time((quotes) => query(quotes, where("expiresAt", "<=", Timestamp.now()), limit(500)))}`,
);
await environment.cleanup();
process.exit(0);
