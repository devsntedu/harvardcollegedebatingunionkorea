-- Admin site: pages, version history, pictures, and registration follow-up.
-- Run once, after debate_harvard_registrations.sql. It only adds debate_ tables and functions.
-- To let someone in: create the user in Supabase (Authentication > Users), then run
--   insert into public.debate_admins (user_id) select id from auth.users where email = 'name@example.com';
begin;

create table public.debate_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- One row per page, plus one menu per part of the site. `draft` holds changes that aren't published yet.
create table public.debate_pages (
  id uuid primary key default gen_random_uuid(),
  seed_key text unique check (char_length(seed_key) between 1 and 60),
  area text not null check (area in ('home', 'ytn', 'harvard')),
  kind text not null check (kind in ('page', 'menu')),
  draft jsonb check (pg_column_size(draft) < 1000000),
  draft_rev integer not null default 0,
  draft_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now()
);

-- Every publish keeps a full copy. Live = the newest version whose publish_at has passed,
-- so a scheduled version goes live by itself.
create table public.debate_page_versions (
  page_id uuid not null references public.debate_pages (id) on delete restrict,
  version integer not null,
  doc jsonb not null check (pg_column_size(doc) < 1000000),
  note text not null default '' check (char_length(note) <= 300),
  author text not null default '' check (char_length(author) <= 100),
  publish_at timestamptz not null default now(),
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid() references auth.users (id) on delete set null,
  primary key (page_id, version)
);

create table public.debate_media (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('image', 'video', 'file')),
  src text not null unique check (char_length(src) <= 500),
  name text not null check (char_length(name) between 1 and 200),
  width integer,
  height integer,
  size integer not null,
  hidden_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.debate_harvard_registrations
  add column status text not null default 'new' check (status in ('new', 'payment_sent', 'paid', 'confirmed', 'cancelled')),
  add column notes text not null default '' check (char_length(notes) <= 2000);

-- Only people listed in debate_admins get past these rules.
alter table public.debate_admins enable row level security;
alter table public.debate_pages enable row level security;
alter table public.debate_page_versions enable row level security;
alter table public.debate_media enable row level security;
revoke all on public.debate_admins, public.debate_pages, public.debate_page_versions, public.debate_media from anon, authenticated;
grant select on public.debate_admins to authenticated;
grant select, insert, update on public.debate_pages, public.debate_media to authenticated;
grant select, insert on public.debate_page_versions to authenticated;
grant update (cancelled_at) on public.debate_page_versions to authenticated;
grant select, update (status, notes) on public.debate_harvard_registrations to authenticated;

create policy "Admins can see their own entry" on public.debate_admins
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Debate admins" on public.debate_pages for all to authenticated
  using ((select auth.uid()) in (select user_id from public.debate_admins))
  with check ((select auth.uid()) in (select user_id from public.debate_admins));
create policy "Debate admins" on public.debate_page_versions for all to authenticated
  using ((select auth.uid()) in (select user_id from public.debate_admins))
  with check ((select auth.uid()) in (select user_id from public.debate_admins));
create policy "Debate admins" on public.debate_media for all to authenticated
  using ((select auth.uid()) in (select user_id from public.debate_admins))
  with check ((select auth.uid()) in (select user_id from public.debate_admins));
create policy "Debate admins can read" on public.debate_harvard_registrations for select to authenticated
  using ((select auth.uid()) in (select user_id from public.debate_admins));
create policy "Debate admins can follow up" on public.debate_harvard_registrations for update to authenticated
  using ((select auth.uid()) in (select user_id from public.debate_admins))
  with check ((select auth.uid()) in (select user_id from public.debate_admins));

-- What visitors see: published content only, never drafts or upcoming versions.
create function public.debate_site() returns jsonb
language sql stable security definer set search_path = '' as $$
  with live as (
    select distinct on (p.id) p.id, p.seed_key, p.area, p.kind, v.doc
    from public.debate_pages p
    join public.debate_page_versions v on v.page_id = p.id
    where p.archived_at is null and v.cancelled_at is null and v.publish_at <= now()
    order by p.id, v.version desc
  )
  select jsonb_build_object(
    'pages', coalesce((select jsonb_agg(to_jsonb(live)) from live), '[]'),
    'redirects', coalesce((
      select jsonb_agg(jsonb_build_object('slug', r.slug, 'id', r.page_id)) from (
        select distinct on (v.doc->>'slug') v.doc->>'slug' as slug, v.page_id
        from public.debate_page_versions v
        join live on live.id = v.page_id
        where live.kind = 'page' and v.cancelled_at is null and v.publish_at <= now()
          and v.doc->>'slug' not in (select l.doc->>'slug' from live l where l.kind = 'page')
        order by v.doc->>'slug', v.publish_at desc
      ) r
    ), '[]')
  );
