import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));

export const UPLOADS_DIR = path.join(here, "..", "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
