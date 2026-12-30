import { existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { z } from 'zod'
if (existsSync('backend/.env')) process.loadEnvFile('backend/.env')
export const config = z
  .object({
    PORT: z.coerce.number().int().min(1024).max(65535).default(4100),
    REPAIR_AGENT: z.enum(['codex', 'local']).default('codex'),
    CODEX_MODEL: z
      .string()
      .regex(/^[A-Za-z0-9._-]*$/)
      .default(''),
    AGENT_TIMEOUT_MS: z.coerce.number().int().min(5000).max(180000).default(90000),
    MAX_ATTEMPTS: z.coerce.number().int().min(1).max(2).default(2),
    CHROMIUM_PATH: z.string().default(''),
  })
  .parse(process.env)
export const runtime = resolve('.runtime')
mkdirSync(runtime, { recursive: true, mode: 0o700 })
export class PublicError extends Error {}
export const explain = (err: unknown) =>
  err instanceof PublicError
    ? err.message
    : 'Internal check failed. Review the server log and try again.'
