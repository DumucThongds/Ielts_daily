import { neon } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-http";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const url = process.env.DATABASE_URL ?? "postgresql://user:pass@localhost/placeholder";

/** Neon (production) dùng driver HTTP; Postgres thường (máy local) dùng node-postgres. */
const isNeon = /neon\.tech|neon\.build/.test(url);
export const db = isNeon
  ? drizzleNeon(neon(url), { schema })
  : drizzlePg(new Pool({ connectionString: url }), { schema });
export { schema };
