# Simpani Youth Club transparency portal
Next.js App Router + Supabase. Public dashboard `/`, admin `/admin`. No sample financial transactions.

## Setup
1. Create a Supabase project. Run schema.sql once in SQL Editor on a new project.
2. In Authentication > Users, create an administrator with email/password. Disable public signups in Auth settings. Copy the user's UUID. In SQL Editor run: `insert into public.admins(user_id) values ('YOUR-USER-UUID');` Replace placeholder. Only allowlisted users can write; public can read published data.
3. Copy .env.example to .env.local and set your project URL and public anon/publishable key. Never use a service-role key in frontend variables.
4. Use Node.js 22, run `npm install` then `npm run dev`. Test login, campaign edits and income/expense entries using a test project. Run `npm run build`.
5. Push this folder to a Git repository. Import it into Vercel, choose Next.js, set both environment variables from .env.example in Project Settings, and deploy. Alternatively run `npx vercel` and follow prompts, configure variables, then `npx vercel --prod`.
6. Open /admin and update the campaign and target before publishing actual financial records. Refresh the public page to see changes.

## Scope and safeguards
Campaign title/date/purpose/spending/target editable. Dates for transactions use Gregorian calendar; event date accepts Nepali text. Public records include names, title, category, amount and date. Publish only consented names; use Anonymous where needed. No deletion or editing of published transactions through CMS. Corrections, receipt uploads, multi-campaign support and formal audit history are not implemented. Database administrators should document any corrections separately. Enable backups, test access policies and use strong credentials before production. The seed campaign is editable and its planned spending is illustrative. No actual funds are collected through this site. This source has not been dependency-installed or deployed in the generation environment.
