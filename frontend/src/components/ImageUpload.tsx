import React, { useState, useRef, type DragEvent, type ChangeEvent } from 'react';
import { UploadCloud, Image as ImageIcon, X, AlertTriangle } from 'lucide-react';

interface ImageUploadProps {
  onImageSelected: (file: File, dataUrl: string) => void;
  onError: (error: string) => void;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageSelected, onError }) => {
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Validate and handle file
  const processFile = (file: File) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      const errorMsg = "Unsupported file type! Please upload a JPG, PNG, or WEBP image.";
      onError(errorMsg);
      return;
    }

    // Cap at 10MB just as a good frontend sanity check
    if (file.size > 10 * 1024 * 1024) {
      const errorMsg = "File size exceeds 10MB. Please upload a smaller photo.";
      onError(errorMsg);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === 'string') {
        setSelectedFile(file);
        setPreviewUrl(e.target.result);
        onImageSelected(file, e.target.result);
      } else {
        onError("Failed to read the file.");
      }
    };
    reader.onerror = () => {
      onError("Error reading image file.");
    };
    reader.readAsDataURL(file);
  };

  // Drag handers
  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Input change handler
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Clear current image
  const clearSelection = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto flex flex-col items-center">
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`relative w-full aspect-[4/3] rounded-2xl border-2 border-dashed overflow-hidden flex flex-col items-center justify-center cursor-pointer transition-all duration-300 p-6 text-center ${
          dragActive
            ? 'border-indigo-400 bg-indigo-500/10 shadow-lg scale-[1.01] shadow-indigo-500/10'
            : 'border-slate-700 hover:border-indigo-500/50 bg-[#0d0925] hover:bg-[#110c2e]/60 hover:shadow-xl'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".jpg,.jpeg,.png,.webp,image/*"
          onChange={handleChange}
        />

        {previewUrl ? (
          // Preview state
          <div className="relative w-full h-full group flex items-center justify-center bg-black/40 rounded-xl overflow-hidden">
            <img
              src={previewUrl}
              alt="Face Preview"
              className="max-w-full max-h-full object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.02]"
            />
            {/* Overlay Details */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 text-left">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ImageIcon className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-mono font-medium text-slate-200 truncate max-w-[200px]">
                    {selectedFile?.name}
                  </span>
                </div>
                <span className="text-[10px] font-mono bg-indigo-500/30 border border-indigo-500/50 px-2 py-0.5 rounded-full text-indigo-300">
                  {selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB` : ''}
                </span>
              </div>
            </div>

            {/* Clear Button */}
            <button
              onClick={clearSelection}
              className="absolute top-4 right-4 p-2 bg-slate-900/90 hover:bg-red-500 hover:text-white border border-slate-800 text-slate-400 rounded-xl backdrop-blur-md shadow-lg transition duration-200"
              title="Remove image"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        ) : (
          // Empty upload prompt state
          <div className="flex flex-col items-center justify-center max-w-sm pointer-events-none">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 mb-4 shadow-inner">
              <UploadCloud className={`w-8 h-8 text-indigo-400 transition-transform duration-300 ${dragActive ? 'scale-110 -translate-y-1' : ''}`} />
            </div>
            <h3 className="text-lg font-semibold text-slate-200 mb-1">Upload Face Photo</h3>
            <p className="text-sm text-slate-400 mb-3 leading-relaxed">
              Drag and drop your image file here, or <span className="text-violet-400 font-medium font-sans">browse local files</span>
            </p>
            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 font-mono">
              <span>Supports JPG, PNG, WEBP</span>
              <span>•</span>
              <span>Max 10MB</span>
            </div>
          </div>
        )}
      </div>

      {previewUrl && (
        <div className="mt-4 flex items-center space-x-2 text-xs text-indigo-400 bg-indigo-500/5 border border-indigo-500/15 py-2 px-4 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-violet-400 shrink-0" />
          <span className="leading-relaxed">
            Ensure your photo is well-lit, faces straight ahead, and features no blocked facial attributes for optimal detection accuracy.
          </span>
        </div>
      )}
    </div>
  );
};
