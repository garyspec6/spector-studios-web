-- Create storage bucket for call sheets (optional - can also create in Dashboard: Storage)
-- Run in Supabase SQL Editor if you want to use file uploads

insert into storage.buckets (id, name, public)
values ('call-sheets', 'call-sheets', true)
on conflict (id) do nothing;

-- Allow authenticated users to upload to their own folder
create policy "Users can upload own call sheets"
on storage.objects for insert
to authenticated
with check (
  bucket_id = 'call-sheets' and
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Allow users to read their own files
create policy "Users can read own call sheets"
on storage.objects for select
to authenticated
using (
  bucket_id = 'call-sheets' and
  (storage.foldername(name))[1] = auth.uid()::text
);
