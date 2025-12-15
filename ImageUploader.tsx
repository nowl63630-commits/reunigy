import React, { useRef } from 'react';
import { UploadedImage } from '../types';
import { fileToBase64 } from '../services/geminiService';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

interface ImageUploaderProps {
  label: string;
  subLabel: string;
  image: UploadedImage | null;
  onImageChange: (image: UploadedImage | null) => void;
  disabled?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ 
  label, 
  subLabel, 
  image, 
  onImageChange,
  disabled = false
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const { base64, mimeType } = await fileToBase64(file);
        const previewUrl = URL.createObjectURL(file);
        onImageChange({
          file,
          previewUrl,
          base64,
          mimeType
        });
      } catch (err) {
        console.error("Error processing file", err);
      }
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onImageChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <div 
        onClick={() => !disabled && fileInputRef.current?.click()}
        className={`
          relative group cursor-pointer border-2 border-dashed rounded-2xl h-64 w-full 
          flex flex-col items-center justify-center transition-all duration-300
          ${image 
            ? 'border-brand-300 bg-white' 
            : 'border-brand-200 hover:border-brand-400 bg-brand-100/30 hover:bg-brand-100/50'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input 
          type="file" 
          ref={fileInputRef}
          onChange={handleFileSelect}
          accept="image/*"
          className="hidden"
          disabled={disabled}
        />

        {image ? (
          <div className="relative w-full h-full p-2">
            <img 
              src={image.previewUrl} 
              alt="Preview" 
              className="w-full h-full object-cover rounded-xl shadow-sm"
            />
            {!disabled && (
              <button 
                onClick={handleRemove}
                className="absolute top-4 right-4 bg-white/90 p-1.5 rounded-full text-brand-900 hover:text-red-600 shadow-md transition-colors"
              >
                <X size={20} />
              </button>
            )}
            <div className="absolute bottom-4 left-4 bg-white/90 px-3 py-1 rounded-full text-xs font-medium text-brand-900 shadow-sm">
              {label}
            </div>
          </div>
        ) : (
          <div className="text-center p-6 space-y-3">
            <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center mx-auto text-brand-500 group-hover:scale-110 transition-transform">
              <Upload size={24} />
            </div>
            <div>
              <p className="font-semibold text-brand-900">{label}</p>
              <p className="text-sm text-brand-500">{subLabel}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};