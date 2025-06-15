import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Upload, X, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/contexts/AuthContext';
import { useListings } from '@/contexts/ListingContext';

interface ImageUploadProps {
  listingId?: string;
  onImageUploaded?: (imageData: any) => void;
  maxImages?: number;
  currentImages?: any[];
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  listingId,
  onImageUploaded,
  maxImages = 10,
  currentImages = []
}) => {
  const [uploading, setUploading] = useState(false);
  const [previews, setPreviews] = useState<{ file: File; preview: string; altText: string }[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const { toast } = useToast();
  const { isAuthenticated, session } = useAuth();
  const { refreshListing } = useListings();

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadError(null);
    const remainingSlots = maxImages - currentImages.length - previews.length;
    const filesToProcess = acceptedFiles.slice(0, remainingSlots);

    if (acceptedFiles.length > remainingSlots) {
      toast({
        title: "Too many images",
        description: `You can only upload ${remainingSlots} more image(s).`,
        variant: "destructive",
      });
    }

    const newPreviews = filesToProcess.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      altText: ''
    }));

    setPreviews(prev => [...prev, ...newPreviews]);
  }, [maxImages, currentImages.length, previews.length, toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.webp']
    },
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: uploading || (currentImages.length + previews.length >= maxImages)
  });

  const removePreview = (index: number) => {
    setPreviews(prev => {
      const newPreviews = [...prev];
      URL.revokeObjectURL(newPreviews[index].preview);
      newPreviews.splice(index, 1);
      return newPreviews;
    });
  };

  const updateAltText = (index: number, altText: string) => {
    setPreviews(prev => 
      prev.map((item, i) => i === index ? { ...item, altText } : item)
    );
  };

  const uploadImages = async () => {
    // Authentication check
    if (!isAuthenticated || !session) {
      const error = "You must be logged in to upload images.";
      setUploadError(error);
      toast({
        title: "Authentication required",
        description: error,
        variant: "destructive",
      });
      return;
    }

    if (!listingId || previews.length === 0) {
      const error = "Listing ID is required and at least one image must be selected.";
      setUploadError(error);
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    setUploadError(null);

    try {
      console.log('=== Starting Frontend Image Upload Process ===');
      console.log('Authentication status:', isAuthenticated);
      console.log('Session exists:', !!session);
      console.log('User ID:', session?.user?.id);
      console.log('Number of images to upload:', previews.length);
      console.log('Listing ID:', listingId);

      for (let i = 0; i < previews.length; i++) {
        const { file, altText } = previews[i];
        const isPrimary = currentImages.length === 0 && i === 0;

        console.log(`--- Uploading image ${i + 1}/${previews.length} ---`);
        console.log('File details:', {
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          isPrimary,
          altText
        });

        const formData = new FormData();
        formData.append('file', file);
        formData.append('listingId', listingId);
        formData.append('isPrimary', isPrimary.toString());
        formData.append('altText', altText);

        console.log('FormData prepared, calling edge function...');

        // Get the current session to ensure we have a fresh access token
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        
        if (!currentSession?.access_token) {
          throw new Error('No valid session found. Please log in again.');
        }

        console.log('Using access token for authentication');

        const { data, error } = await supabase.functions.invoke('upload-image', {
          body: formData,
        });

        if (error) {
          console.error(`Upload error for image ${i + 1}:`, error);
          throw new Error(`Upload failed: ${error.message || 'Unknown error'}`);
        }

        if (!data) {
          console.error(`No data returned from upload function for image ${i + 1}`);
          throw new Error('No response data from upload function');
        }

        console.log(`Upload successful for image ${i + 1}:`, data);

        if (data?.image && onImageUploaded) {
          onImageUploaded(data.image);
        }
      }

      // Refresh the listing to update the primary_photo field in the context
      if (refreshListing) {
        await refreshListing(listingId);
      }

      // Clean up previews
      previews.forEach(({ preview }) => URL.revokeObjectURL(preview));
      setPreviews([]);

      toast({
        title: "Success",
        description: `${previews.length} image(s) uploaded successfully!`,
      });

      console.log('=== Frontend Image Upload Process Completed Successfully ===');

    } catch (error) {
      console.error('Frontend upload error:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to upload images. Please try again.';
      setUploadError(errorMessage);
      
      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const canUploadMore = currentImages.length + previews.length < maxImages;

  // Show authentication warning if not logged in
  if (!isAuthenticated) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            You must be logged in to upload images. Please log in and try again.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Display */}
      {uploadError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {uploadError}
          </AlertDescription>
        </Alert>
      )}

      {/* Upload Area */}
      {canUploadMore && (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-primary bg-primary/5'
              : 'border-gray-300 hover:border-gray-400'
          } ${uploading ? 'pointer-events-none opacity-50' : ''}`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center space-y-4">
            <Upload className="h-12 w-12 text-gray-400" />
            <div>
              <p className="text-lg font-medium text-gray-900">
                {isDragActive ? 'Drop images here' : 'Upload business images'}
              </p>
              <p className="text-sm text-gray-500">
                Drag & drop images here, or click to select files
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Supports JPEG, PNG, GIF, WebP up to 10MB each
              </p>
              <p className="text-xs text-gray-400">
                {currentImages.length + previews.length} / {maxImages} images
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Image Previews */}
      {previews.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Images to Upload</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {previews.map((item, index) => (
              <Card key={index} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="relative mb-3">
                    <img
                      src={item.preview}
                      alt="Preview"
                      className="w-full h-32 object-cover rounded"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2 h-8 w-8 p-0"
                      onClick={() => removePreview(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    {currentImages.length === 0 && index === 0 && (
                      <div className="absolute bottom-2 left-2 bg-primary text-primary-foreground text-xs px-2 py-1 rounded">
                        Primary
                      </div>
                    )}
                  </div>
                  <div>
                    <Label htmlFor={`alt-text-${index}`} className="text-sm">
                      Alt Text (Optional)
                    </Label>
                    <Input
                      id={`alt-text-${index}`}
                      value={item.altText}
                      onChange={(e) => updateAltText(index, e.target.value)}
                      placeholder="Describe this image..."
                      className="mt-1"
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Button
            onClick={uploadImages}
            disabled={uploading || previews.length === 0}
            className="w-full md:w-auto"
          >
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload {previews.length} Image{previews.length !== 1 ? 's' : ''}
              </>
            )}
          </Button>
        </div>
      )}

      {/* No upload area when at max capacity */}
      {!canUploadMore && (
        <div className="border-2 border-dashed border-gray-200 rounded-lg p-8 text-center">
          <ImageIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500">
            Maximum number of images reached ({maxImages})
          </p>
        </div>
      )}
    </div>
  );
};
