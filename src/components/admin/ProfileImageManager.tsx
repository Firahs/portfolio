'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import {
  UploadCloud,
  CheckCircle,
  AlertCircle,
  Loader2,
  RotateCcw,
  Sparkles,
  Camera,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

interface ProfileImageManagerProps {
  currentPortrait: string;
  onUpdate: (newUrl: string) => void;
  onSaveProfile?: () => Promise<void>;
  showToast?: (type: 'success' | 'error', msg: string) => void;
}

const DEFAULT_PORTRAIT = '/images/portrait.png';
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

export default function ProfileImageManager({
  currentPortrait,
  onUpdate,
  onSaveProfile,
  showToast,
}: ProfileImageManagerProps) {
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeImage = previewUrl || currentPortrait || DEFAULT_PORTRAIT;
  const isDefault = (currentPortrait || DEFAULT_PORTRAIT) === DEFAULT_PORTRAIT;

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      return 'Invalid file format. Allowed formats: PNG, JPG, JPEG, WEBP.';
    }
    if (file.size > MAX_FILE_SIZE) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      return `File size is ${sizeMB}MB. Maximum permitted size is 5MB.`;
    }
    return null;
  };

  const handleSelectFile = (file: File) => {
    const err = validateFile(file);
    if (err) {
      setError(err);
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }

    setError('');
    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleSelectFile(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleSelectFile(file);
  };

  const handleUploadAndSave = async () => {
    if (!selectedFile) return;

    setUploading(true);
    setError('');
    setSuccessMsg('');

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to upload image');
      }

      const uploadedUrl = data.url;
      onUpdate(uploadedUrl);
      setSelectedFile(null);
      setPreviewUrl(null);
      setSuccessMsg('Photograph uploaded and applied to profile!');
      showToast?.('success', 'Profile image uploaded successfully! Click "Save Changes" to publish.');
      if (onSaveProfile) {
        setTimeout(() => onSaveProfile(), 300);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to upload photo');
      showToast?.('error', err.message || 'Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const handleCancelSelection = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setError('');
  };

  const handleConfirmReset = () => {
    onUpdate(DEFAULT_PORTRAIT);
    setShowConfirmReset(false);
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    setSuccessMsg('Profile photo reset to default original portrait.');
    showToast?.('success', 'Profile image reset to default portrait.');
    if (onSaveProfile) {
      setTimeout(() => onSaveProfile(), 300);
    }
  };

  return (
    <div className="bg-[#111313] border border-[#303030] rounded-xl p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#252828] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Camera size={16} className="text-[#D7FF00]" />
            <h3 className="text-sm font-mono font-bold text-[#D7FF00] uppercase tracking-wider">
              Profile Image Management
            </h3>
          </div>
          <p className="text-xs text-[#8F9499] mt-0.5 font-sans">
            Manage your personal portrait displayed on the Cyber Terminal card (About page) and Hero section.
          </p>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          {isDefault ? (
            <span className="px-2.5 py-1 rounded bg-[#181B1C] border border-[#303030] text-[10px] font-mono text-[#A5A5A5] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
              Default Portrait
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded bg-[#D7FF00]/10 border border-[#D7FF00]/30 text-[10px] font-mono text-[#D7FF00] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D7FF00] animate-pulse" />
              Custom Photograph
            </span>
          )}
        </div>
      </div>

      {/* Main Grid: Live Preview & Upload Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Column: Live Cyber Terminal Avatar Preview (5 cols) */}
        <div className="md:col-span-5 bg-[#0A0C0C] border border-[#222526] rounded-xl p-4 flex flex-col items-center text-center relative overflow-hidden group">
          <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#D7FF00]/40 to-transparent" />
          
          <div className="text-[10px] font-mono text-[#6B7280] uppercase tracking-wider mb-3 flex items-center gap-1.5 w-full justify-between">
            <span className="flex items-center gap-1">
              <Sparkles size={11} className="text-[#D7FF00]" />
              <span>About Page Live Preview</span>
            </span>
            <span className="text-[#444]">CYBER_UI</span>
          </div>

          {/* Avatar Ring Preview */}
          <div className="relative my-2">
            <div className="w-28 h-28 rounded-full p-[2.5px] bg-gradient-to-b from-[#D7FF00] via-[#D7FF00]/60 to-[#262A2B] shadow-[0_0_24px_rgba(215,255,0,0.25)]">
              <div className="w-full h-full rounded-full overflow-hidden bg-[#0A0C0C] relative">
                <img
                  src={activeImage}
                  alt="Profile Avatar Preview"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/images/portrait.png';
                  }}
                  className="w-full h-full object-cover object-[center_14%] scale-110"
                />
              </div>
            </div>

            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-[#0A0C0C] border border-[#D7FF00]/60 rounded-full text-[9px] font-mono text-[#D7FF00] font-bold tracking-wider flex items-center gap-1 shadow-md whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D7FF00] animate-pulse" />
              <span>ONLINE</span>
            </div>
          </div>

          <div className="mt-3">
            <p className="text-white font-bold text-sm">MD. Shorif Mia</p>
            <p className="text-[11px] font-mono text-[#D7FF00] mt-0.5">@Mr.M33k // Firahs</p>
            <p className="text-[10px] font-mono text-[#777] mt-1.5 break-all max-w-[240px]">
              {selectedFile ? `Staged: ${selectedFile.name}` : currentPortrait}
            </p>
          </div>
        </div>

        {/* Right Column: Upload, Replace & Reset Actions (7 cols) */}
        <div className="md:col-span-7 space-y-4">
          {/* Drag & Drop Upload Zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-5 text-center transition-all cursor-pointer ${
              dragActive
                ? 'border-[#D7FF00] bg-[#D7FF00]/5'
                : 'border-[#303030] hover:border-[#D7FF00]/50 bg-[#0A0C0C]'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
              onChange={handleInputChange}
              className="hidden"
            />

            <UploadCloud size={28} className="text-[#D7FF00] mx-auto mb-2" />
            <p className="text-xs font-mono text-white font-semibold">
              Click to browse or drag &amp; drop new photo
            </p>
            <p className="text-[11px] font-mono text-[#777] mt-1">
              Supports PNG, JPG, JPEG, WEBP (Max 5MB)
            </p>
          </div>

          {/* Action Bar when a file is staged */}
          {selectedFile && (
            <div className="bg-[#161919] border border-[#D7FF00]/40 rounded-lg p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#D7FF00] font-bold flex items-center gap-1.5 truncate">
                  <Sparkles size={13} />
                  {selectedFile.name}
                </span>
                <span className="text-[#888] flex-shrink-0 ml-2">
                  {(selectedFile.size / 1024).toFixed(0)} KB
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleUploadAndSave}
                  className="flex-1 py-1.5 px-3 bg-[#D7FF00] text-black font-mono font-bold text-xs rounded hover:bg-[#c8ee00] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {uploading ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Uploading &amp; Applying...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud size={14} />
                      <span>Upload &amp; Apply Image</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={uploading}
                  onClick={handleCancelSelection}
                  className="py-1.5 px-3 bg-[#202424] text-[#A5A5A5] hover:text-white font-mono text-xs rounded border border-[#303030] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Reset to Default Button & Secondary Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#222526]">
            <div>
              <button
                type="button"
                onClick={() => setShowConfirmReset(true)}
                disabled={isDefault}
                className="py-1.5 px-3 rounded bg-[#181A1A] hover:bg-[#202324] border border-[#333738] hover:border-red-500/40 text-xs font-mono text-[#C5C5C5] hover:text-red-400 transition-colors flex items-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title={isDefault ? 'Default portrait is currently active' : 'Reset to default portrait'}
              >
                <RotateCcw size={13} />
                <span>Reset to Default Portrait</span>
              </button>
            </div>

            <div className="text-[10px] font-mono text-[#666] flex items-center gap-1">
              <ShieldCheck size={12} className="text-[#D7FF00]" />
              <span>Verified server-side signature validation</span>
            </div>
          </div>

          {/* Error & Success Messages */}
          {error && (
            <div className="bg-red-950/40 border border-red-500/50 rounded p-2.5 flex items-center gap-2 text-xs font-mono text-red-300">
              <AlertCircle size={14} className="flex-shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-lime-950/40 border border-[#D7FF00]/40 rounded p-2.5 flex items-center gap-2 text-xs font-mono text-lime-300">
              <CheckCircle size={14} className="flex-shrink-0 text-[#D7FF00]" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Confirmation Modal for Resetting to Default */}
      {showConfirmReset && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111313] border border-[#303030] rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-yellow-400">
              <AlertTriangle size={20} />
              <h4 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
                Confirm Profile Image Reset
              </h4>
            </div>

            <p className="text-xs text-[#B5B5B5] leading-relaxed font-sans">
              Are you sure you want to revert your profile image to the default high-resolution photograph (
              <span className="font-mono text-[#D7FF00]">/images/portrait.png</span>)?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmReset(false)}
                className="px-3.5 py-1.5 rounded bg-[#181B1C] hover:bg-[#202324] border border-[#303030] text-xs font-mono text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3.5 py-1.5 rounded bg-red-600 hover:bg-red-500 text-xs font-mono font-bold text-white transition-colors cursor-pointer shadow-lg"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
