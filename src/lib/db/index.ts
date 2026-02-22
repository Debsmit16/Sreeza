import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Lazy DB initialization to avoid build-time errors
// when DATABASE_URL is not set
let _db: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
    if (!_db) {
        const sql = neon(process.env.DATABASE_URL!);
        _db = drizzle(sql, { schema });
    }
    return _db;
}

// Legacy export for backward compatibility
export const db = new Proxy({} as ReturnType<typeof drizzle<typeof schema>>, {
    get(_target, prop) {
        return (getDb() as any)[prop];
    },
});

export type DB = ReturnType<typeof getDb>;
