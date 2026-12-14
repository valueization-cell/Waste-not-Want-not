-- Allow protected administrators to open private evidence objects for review.
drop policy if exists "Administrators read material evidence objects" on storage.objects;
create policy "Administrators read material evidence objects"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'material-evidence'
    and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
