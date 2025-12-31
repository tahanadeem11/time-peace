-- ============================================
-- SUPABASE STORAGE BUCKET SETUP
-- ============================================
-- This script creates the storage bucket for file uploads
-- Run this in your Supabase SQL Editor
-- ============================================

-- Create the 'uploads' storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'uploads',
  'uploads',
  true, -- Public bucket so files can be accessed via URL
  5242880, -- 5MB file size limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for the uploads bucket
-- Note: Since the admin panel uses custom auth, we'll allow public access
-- but secure it at the application level (admin routes are protected)

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Allow public uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public updates" ON storage.objects;
DROP POLICY IF EXISTS "Allow public deletes" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read access" ON storage.objects;

-- Allow public uploads (secured by admin panel authentication)
CREATE POLICY "Allow public uploads"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'uploads');

-- Allow public updates
CREATE POLICY "Allow public updates"
ON storage.objects FOR UPDATE
TO public
USING (bucket_id = 'uploads')
WITH CHECK (bucket_id = 'uploads');

-- Allow public deletes
CREATE POLICY "Allow public deletes"
ON storage.objects FOR DELETE
TO public
USING (bucket_id = 'uploads');

-- Allow public read access (since bucket is public)
CREATE POLICY "Allow public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'uploads');

-- ============================================
-- STORAGE SETUP COMPLETE
-- ============================================
-- The 'uploads' bucket is now ready to use!
-- 
-- Folder structure:
-- - uploads/favicons/ - For favicon files
-- - uploads/logos/ - For logo files
-- - uploads/pages/ - For page hero images
-- ============================================

