import { copyFileSync, mkdirSync } from "node:fs";

mkdirSync("dist/data", { recursive: true });
copyFileSync("src/data/query.json", "dist/data/query.json");
