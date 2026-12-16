import { fileURLToPath } from "node:url";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../generated/prisma/client.js";

// database.db sa project root (src/lib → ../../ at dist/lib → ../../),
// kahit saan i-launch ang server.
const defaultDbPath = fileURLToPath(new URL("../../database.db", import.meta.url));

// Gagamitin lang ang DATABASE_URL kung absolute ("file:/..."). Ang relative ay depende sa cwd.
const envUrl = process.env.DATABASE_URL;
const url = envUrl?.startsWith("file:/") ? envUrl : `file:${defaultDbPath}`;

export const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url }) });