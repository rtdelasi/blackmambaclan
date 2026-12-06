-- 003_storage.sql  (run in Supabase SQL editor)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
 ('avatars','avatars', true, 2097152, array['image/jpeg','image/png','image/webp']),
 ('media','media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "public read avatars" on storage.objects for select using (bucket_id = 'avatars');
create policy "public read media"   on storage.objects for select using (bucket_id = 'media');
create policy "staff write avatars" on storage.objects for insert with check (bucket_id = 'avatars' and public.is_staff());
create policy "staff update avatars" on storage.objects for update using (bucket_id = 'avatars' and public.is_staff());
create policy "staff delete avatars" on storage.objects for delete using (bucket_id = 'avatars' and public.is_staff());
create policy "staff write media"   on storage.objects for insert with check (bucket_id = 'media' and public.is_staff());
create policy "staff update media"  on storage.objects for update using (bucket_id = 'media' and public.is_staff());
create policy "staff delete media"  on storage.objects for delete using (bucket_id = 'media' and public.is_staff());
