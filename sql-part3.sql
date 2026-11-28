-- =====================================================================
--  PART 3 – Soft delete (is_active) + resume uploads from the admin app
--  Run in: Supabase Dashboard → SQL Editor → New query → Run
--
--  Safe to run more than once: columns are only added if missing and
--  every policy is dropped (if it exists) before it is created again.
--
--  • Every table gets an "is_active" column (true = visible).
--  • "Removing" something sets is_active = false instead of deleting.
--  • The public website only sees active rows.
--  • Only the owner account can upload resume PDFs to Storage.
-- =====================================================================


-- 1. Add is_active (+ updated_at) to every table -----------------------
alter table public.projects add column if not exists is_active  boolean     not null default true;
alter table public.projects add column if not exists updated_at timestamptz not null default now();
alter table public.messages add column if not exists is_active  boolean     not null default true;
alter table public.resume   add column if not exists is_active  boolean     not null default true;


-- 2. Projects: public sees active only, owner sees everything ----------
drop policy if exists "Public can read projects"        on public.projects;
drop policy if exists "Public can read active projects" on public.projects;
drop policy if exists "Owner can read all projects"     on public.projects;
drop policy if exists "Owner can delete projects"       on public.projects;  -- soft delete only

create policy "Public can read active projects"
on public.projects
for select
to anon, authenticated
using (is_active);

create policy "Owner can read all projects"
on public.projects
for select
to authenticated
using ((auth.jwt() ->> 'email') = 'ezhilarasan19302@gmail.com');


-- 3. Messages: owner can archive (soft delete) ------------------------
drop policy if exists "Owner can update messages" on public.messages;
drop policy if exists "Owner can delete messages" on public.messages;  -- soft delete only

create policy "Owner can update messages"
on public.messages
for update
to authenticated
using      ((auth.jwt() ->> 'email') = 'ezhilarasan19302@gmail.com')
with check ((auth.jwt() ->> 'email') = 'ezhilarasan19302@gmail.com');


-- 4. Resume: public sees it only while active -------------------------
drop policy if exists "Public can read resume"        on public.resume;
drop policy if exists "Public can read active resume" on public.resume;

create policy "Public can read active resume"
on public.resume
for select
to anon, authenticated
using (is_active or (auth.jwt() ->> 'email') = 'ezhilarasan19302@gmail.com');


-- 5. Resume file uploads (Storage bucket "resume") ---------------------
drop policy if exists "Owner can upload resume files" on storage.objects;
drop policy if exists "Owner can update resume files" on storage.objects;

create policy "Owner can upload resume files"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'resume' and (auth.jwt() ->> 'email') = 'ezhilarasan19302@gmail.com');

create policy "Owner can update resume files"
on storage.objects
for update
to authenticated
using (bucket_id = 'resume' and (auth.jwt() ->> 'email') = 'ezhilarasan19302@gmail.com');


-- 6. Check the result (optional) --------------------------------------
-- select id, title, is_active from public.projects order by id;
-- select id, url, is_active from public.resume;
