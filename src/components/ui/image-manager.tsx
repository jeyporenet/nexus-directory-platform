import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Star, 
  StarOff, 
  Trash2, 
  Edit3, 
  Save, 
  X, 
  GripVertical 
} from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useListings } from '@/contexts/ListingContext';

interface Image {
  id: string;
  url: string;
  filename: string;
  alt_text: string | null;
  is_primary: boolean;
  order_index: number;
}

interface ImageManagerProps {
  images: Image[];
  listingId: string;
  onImagesUpdate: (images: Image[]) => void;
}

interface SortableImageProps {
  image: Image;
  onEdit: (id: string, altText: string) => void;
  onDelete: (id: string) => void;
  onSetPrimary: (id: string) => void;
  isEditing: boolean;
  onStartEdit: (id: string) => void;
  onStopEdit: () => void;
  editingAltText: string;
  onAltTextChange: (text: string) => void;
}

const SortableImage: React.FC<SortableImageProps> = ({
  image,
  onEdit,
  onDelete,
  onSetPrimary,
  isEditing,
  onStartEdit,
  onStopEdit,
  editingAltText,
  onAltTextChange,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: image.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Card ref={setNodeRef} style={style} className="overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start space-x-4">
          {/* Drag Handle */}
          <div 
            {...attributes} 
            {...listeners}
            className="cursor-grab active:cursor-grabbing mt-2"
          >
            <GripVertical className="h-5 w-5 text-gray-400" />
          </div>

          {/* Image */}
          <div className="relative flex-shrink-0">
            <img
              src={image.url}
              alt={image.alt_text || 'Business image'}
              className="w-20 h-20 object-cover rounded"
            />
            {image.is_primary && (
              <Badge className="absolute -top-1 -right-1 bg-primary">
                Primary
              </Badge>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {image.filename}
            </p>
            
            {isEditing ? (
              <div className="mt-2 space-y-2">
                <div>
                  <Label htmlFor="edit-alt" className="text-xs">Alt Text</Label>
                  <Input
                    id="edit-alt"
                    value={editingAltText}
                    onChange={(e) => onAltTextChange(e.target.value)}
                    placeholder="Describe this image..."
                    className="text-sm"
                  />
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    onClick={() => onEdit(image.id, editingAltText)}
                  >
                    <Save className="h-3 w-3 mr-1" />
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={onStopEdit}
                  >
                    <X className="h-3 w-3 mr-1" />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-1">
                <p className="text-xs text-gray-500">
                  {image.alt_text || 'No description'}
                </p>
              </div>
            )}
          </div>

          {/* Actions */}
          {!isEditing && (
            <div className="flex flex-col space-y-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onSetPrimary(image.id)}
                disabled={image.is_primary}
              >
                {image.is_primary ? (
                  <Star className="h-3 w-3 fill-current" />
                ) : (
                  <StarOff className="h-3 w-3" />
                )}
              </Button>
              
              <Button
                size="sm"
                variant="outline"
                onClick={() => onStartEdit(image.id)}
              >
                <Edit3 className="h-3 w-3" />
              </Button>
              
              <Button
                size="sm"
                variant="destructive"
                onClick={() => onDelete(image.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export const ImageManager: React.FC<ImageManagerProps> = ({
  images,
  listingId,
  onImagesUpdate,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingAltText, setEditingAltText] = useState('');
  const { toast } = useToast();
  const { refreshListing } = useListings();

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortedImages = [...images].sort((a, b) => a.order_index - b.order_index);

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = sortedImages.findIndex(img => img.id === active.id);
      const newIndex = sortedImages.findIndex(img => img.id === over.id);
      
      const newOrder = arrayMove(sortedImages, oldIndex, newIndex);
      
      // Update order_index for all images
      try {
        for (let i = 0; i < newOrder.length; i++) {
          await supabase
            .from('images')
            .update({ order_index: i + 1 })
            .eq('id', newOrder[i].id);
        }

        const updatedImages = newOrder.map((img, index) => ({
          ...img,
          order_index: index + 1
        }));

        onImagesUpdate(updatedImages);

        toast({
          title: "Order updated",
          description: "Image order has been saved.",
        });
      } catch (error) {
        console.error('Error updating image order:', error);
        toast({
          title: "Error",
          description: "Failed to update image order.",
          variant: "destructive",
        });
      }
    }
  };

  const handleEdit = async (id: string, altText: string) => {
    try {
      const { error } = await supabase
        .from('images')
        .update({ alt_text: altText })
        .eq('id', id);

      if (error) throw error;

      const updatedImages = images.map(img =>
        img.id === id ? { ...img, alt_text: altText } : img
      );
      onImagesUpdate(updatedImages);

      setEditingId(null);
      setEditingAltText('');

      toast({
        title: "Image updated",
        description: "Alt text has been saved.",
      });
    } catch (error) {
      console.error('Error updating image:', error);
      toast({
        title: "Error",
        description: "Failed to update image.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from('images')
        .delete()
        .eq('id', id);

      if (error) throw error;

      const updatedImages = images.filter(img => img.id !== id);
      onImagesUpdate(updatedImages);

      // Refresh the listing to update primary_photo if needed
      if (refreshListing) {
        await refreshListing(listingId);
      }

      toast({
        title: "Image deleted",
        description: "Image has been removed.",
      });
    } catch (error) {
      console.error('Error deleting image:', error);
      toast({
        title: "Error",
        description: "Failed to delete image.",
        variant: "destructive",
      });
    }
  };

  const handleSetPrimary = async (id: string) => {
    try {
      // First, unset all primary images for this listing
      await supabase
        .from('images')
        .update({ is_primary: false })
        .eq('listing_id', listingId);

      // Then set the selected image as primary
      const { error } = await supabase
        .from('images')
        .update({ is_primary: true })
        .eq('id', id);

      if (error) throw error;

      const updatedImages = images.map(img => ({
        ...img,
        is_primary: img.id === id
      }));
      onImagesUpdate(updatedImages);

      // Refresh the listing to update primary_photo
      if (refreshListing) {
        await refreshListing(listingId);
      }

      toast({
        title: "Primary image set",
        description: "This image is now the primary image for your listing.",
      });
    } catch (error) {
      console.error('Error setting primary image:', error);
      toast({
        title: "Error",
        description: "Failed to set primary image.",
        variant: "destructive",
      });
    }
  };

  const handleStartEdit = (id: string) => {
    const image = images.find(img => img.id === id);
    if (image) {
      setEditingId(id);
      setEditingAltText(image.alt_text || '');
    }
  };

  const handleStopEdit = () => {
    setEditingId(null);
    setEditingAltText('');
  };

  if (images.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No images uploaded yet.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Manage Images</h3>
        <p className="text-sm text-gray-500">
          Drag to reorder • {images.length} image{images.length !== 1 ? 's' : ''}
        </p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sortedImages.map(img => img.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {sortedImages.map((image) => (
              <SortableImage
                key={image.id}
                image={image}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onSetPrimary={handleSetPrimary}
                isEditing={editingId === image.id}
                onStartEdit={handleStartEdit}
                onStopEdit={handleStopEdit}
                editingAltText={editingAltText}
                onAltTextChange={setEditingAltText}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
};
