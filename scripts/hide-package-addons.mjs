import { neon } from '@neondatabase/serverless'
import { readFileSync } from 'node:fs'

function loadEnv() {
  try {
    const raw = readFileSync('.env.local', 'utf8')
    for (const line of raw.split(/\r?\n/)) {
      const match = line.match(/^DATABASE_URL=(.*)$/)
      if (match) return match[1].trim().replace(/^["']|["']$/g, '')
    }
  } catch {
    return process.env.DATABASE_URL
  }
  return process.env.DATABASE_URL
}

const sql = neon(loadEnv())
await sql`ALTER TABLE package_services ADD COLUMN IF NOT EXISTS visible boolean NOT NULL DEFAULT true`
await sql`UPDATE package_services SET visible = false WHERE role <> 'included' AND included = false`
const rows = await sql`SELECT role, visible, count(*)::int AS n FROM package_services GROUP BY role, visible ORDER BY role, visible`
console.log(JSON.stringify(rows))
