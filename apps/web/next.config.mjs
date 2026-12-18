import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const dataVersion = createHash("sha256")
  .update(readFileSync(new URL("./public/data/index.json", import.meta.url)))
  .digest("hex")
  .slice(0, 12);
export default {
  env: { NEXT_PUBLIC_ATLAS_DATA: dataVersion },
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
  trailingSlash: true,
  devIndicators: false,
};
