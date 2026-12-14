create or replace function public.guard_business_verification_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.verification_status is distinct from new.verification_status
     and coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Business verification status can only be changed by an administrator';
  end if;
  return new;
end;
$$;
