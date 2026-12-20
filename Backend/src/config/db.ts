import "dotenv/config";

import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const databaseUrl = process.env.DATABASE_URL;

console.log("DATABASE_URL loaded:", Boolean(databaseUrl));

if (databaseUrl) {
    const parsedUrl = new URL(databaseUrl);

    console.log(
        "Database password present:",
        parsedUrl.password.length > 0
    );
}

if (!databaseUrl) {
    throw new Error("DATABASE_URL is missing from .env file");
}

const adapter = new PrismaPg({
    connectionString: databaseUrl,
});

export const prisma = new PrismaClient({
    adapter,
});