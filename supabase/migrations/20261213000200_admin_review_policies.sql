-- Admin-only review permissions. Admin role must be stored in auth.users.app_metadata.role.
-- User-editable raw_user_meta_data is deliberately not trusted for authorization.

create or replace function public.guard_business_verification_status()
returns trigger
language plpgsql
as $$
begin
  if old.verification_status is distinct from new.verification_status
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Business verification status can only be changed by an administrator';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_business_verification_status on public.business_profiles;
create trigger guard_business_verification_status
before update on public.business_profiles
for each row execute function public.guard_business_verification_status();

drop policy if exists "Administrators review business profiles" on public.business_profiles;
create policy "Administrators review business profiles"
  on public.business_profiles for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Administrators update business verification" on public.business_profiles;
create policy "Administrators update business verification"
  on public.business_profiles for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Administrators review evidence" on public.evidence_files;
create policy "Administrators review evidence"
  on public.evidence_files for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Administrators verify evidence" on public.evidence_files;
create policy "Administrators verify evidence"
  on public.evidence_files for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Administrators review impact submissions" on public.impact_events;
create policy "Administrators review impact submissions"
  on public.impact_events for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Administrators verify impact submissions" on public.impact_events;
create policy "Administrators verify impact submissions"
  on public.impact_events for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and verified = (verification_status = 'verified')
  );
