#!/usr/bin/env node
/**
 * Local "autopilot": env check + Supabase migrations + optional admin promotion.
 *
 * Prereqs (one-time):
 *   npx supabase login
 *   npx supabase link --project-ref YOUR_REF   (from Supabase → Project Settings → General)
 *
 * Usage:
 *   npm run autopilot
 *
 * Optional .env / .env.local:
 *   ADMIN_EMAIL=you@example.com   — after you've signed up once on /admin/login, promotes to admin
 *   SKIP_DB=1                     — only print env / hints, skip CLI database steps
 */

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')

function loadDotEnv() {
  for (const name of ['.env.local', '.env']) {
    const p = path.join(root, name)
    if (!fs.existsSync(p)) continue
    const text = fs.readFileSync(p, 'utf8')
    for (const line of text.split('\n')) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const eq = trimmed.indexOf('=')
      if (eq === -1) continue
      const key = trimmed.slice(0, eq).trim()
      let val = trimmed.slice(eq + 1).trim()
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1)
      }
      if (process.env[key] === undefined) process.env[key] = val
    }
  }
}

function runShell(label, command) {
  console.log(`\n▶ ${label}\n`)
  const r = spawnSync(command, {
    cwd: root,
    stdio: 'inherit',
    shell: true,
    env: { ...process.env },
  })
  return r.status === 0
}

loadDotEnv()

console.log('══════════════════════════════════════')
console.log('  ToolPulse autopilot (local + Supabase CLI)')
console.log('══════════════════════════════════════')

const missing = []
if (!process.env.VITE_SUPABASE_URL) missing.push('VITE_SUPABASE_URL')
if (!process.env.VITE_SUPABASE_ANON_KEY) missing.push('VITE_SUPABASE_ANON_KEY')

if (missing.length) {
  console.log('\n⚠ Missing in .env or .env.local:', missing.join(', '))
  console.log('   → Copy .env.example to .env and add your Supabase URL + anon key.')
} else {
  console.log('\n✓ VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set (local build / Vite).')
}

console.log(`
Netlify (still manual once — no API from this script):
  Site → Environment variables → add the same two as above.
  Optional: leave VITE_PUBLIC_SITE_URL unset (Netlify injects URL on build).
`)

if (process.env.SKIP_DB === '1') {
  console.log('\nSKIP_DB=1 — skipping migration push and admin SQL.\n')
  process.exit(missing.length ? 1 : 0)
}

if (!runShell('Supabase CLI available?', 'npx supabase --version')) {
  console.error('\nCould not run `npx supabase`. Check Node/npm and try again.\n')
  process.exit(1)
}

if (
  !runShell(
    'Push migrations to linked remote (`supabase db push --linked`)',
    'npx supabase db push --linked',
  )
) {
  console.log(`
If that failed:
  1. npx supabase login
  2. npx supabase link --project-ref <your-project-ref>
  3. npm run autopilot again

Project ref: Supabase dashboard → Project Settings → General → Reference ID
`)
  process.exit(1)
}

console.log('\n✓ Migrations applied (or already up to date).')

const adminEmail = (process.env.ADMIN_EMAIL || '').trim()
if (!adminEmail) {
  console.log(`
Next (optional):
  1. Deploy the site, open /admin/login, sign up once.
  2. Add to .env.local:  ADMIN_EMAIL=${'<your same email>'}
  3. Run:  npm run autopilot   again to promote that user to admin.

Or run the SQL in supabase/scripts/promote-admin.sql from the Supabase SQL Editor.
`)
  process.exit(missing.length ? 1 : 0)
}

const safe = adminEmail.replace(/'/g, "''")
const sql = `update public.profiles
set role = 'admin', updated_at = now()
where id = (select id from auth.users where lower(email) = lower('${safe}'));`

const tmp = path.join(os.tmpdir(), `toolpulse-promote-${Date.now()}.sql`)
fs.writeFileSync(tmp, sql, 'utf8')

const promoted = runShell(
  `Promote admin for ADMIN_EMAIL=${adminEmail}`,
  `npx supabase db query --linked --file "${tmp}"`,
)

try {
  fs.unlinkSync(tmp)
} catch {
  /* ignore */
}

if (!promoted) {
  console.log(`
"db query --linked" failed (login/link, or CLI version). Do this instead:
  • Supabase → SQL Editor → paste:

${sql}

  • Run after you have signed up on /admin/login with that email.
`)
  process.exit(1)
}

console.log(`
✓ Ran admin promotion SQL for: ${adminEmail}
  If Supabase said "Success. No rows returned", that user does not exist yet — sign up first, then run autopilot again.
`)

process.exit(missing.length ? 1 : 0)
