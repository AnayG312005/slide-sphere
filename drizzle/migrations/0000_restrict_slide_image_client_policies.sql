DROP POLICY IF EXISTS "slide-images deny client select" ON storage.objects;
DROP POLICY IF EXISTS "slide-images deny client insert" ON storage.objects;
DROP POLICY IF EXISTS "slide-images deny client update" ON storage.objects;
DROP POLICY IF EXISTS "slide-images deny client delete" ON storage.objects;

CREATE POLICY "slide-images deny client select"
ON storage.objects AS RESTRICTIVE FOR SELECT
TO anon, authenticated
USING (bucket_id <> 'slide-images');

CREATE POLICY "slide-images deny client insert"
ON storage.objects AS RESTRICTIVE FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id <> 'slide-images');

CREATE POLICY "slide-images deny client update"
ON storage.objects AS RESTRICTIVE FOR UPDATE
TO anon, authenticated
USING (bucket_id <> 'slide-images')
WITH CHECK (bucket_id <> 'slide-images');

CREATE POLICY "slide-images deny client delete"
ON storage.objects AS RESTRICTIVE FOR DELETE
TO anon, authenticated
USING (bucket_id <> 'slide-images');