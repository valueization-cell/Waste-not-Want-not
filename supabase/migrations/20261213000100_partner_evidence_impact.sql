-- Additive operational layer for partner routing, evidence uploads, and auditable impact.
-- This migration preserves all existing tables and records.

create table if not exists public.partner_routes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  material_listing_id uuid references public.material_listings(id) on delete set null,
  partner_name text not null check (char_length(partner_name) between 2 and 180),
  partner_type text not null default 'reuse'
    check (partner_type in ('reuse','food_recovery','donation','recycling','other')),
  partner_website text check (partner_website is null or char_length(partner_website) <= 500),
  destination_city text check (destination_city is null or char_length(destination_city) <= 100),
  route_status text not null default 'proposed'
    check (route_status in ('proposed','accepted','declined','completed','cancelled')),
  notes text check (notes is null or char_length(notes) <= 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists partner_routes_owner_created_idx
  on public.partner_routes(owner_id, created_at desc);
create index if not exists partner_routes_material_idx
  on public.partner_routes(material_listing_id);

alter table public.partner_routes enable row level security;
drop policy if exists "Owners manage their partner routes" on public.partner_routes;
create policy "Owners manage their partner routes"
  on public.partner_routes for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check (
    (select auth.uid()) = owner_id
    and (material_listing_id is null or exists (
      select 1 from public.material_listings m
      where m.id = material_listing_id and m.owner_id = (select auth.uid())
    ))
  );

create table if not exists public.evidence_files (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  material_listing_id uuid references public.material_listings(id) on delete set null,
  partner_route_id uuid references public.partner_routes(id) on delete set null,
  evidence_type text not null default 'other'
    check (evidence_type in ('photo','receipt','weight_ticket','acceptance_confirmation','other')),
  storage_path text not null unique,
  original_filename text not null check (char_length(original_filename) between 1 and 255),
  mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp','application/pdf')),
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 10485760),
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  constraint evidence_has_parent check (material_listing_id is not null or partner_route_id is not null)
);

create index if not exists evidence_files_owner_created_idx
  on public.evidence_files(owner_id, created_at desc);
create index if not exists evidence_files_material_idx
  on public.evidence_files(material_listing_id);
create index if not exists evidence_files_route_idx
  on public.evidence_files(partner_route_id);

alter table public.evidence_files enable row level security;
drop policy if exists "Owners manage their evidence metadata" on public.evidence_files;
drop policy if exists "Owners read their evidence metadata" on public.evidence_files;
drop policy if exists "Owners add unverified evidence metadata" on public.evidence_files;
drop policy if exists "Owners delete their evidence metadata" on public.evidence_files;
create policy "Owners read their evidence metadata"
  on public.evidence_files for select to authenticated
  using ((select auth.uid()) = owner_id);
create policy "Owners add unverified evidence metadata"
  on public.evidence_files for insert to authenticated
  with check (
    (select auth.uid()) = owner_id and verified = false
    and (material_listing_id is null or exists (
      select 1 from public.material_listings m
      where m.id = material_listing_id and m.owner_id = (select auth.uid())
    ))
    and (partner_route_id is null or exists (
      select 1 from public.partner_routes r
      where r.id = partner_route_id and r.owner_id = (select auth.uid())
    ))
  );
create policy "Owners delete their evidence metadata"
  on public.evidence_files for delete to authenticated
  using ((select auth.uid()) = owner_id);

alter table public.impact_events
  add column if not exists owner_id uuid references auth.users(id) on delete set null,
  add column if not exists material_listing_id uuid references public.material_listings(id) on delete set null,
  add column if not exists partner_route_id uuid references public.partner_routes(id) on delete set null,
  add column if not exists evidence_file_id uuid references public.evidence_files(id) on delete set null,
  add column if not exists verification_status text not null default 'pending'
    check (verification_status in ('pending','verified','rejected'));

create index if not exists impact_events_owner_recorded_idx
  on public.impact_events(owner_id, recorded_at desc);
create index if not exists impact_events_verification_idx
  on public.impact_events(verified, recorded_at desc);

drop policy if exists "Owners can view their impact submissions" on public.impact_events;
create policy "Owners can view their impact submissions"
  on public.impact_events for select to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Owners can submit unverified impact records" on public.impact_events;
create policy "Owners can submit unverified impact records"
  on public.impact_events for insert to authenticated
  with check (
    (select auth.uid()) = owner_id
    and verified = false
    and verification_status = 'pending'
    and (material_listing_id is null or exists (
      select 1 from public.material_listings m
      where m.id = material_listing_id and m.owner_id = (select auth.uid())
    ))
    and (partner_route_id is null or exists (
      select 1 from public.partner_routes r
      where r.id = partner_route_id and r.owner_id = (select auth.uid())
    ))
    and (evidence_file_id is null or exists (
      select 1 from public.evidence_files e
      where e.id = evidence_file_id and e.owner_id = (select auth.uid())
    ))
  );

-- Private evidence bucket. Object paths must begin with the authenticated user's UUID.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('material-evidence', 'material-evidence', false, 10485760,
        array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do update
set public = false,
    file_size_limit = 10485760,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','application/pdf'];

drop policy if exists "Users upload their own evidence" on storage.objects;
create policy "Users upload their own evidence"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'material-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users read their own evidence" on storage.objects;
create policy "Users read their own evidence"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'material-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users update their own evidence" on storage.objects;
create policy "Users update their own evidence"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'material-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'material-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists "Users delete their own evidence" on storage.objects;
create policy "Users delete their own evidence"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'material-evidence'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
