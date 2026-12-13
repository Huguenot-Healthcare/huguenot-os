-- Docs & files: edit and delete (13 Dec 2026). Same as the matching part of schema.sql; run once in the Supabase SQL editor.
-- A file on the Docs & files page may be edited or deleted by its owner, whoever added it, or an admin (records_guard
-- already enforces that on the doc row). This lets that person also remove the stored file once no doc points at it
-- any more (after a delete, or after "Replace file"), even when someone else uploaded it.
drop policy if exists "team files delete" on storage.objects;
create policy "team files delete" on storage.objects for delete to authenticated using (
  bucket_id = 'files' and public.can_write() and (
    owner_id = auth.uid()::text or public.is_admin()
    or (name like 'tasks/%' and not exists (select 1 from public.records r where r.coll = 'tasks' and r.id = split_part(name, '/', 2)))
    or (name not like 'tasks/%' and name not like 'chat/%'
        and not exists (select 1 from public.records r where r.coll = 'docs' and r.data ->> 'path' = name))
  )
);
