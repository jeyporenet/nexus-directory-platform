
-- Create a function to sync primary photo with listings table
CREATE OR REPLACE FUNCTION public.sync_listing_primary_photo()
RETURNS TRIGGER AS $$
BEGIN
  -- Handle INSERT and UPDATE cases
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    -- If the new/updated image is primary, update the listing
    IF NEW.is_primary = true THEN
      UPDATE public.listings 
      SET primary_photo = NEW.url 
      WHERE id = NEW.listing_id;
    END IF;
    RETURN NEW;
  END IF;

  -- Handle DELETE case
  IF TG_OP = 'DELETE' THEN
    -- If the deleted image was primary, find another primary image or clear it
    IF OLD.is_primary = true THEN
      UPDATE public.listings 
      SET primary_photo = COALESCE(
        (SELECT url FROM public.images 
         WHERE listing_id = OLD.listing_id AND is_primary = true 
         ORDER BY order_index ASC 
         LIMIT 1),
        NULL
      )
      WHERE id = OLD.listing_id;
    END IF;
    RETURN OLD;
  END IF;

  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically sync primary photos
CREATE TRIGGER trigger_sync_listing_primary_photo
  AFTER INSERT OR UPDATE OR DELETE ON public.images
  FOR EACH ROW
  EXECUTE FUNCTION public.sync_listing_primary_photo();

-- Update existing listings with their primary photos
UPDATE public.listings 
SET primary_photo = (
  SELECT url 
  FROM public.images 
  WHERE images.listing_id = listings.id 
  AND images.is_primary = true 
  LIMIT 1
)
WHERE EXISTS (
  SELECT 1 
  FROM public.images 
  WHERE images.listing_id = listings.id 
  AND images.is_primary = true
);
