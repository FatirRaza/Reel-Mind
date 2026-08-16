-- ============================================================
-- Run this AFTER schema.sql, once you're ready to enable real
-- (non-mock) video generation. Creates a public storage bucket
-- that holds the video files Hugging Face generates.
-- ============================================================

insert into storage.buckets (id, name, public)
values ('videos', 'videos', true)
on conflict (id) do nothing;

create policy "Public read access to generated videos"
  on storage.objects for select
  using (bucket_id = 'videos');

create policy "Service role can upload videos"
  on storage.objects for insert
  with check (bucket_id = 'videos');
