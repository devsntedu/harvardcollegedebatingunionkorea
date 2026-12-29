-- Registrations from /harvardcollegedebatingunionkorea/register.
-- Run once in the Supabase SQL Editor. It only adds this one table.
-- The website may add rows but cannot read, change or delete them.
create table public.debate_harvard_registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event text not null check (char_length(event) between 1 and 100),
  division text not null check (division in ('junior', 'senior')),
  teams text not null check (char_length(teams) between 1 and 300),
  contact_name text not null check (char_length(contact_name) between 1 and 300),
  email text not null check (char_length(email) between 3 and 300),
  mobile text not null check (char_length(mobile) between 1 and 300),
  messenger text check (char_length(messenger) between 1 and 300),
  student_representative text not null check (char_length(student_representative) between 1 and 300),
  relationship text not null check (char_length(relationship) between 1 and 300),
  -- Version of the privacy notice the visitor agreed to (lib/harvard-privacy.ts).
  privacy_version text check (char_length(privacy_version) between 1 and 20),
  -- Required by the website. Left optional here so older versions of the site can still save.
  school text check (char_length(school) between 1 and 300),
  grade text check (char_length(grade) between 1 and 300)
);

alter table public.debate_harvard_registrations enable row level security;

revoke all on public.debate_harvard_registrations from anon, authenticated;
grant insert (event, division, teams, contact_name, email, mobile, messenger, student_representative, relationship, privacy_version, school, grade)
  on public.debate_harvard_registrations to anon;

create policy "Website can add registrations"
  on public.debate_harvard_registrations for insert to anon with check (true);
