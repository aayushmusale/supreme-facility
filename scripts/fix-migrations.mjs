/**
 * Makes freshly generated Payload migrations loadable by plain Node (the CMS commands run without a TypeScript
 * loader because the usual one crashes on this Node version). Run automatically by `npm run cms:migrate:create`.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../src/migrations/", import.meta.url));
for (const file of readdirSync(dir)) {
  if (!file.endsWith(".ts")) continue;
  const path = join(dir, file);
  let text = readFileSync(path, "utf8");
  const before = text;
  if (file === "index.ts") {
    text = text.replace(/from '(\.\/[^']+?)(\.ts)?';/g, "from '$1.ts';");
  } else {
    text = text.replace(/import \{ MigrateUpArgs, MigrateDownArgs, sql \}/, "import { type MigrateUpArgs, type MigrateDownArgs, sql }");
  }
  if (text !== before) writeFileSync(path, text);
}
