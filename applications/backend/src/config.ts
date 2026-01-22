import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join, resolve } from "path";
import { existsSync } from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Try to load .env from multiple locations (for monorepo support)
// 1. Backend directory (applications/backend/.env)
const backendEnvPath = join(__dirname, "../../.env");
// 2. Root directory (for monorepo setups) - go up from src/ to root
const rootEnvPath = resolve(__dirname, "../../../../.env");
// 3. Current working directory
const cwdEnvPath = resolve(process.cwd(), ".env");
// 4. Also try going up from cwd to find root (when running from backend dir)
const cwdRootEnvPath = resolve(process.cwd(), "../../.env");

// Load .env files in order of preference (later ones won't override earlier ones)
// Try backend directory first
if (existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
}
// Try root directory (from file location)
if (existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath, override: false });
}
// Try current working directory
if (existsSync(cwdEnvPath)) {
  dotenv.config({ path: cwdEnvPath, override: false });
}
// Try root from cwd (when running from backend directory)
if (existsSync(cwdRootEnvPath)) {
  dotenv.config({ path: cwdRootEnvPath, override: false });
}

const requiredEnvVars = ["DATABASE_URL", "PORT", "CORS_ORIGIN"] as const;

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
}

export const config = {
  databaseUrl: process.env.DATABASE_URL!,
  port: parseInt(process.env.PORT!, 10),
  corsOrigin: process.env.CORS_ORIGIN!,
} as const;
