import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { env } from "../config/env.js";
import { PrismaClient } from "../generated/prisma/client.js";

// Prisma 7 connects to MySQL through a driver adapter.
// Build the adapter options from the single DATABASE_URL env var.
const dbUrl = new URL(env.DATABASE_URL);

// Hosted MySQL providers usually require TLS. Prisma's CLI (migrations) reads the
// `sslaccept` URL parameter, so we honour the same one here to keep a single URL:
//   ?sslaccept=strict                -> TLS, verify the server certificate
//   ?sslaccept=accept_invalid_certs  -> TLS, skip verification
const sslAccept = dbUrl.searchParams.get("sslaccept");

const adapter = new PrismaMariaDb({
  host: dbUrl.hostname,
  port: Number(dbUrl.port) || 3306,
  user: decodeURIComponent(dbUrl.username),
  password: decodeURIComponent(dbUrl.password),
  database: dbUrl.pathname.slice(1),
  connectionLimit: 5,
  ssl: sslAccept ? { rejectUnauthorized: sslAccept === "strict" } : undefined,
});

// One shared client for the whole app.
export const prisma = new PrismaClient({ adapter });
