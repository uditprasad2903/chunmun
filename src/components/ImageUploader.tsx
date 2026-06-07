import { useState, useRef } from 'react';
import { X, ImagePlus, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
  label?: string;
}

export default function ImageUploader({ images, onChange, maxImages = 5, label = 'Upload Images' }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files) return;
    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      toast.error(`Maximum ${maxImages} images allowed`);
      return;
    }

    const validFiles = Array.from(files).filter((file) => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 5MB)`);
        return false;
      }
      return true;
    }).slice(0, remainingSlots);

    if (validFiles.length === 0) return;

    setUploading(true);
    const newImages: string[] = [];

    for (const file of validFiles) {
      try {
        const base64 = await fileToBase64(file);
        newImages.push(base64);
      } catch {
        toast.error(`Failed to process ${file.name}`);
      }
    }

    onChange([...images, ...newImages]);
    setUploading(false);
    toast.success(`${newImages.length} image(s) uploaded`);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    const updated = [...images];
    updated.splice(index, 1);
    onChange(updated);
    toast.success('Image removed');
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-gray-700 block">{label} <span className="text-gray-400">({images.length}/{maxImages})</span></label>

      {/* Image Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
          {images.map((img, i) => (
            <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200 group">
              <img src={img} alt={`Uploaded ${i + 1}`} className="w-full h-full object-cover" />
              <button
                onClick={() => removeImage(i)}
                className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X size={12} />
              </button>
              {i === 0 && (
                <span className="absolute bottom-1 left-1 text-[10px] bg-pink-500 text-white px-1.5 py-0.5 rounded font-medium">Featured</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Upload Area */}
      {images.length < maxImages && (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            isDragging ? 'border-pink-500 bg-pink-50' : 'border-gray-300 hover:border-pink-400 hover:bg-gray-50'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          {uploading ? (
            <Loader2 size={24} className="mx-auto text-pink-500 animate-spin mb-2" />
          ) : (
            <ImagePlus size={24} className="mx-auto text-gray-400 mb-2" />
          )}
          <p className="text-sm text-gray-600 font-medium">
            {uploading ? 'Uploading...' : 'Click or drag images here'}
          </p>
          <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP up to 5MB</p>
        </div>
      )}
    </div>
  );
}