$$;

create function public.debate_is_admin() returns boolean
language sql stable set search_path = '' as $$
  select exists (select 1 from public.debate_admins where user_id = (select auth.uid()));
$$;

-- Copies the built-in pages in, the first time the admin site is opened.
create function public.debate_seed(p_pages jsonb) returns void
language plpgsql set search_path = '' as $$
declare
  item jsonb;
  new_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('debate_seed'));
  if exists (select 1 from public.debate_pages) then return; end if;
  for item in select * from jsonb_array_elements(p_pages) loop
    -- clock_timestamp keeps the pages in this order when they are listed.
    insert into public.debate_pages (seed_key, area, kind, created_at)
    values (item->>'key', item->>'area', item->>'kind', clock_timestamp()) returning id into new_id;
    insert into public.debate_page_versions (page_id, version, doc, note)
    values (new_id, 1, item->'doc', 'Original');
  end loop;
end $$;

create function public.debate_list_pages() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', p.id, 'key', p.seed_key, 'area', p.area, 'kind', p.kind,
    'archived', p.archived_at is not null,
    'hasDraft', p.draft is not null, 'draftAt', p.draft_at,
    'title', coalesce(p.draft, last.doc)->>'title',
    'slug', coalesce(p.draft, last.doc)->>'slug',
    'liveSlug', live.doc->>'slug', 'liveAt', live.publish_at,
    'scheduledAt', case when last.publish_at > now() then last.publish_at end
  ) order by p.created_at, p.seed_key), '[]')
  from public.debate_pages p
  left join lateral (
    select v.doc, v.publish_at from public.debate_page_versions v
    where v.page_id = p.id and v.cancelled_at is null order by v.version desc limit 1
  ) last on true
  left join lateral (
    select v.doc, v.publish_at from public.debate_page_versions v
    where v.page_id = p.id and v.cancelled_at is null and v.publish_at <= now() order by v.version desc limit 1
  ) live on true;
$$;

-- Everything the editor needs: the draft, or the newest version when there is no draft.
create function public.debate_get_page(p_id uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', p.id, 'key', p.seed_key, 'area', p.area, 'kind', p.kind,
    'archived', p.archived_at is not null, 'hasDraft', p.draft is not null, 'rev', p.draft_rev,
    'doc', coalesce(p.draft, (
      select v.doc from public.debate_page_versions v
      where v.page_id = p.id and v.cancelled_at is null order by v.version desc limit 1)),
    'versions', coalesce((
      select jsonb_agg(jsonb_build_object(
        'version', v.version, 'note', v.note, 'author', v.author, 'publishAt', v.publish_at,
        'scheduled', v.publish_at > now()) order by v.version desc)
      from public.debate_page_versions v where v.page_id = p.id and v.cancelled_at is null), '[]')
  )
  from public.debate_pages p where p.id = p_id;
$$;

create function public.debate_get_version(p_id uuid, p_version integer) returns jsonb
language sql stable set search_path = '' as $$
  select doc from public.debate_page_versions where page_id = p_id and version = p_version;
$$;

create function public.debate_create_page(p_area text, p_doc jsonb) returns uuid
language sql set search_path = '' as $$
  insert into public.debate_pages (area, kind, draft, draft_at) values (p_area, 'page', p_doc, now()) returning id;
$$;

-- p_rev is the draft the editor started from. A mismatch means someone else saved in between.
create function public.debate_save_draft(p_id uuid, p_doc jsonb, p_rev integer) returns integer
language plpgsql set search_path = '' as $$
declare
  new_rev integer;
begin
  update public.debate_pages set draft = p_doc, draft_rev = draft_rev + 1, draft_at = now()
  where id = p_id and draft_rev = p_rev returning draft_rev into new_rev;
  if new_rev is null then raise exception 'debate_conflict'; end if;
  return new_rev;
end $$;

create function public.debate_discard_draft(p_id uuid, p_rev integer) returns void
language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from public.debate_page_versions where page_id = p_id and cancelled_at is null) then
    raise exception 'debate_never_published';
  end if;
  update public.debate_pages set draft = null, draft_rev = draft_rev + 1 where id = p_id and draft_rev = p_rev;
  if not found then raise exception 'debate_conflict'; end if;
end $$;

-- Turns the draft into a new version, now or at p_at. Replaces any version still waiting to go live.
create function public.debate_publish(p_id uuid, p_rev integer, p_note text, p_author text, p_at timestamptz) returns integer
language plpgsql set search_path = '' as $$
declare
  page public.debate_pages;
  new_doc jsonb;
  new_version integer;
