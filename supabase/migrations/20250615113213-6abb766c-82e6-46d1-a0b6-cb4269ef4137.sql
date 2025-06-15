
-- Create images table to store multiple images per listing
CREATE TABLE public.images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  listing_id UUID NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  filename TEXT NOT NULL,
  file_size INTEGER,
  mime_type TEXT,
  alt_text TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security
ALTER TABLE public.images ENABLE ROW LEVEL SECURITY;

-- Create policies for images table
CREATE POLICY "Users can view images for active listings" 
  ON public.images 
  FOR SELECT 
  USING (
    EXISTS (
      SELECT 1 FROM public.listings l 
      WHERE l.id = images.listing_id 
      AND (l.status = 'active' OR l.owner_id = auth.uid())
    )
  );

CREATE POLICY "Users can manage images for their own listings" 
  ON public.images 
  FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM public.listings l 
      WHERE l.id = images.listing_id 
      AND l.owner_id = auth.uid()
    )
  );

-- Create index for better performance
CREATE INDEX idx_images_listing_id ON public.images(listing_id);
CREATE INDEX idx_images_primary ON public.images(listing_id, is_primary) WHERE is_primary = true;

-- Add function to ensure only one primary image per listing
CREATE OR REPLACE FUNCTION public.ensure_single_primary_image()
RETURNS TRIGGER AS $$
BEGIN
  -- If setting this image as primary, unset all other primary images for this listing
  IF NEW.is_primary = true THEN
    UPDATE public.images 
    SET is_primary = false 
    WHERE listing_id = NEW.listing_id 
    AND id != NEW.id 
    AND is_primary = true;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to maintain single primary image constraint
CREATE TRIGGER trigger_ensure_single_primary_image
  BEFORE INSERT OR UPDATE ON public.images
  FOR EACH ROW
  EXECUTE FUNCTION public.ensure_single_primary_image();
