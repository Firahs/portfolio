'use client';

import { useState, useRef } from 'react';
import { UploadCloud, CheckCircle, AlertCircle, Loader2, Image as ImageIcon, FileText, Trash2, RefreshCw } from 'lucide-react';

interface FileUploadProps {
  label: string;
  currentValue?: string;
  onUploaded: (url: string) => void;
  accept?: string;
  hint?: string;
}

export default function FileUpload({
  label,
  currentValue = '',
  onUploaded,
  accept = 'image/png,image/jpeg,image/webp,image/svg+xml,image/gif,application/pdf',
  hint = 'PNG, JPG, JPEG, WEBP or SVG (Max 5MB)',
}: FileUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError('File exceeds 5MB limit');
      return;
    }

    // Instant local preview
    if (file.type.startsWith('image/')) {
      const previewUrl = URL.createObjectURL(file);
      setLocalPreview(previewUrl);
    }

    setUploading(true);
    setError('');
    setSuccess(false);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Upload failed');
        setLocalPreview(null);
        return;
      }

      onUploaded(data.url);
      setLocalPreview(null);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to upload file');
      setLocalPreview(null);
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    onUploaded('');
    setLocalPreview(null);
    setError('');
    setSuccess(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const activeImage = localPreview || currentValue;

  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-mono text-[#A5A5A5] uppercase tracking-wider">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        {/* Preview thumbnail if image exists */}
        {activeImage ? (
          <div className="w-16 h-16 rounded-lg border border-[#303030] bg-[#0c0d0d] overflow-hidden flex items-center justify-center flex-shrink-0 relative group p-0.5">
            {activeImage.endsWith('.pdf') ? (
              <FileText size={24} className="text-[#D7FF00]" />
            ) : (
              <img
                src={activeImage}
                alt="Upload preview"
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            )}
            {localPreview && (
              <span className="absolute bottom-0 inset-x-0 bg-black/80 text-[8px] font-mono text-center text-[#D7FF00] py-0.5">
                Preview
              </span>
            )}
          </div>
        ) : (
          <div className="w-16 h-16 rounded-lg border border-dashed border-[#303030] bg-[#0c0d0d] flex items-center justify-center flex-shrink-0 text-[#555]">
            <ImageIcon size={20} />
          </div>
        )}

        <div className="flex-1 w-full space-y-1">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={currentValue}
              onChange={(e) => onUploaded(e.target.value)}
              placeholder="/images/... or /uploads/..."
              className="flex-1 px-3 py-1.5 bg-[#080909] border border-[#303030] rounded text-xs font-mono text-white focus:outline-none focus:border-[#D7FF00]"
            />

            <input
              ref={fileInputRef}
              type="file"
              accept={accept}
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-[#161818] border border-[#303030] hover:border-[#D7FF00] hover:text-[#D7FF00] rounded text-xs font-mono text-[#E0E0E0] flex items-center gap-1.5 transition-colors cursor-pointer flex-shrink-0"
              title={currentValue ? 'Replace Image' : 'Upload Image'}
            >
              {uploading ? (
                <>
                  <Loader2 size={13} className="animate-spin text-[#D7FF00]" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  {currentValue ? <RefreshCw size={13} /> : <UploadCloud size={14} />}
                  <span>{currentValue ? 'Replace' : 'Upload'}</span>
                </>
              )}
            </button>

            {currentValue && (
              <button
                type="button"
                onClick={handleRemove}
                className="px-2.5 py-1.5 bg-[#161818] border border-[#303030] hover:border-red-500/50 hover:bg-red-500/10 text-[#A5A5A5] hover:text-red-400 rounded text-xs font-mono flex items-center gap-1 transition-colors cursor-pointer flex-shrink-0"
                title="Remove Image"
              >
                <Trash2 size={13} />
                <span className="hidden sm:inline">Remove</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between text-[10px] text-[#777777] font-mono">
            <span>{hint}</span>
            {success && (
              <span className="text-lime-400 flex items-center gap-1">
                <CheckCircle size={12} /> Uploaded!
              </span>
            )}
            {error && (
              <span className="text-red-400 flex items-center gap-1">
                <AlertCircle size={12} /> {error}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