begin
  -- One publish at a time, so two pages can't take the same address.
  perform pg_advisory_xact_lock(hashtext('debate_publish'));
  select * into page from public.debate_pages where id = p_id and draft_rev = p_rev for update;
  if page.id is null then raise exception 'debate_conflict'; end if;
  new_doc := coalesce(page.draft, (
    select v.doc from public.debate_page_versions v
    where v.page_id = p_id and v.cancelled_at is null order by v.version desc limit 1));
  if new_doc is null then raise exception 'debate_nothing_to_publish'; end if;
  if page.kind = 'page' and exists (
    select 1 from public.debate_pages p
    join lateral (
      select v.doc, v.publish_at from public.debate_page_versions v
      where v.page_id = p.id and v.cancelled_at is null
      order by v.version desc limit 2
    ) v on true
    where p.id <> p_id and p.kind = 'page' and p.archived_at is null
      and lower(v.doc->>'slug') = lower(new_doc->>'slug')
      and (v.publish_at > now() or v.doc = (
        select l.doc from public.debate_page_versions l
        where l.page_id = p.id and l.cancelled_at is null and l.publish_at <= now()
        order by l.version desc limit 1))
  ) then raise exception 'debate_address_taken'; end if;

  update public.debate_page_versions set cancelled_at = now()
  where page_id = p_id and cancelled_at is null and publish_at > now();
  select coalesce(max(version), 0) + 1 into new_version from public.debate_page_versions where page_id = p_id;
  insert into public.debate_page_versions (page_id, version, doc, note, author, publish_at)
  values (p_id, new_version, new_doc, coalesce(p_note, ''), coalesce(p_author, ''), greatest(coalesce(p_at, now()), now()));
  update public.debate_pages set draft = null, draft_rev = draft_rev + 1, archived_at = null where id = p_id;
  return new_version;
end $$;

-- Stops a scheduled version. Its content goes back to being the draft, unless there is a newer draft.
create function public.debate_cancel_schedule(p_id uuid) returns void
language plpgsql set search_path = '' as $$
declare
  waiting jsonb;
begin
  update public.debate_page_versions set cancelled_at = now()
  where page_id = p_id and cancelled_at is null and publish_at > now() returning doc into waiting;
  if waiting is null then raise exception 'debate_not_scheduled'; end if;
  update public.debate_pages set draft = coalesce(draft, waiting), draft_rev = draft_rev + 1, draft_at = now() where id = p_id;
end $$;

create function public.debate_set_archived(p_id uuid, p_archived boolean) returns void
language plpgsql set search_path = '' as $$
begin
  if not p_archived and exists (
    select 1 from public.debate_list_pages() l, jsonb_array_elements(l) o, jsonb_array_elements(l) me
    where me->>'id' = p_id::text and o->>'id' <> p_id::text and o->>'kind' = 'page'
      and not (o->>'archived')::boolean and lower(o->>'liveSlug') = lower(me->>'liveSlug')
  ) then raise exception 'debate_address_taken'; end if;
  update public.debate_pages set archived_at = case when p_archived then now() end
  where id = p_id and kind = 'page' and seed_key is distinct from 'home';
end $$;

create function public.debate_list_media() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(m) order by m.created_at desc), '[]')
  from public.debate_media m where hidden_at is null;
$$;

create function public.debate_add_media(p_item jsonb) returns void
language sql set search_path = '' as $$
  insert into public.debate_media (kind, src, name, width, height, size)
  values (p_item->>'kind', p_item->>'src', p_item->>'name', (p_item->>'width')::integer, (p_item->>'height')::integer, (p_item->>'size')::integer);
$$;

-- Takes a file out of the picker. The file itself stays, because pages and old versions may use it.
create function public.debate_hide_media(p_id uuid) returns void
language sql set search_path = '' as $$
  update public.debate_media set hidden_at = now() where id = p_id;
$$;

create function public.debate_list_registrations() returns jsonb
language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]') from public.debate_harvard_registrations r;
$$;

create function public.debate_update_registration(p_id uuid, p_status text, p_notes text) returns void
language plpgsql set search_path = '' as $$
begin
  update public.debate_harvard_registrations set status = p_status, notes = p_notes where id = p_id;
  if not found then raise exception 'debate_not_found'; end if;
end $$;

-- Functions are open to everyone by default, so close them and reopen only what's needed.
do $$
declare
  fn regprocedure;
begin
  for fn in select p.oid::regprocedure from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname like 'debate\_%'
  loop
    execute format('revoke all on function %s from public, anon', fn);
    execute format('grant execute on function %s to authenticated', fn);
  end loop;
end $$;
grant execute on function public.debate_site() to anon;

commit;
