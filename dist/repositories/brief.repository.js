import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
// briefs/ sa project root (src/repositories → ../../ at dist/repositories → ../../), kahit saan i-launch.
const defaultDir = fileURLToPath(new URL("../../briefs/", import.meta.url));
const briefsDir = process.env.BRIEFS_DIR && path.isAbsolute(process.env.BRIEFS_DIR) ? process.env.BRIEFS_DIR : defaultDir;
/** File access lang: walang parsing o business rules. */
export const briefRepository = {
    async readAll() {
        let names;
        try {
            names = await readdir(briefsDir);
        }
        catch {
            return []; // walang briefs folder
        }
        const files = names.filter((name) => name.toLowerCase().endsWith(".md")).sort();
        return Promise.all(files.map(async (filename) => ({
            filename,
            content: await readFile(path.join(briefsDir, filename), "utf8"),
        })));
    },
};
