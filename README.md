# HCDU X South Korea

Website of the Harvard College Debating Union, South Korea: <https://harvardcollegedebatingunionkorea.vercel.app>

It began as the `/harvardcollegedebatingunionkorea` section of [SNT Debate](https://github.com/devsntedu/SNTDebate), the site for the YTN competition.

| URL | What it is |
| --- | --- |
| `/` | Main page |
| `/korea-nationals` | Korea Nationals |
| `/tournament-guide` | Tournament Guide |
| `/gallery-and-archives` | Gallery and Archives |
| `/hwcsi` | Harvard College World Schools Invitational |
| `/register` | Registration form |
| `/privacy` | Privacy notice |
| `/admin` | Admin site |

**Built with:** Next.js (React, TypeScript), Supabase for data, Amazon S3 for uploaded pictures, Vercel for hosting.

## Editing the site

Sign in at `/admin` to change words, pictures, blocks, the menu and page addresses, add pages, schedule changes, restore old versions and follow up registrations. Nothing reaches visitors until someone presses **Publish**.

The admin screens are in English and Korean, switched with EN | KO. Every English phrase has its Korean in `lib/admin/ko.ts`.

The privacy notice (`lib/harvard-privacy.ts`) and the questions in the registration form (`lib/harvard-register.ts`) are changed in code. Each registration records which privacy notice was agreed to, and the answers must match the Google Form.

## Shared with SNT Debate

Both sites use the same Supabase project, which also belongs to SNT English. Every debate table and function starts with `debate_`.

- **Pages:** `debate_pages` holds both sites' pages. This site loads and edits only those with the area `harvard`.
- **Addresses:** these are saved with `harvardcollegedebatingunionkorea/` in front, as they were in SNT Debate. `lib/cms/address.ts` takes it off when loading and puts it back when saving. Old links that include it are redirected.
- **Admins:** anyone in `debate_admins` can sign in to both admin sites.
- **Uploads:** the picture library is shared, so removing a file from it removes it from both.
- **Changing the database affects both sites.** Check SNT Debate before changing a `debate_` table or function.

## Run locally

Needs Node.js 20.9 or newer. Copy `.env.example` to `.env.local` and fill it in first. Without the Supabase values, the site shows the original pages from `lib/cms/seeds.ts`.

```
npm install
npm run dev
```

Then open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the site for development |
| `npm run build` | Make the production build |
| `npm run start` | Run the production build locally |
| `npm run lint` | Check for code problems |
| `npm run typecheck` | Check TypeScript types |

## Deploy

Hosted on Vercel. Add the values from `.env.example` to the Vercel project before the first deployment.

The database is already set up. `supabase/` keeps the SQL it was made with, for reference: don't run it again. To let someone in to the admin site, see the top of `supabase/debate_admin.sql`.

## Project structure

```
app/
  layout.tsx, globals.css   Shared by every page
  [[...slug]]/              Every public page, found by its address
  privacy/                  Privacy notice
  admin/                    Sign-in, site view, editor, preview, registrations, uploads
components/
  cms/                      How blocks, sections and pages look
  admin/                    Admin screens. editor/ is the page and menu editor
  harvard/                  Registration form, guide contents
  layout/                   Menu and footer
lib/
  cms/                      Block types (schema.ts), addresses (address.ts), original pages (seeds.ts), loading
  admin/                    Saving, publishing, uploads and access checks
supabase/                   SQL for the debate_ tables
public/assets/              Logos, icons, and the original pictures and videos
z_RequirementsGatheringHarvard/   Text and files from the old Harvard site, for reference only
```

To add a block type: describe it in `lib/cms/schema.ts`, draw it in `components/cms/blocks.tsx`, and add its small picture in `components/admin/editor/Pickers.tsx`.
