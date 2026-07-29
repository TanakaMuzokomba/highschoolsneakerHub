
CREATE POLICY "Sneaker photos are publicly readable"
ON storage.objects FOR SELECT
USING (bucket_id = 'sneakers');

CREATE POLICY "Users can upload sneaker photos to their own folder"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'sneakers'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own sneaker photos"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'sneakers'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own sneaker photos"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'sneakers'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
