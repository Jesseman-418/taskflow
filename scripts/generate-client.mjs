import { spawnSync } from "node:child_process";
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";

const schemaPath = "prisma/schema.prisma";
const hosted = /^postgres(?:ql)?:\/\//.test(process.env.DATABASE_URL ?? "");
const generatedPath = "prisma/hosted.generated.prisma";
if (hosted) {
  const schema = readFileSync(schemaPath, "utf8");
  writeFileSync(generatedPath, schema.replace('provider = "sqlite"', 'provider = "postgresql"'));
}

try {
  const result = spawnSync(
    process.execPath,
    ["node_modules/prisma/build/index.js", "generate", "--schema", hosted ? generatedPath : schemaPath],
    { stdio: "inherit" },
  );
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  if (hosted) unlinkSync(generatedPath);
}
