import React, { useState, useEffect, useRef } from 'react';
import { MissingPersonPost, PersonStatus } from '../types';
import { Translations } from '../translations';
import { getPhotoUrl } from '../utils';
import { X, Upload, Check, AlertCircle, Phone, MapPin, User, Settings2 } from 'lucide-react';

interface PostFormModalProps {
  post?: MissingPersonPost | null; // If valid, we are in Edit mode
  onSave: (data: {
    fullName: string;
    photo: string;
    address: string;
    phoneNumber: string;
    status: PersonStatus;
  }) => void;
  onClose: () => void;
  lang: 'en' | 'ur';
  t: Translations;
  currentUserPhone: string | null;
}

export const PostFormModal: React.FC<PostFormModalProps> = ({
  post,
  onSave,
  onClose,
  lang,
  t,
  currentUserPhone,
}) => {
  const isEdit = !!post;

  // Form states
  const [fullName, setFullName] = useState('');
  const [photo, setPhoto] = useState('');
  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [status, setStatus] = useState<PersonStatus>('Not Found');

  // Validation, errors
  const [errorMsg, setErrorMsg] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (post) {
      setFullName(post.fullName);
      setPhoto(post.photo);
      setAddress(post.address);
      setPhoneNumber(post.phoneNumber);
      setStatus(post.status);
    } else {
      // Defaults for creation - automatically use verified session number if active
      setFullName('');
      setPhoto('');
      setAddress('');
      setPhoneNumber(currentUserPhone || '');
      setStatus('Not Found');
    }
    setErrorMsg('');
  }, [post, currentUserPhone]);


  // Convert uploaded image file to base64 and upload to Cloudinary
  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMsg(lang === 'ur' ? 'براہ کرم صرف تصویر فائل اپ لوڈ کریں۔' : 'Please upload an image file only.');
      return;
    }
    
    // File size limit (~2MB)
    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg(lang === 'ur' ? 'تصویر ۲ ایم بی سے چھوٹی ہونی چاہیے۔' : 'Image must be smaller than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      if (e.target?.result) {
        const base64Data = e.target.result as string;
        setIsUploading(true);
        setErrorMsg(lang === 'ur' ? 'تصویر اپلوڈ ہو رہی ہے...' : 'Uploading image to Cloudinary...');
        
        try {
          const response = await fetch('/api/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ image: base64Data }),
          });

          if (!response.ok) {
            throw new Error(lang === 'ur' ? 'تصویر کی اپ لوڈ ناکام رہی۔' : 'Image upload failed on server.');
          }

          const result = await response.json();
          if (result.url) {
            setPhoto(result.url);
            setErrorMsg('');
          } else {
            throw new Error('No URL returned from upload server');
          }
        } catch (error: any) {
          console.error('File upload error:', error);
          setErrorMsg(lang === 'ur' ? 'سرور سے رابطہ ناکام رہا یا غلطی پیش آئی۔' : `Upload failed: ${error.message || 'Please check your connection.'}`);
        } finally {
          setIsUploading(false);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  // Manual select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // Drag and drop support
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  // Submit check
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim()) {
      setErrorMsg(lang === 'ur' ? 'براہ کرم مکمل نام درج کریں۔' : 'Please enter full name.');
      return;
    }
    if (!photo) {
      setErrorMsg(lang === 'ur' ? 'براہ کرم تلاش کرنے کے لیے تصویر اپ لوڈ کریں۔' : 'Please upload a photograph for the search.');
      return;
    }
    if (!address.trim()) {
      setErrorMsg(lang === 'ur' ? 'براہ کرم جائے وقوعہ یا پتہ درج کریں۔' : 'Please enter last seen address.');
      return;
    }
    if (!phoneNumber.trim()) {
      setErrorMsg(lang === 'ur' ? 'براہ کرم فون نمبر درج کریں۔' : 'Please enter contact phone number.');
      return;
    }

    // Submit payload
    onSave({
      fullName: fullName.trim(),
      photo,
      address: address.trim(),
      phoneNumber: phoneNumber.trim(),
      status,
    });
  };

  return (
    <div
      className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn"
      style={{ direction: lang === 'ur' ? 'rtl' : 'ltr' }}
      id="post-form-modal-overlay"
    >
      <div 
        className="bg-white rounded-3xl w-full max-w-lg overflow-hidden border border-neutral-100 shadow-2xl flex flex-col my-8 animate-scaleUp"
        id="post-form-inner-container"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-neutral-50/50">
          <div>
            <h3 className="text-lg font-bold text-neutral-800">
              {isEdit ? t.updatePost : t.createPost}
            </h3>
            <p className="text-xs text-neutral-500 font-medium">
              {isEdit ? 'Correct details & status updates' : 'Add details to help the community search'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal body & Form */}
        <form onSubmit={handleSubmit} className="flex-1 p-6 overflow-y-auto flex flex-col gap-5">
          {errorMsg && (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 p-3 rounded-xl text-xs text-rose-600 font-bold" id="form-error-banner">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Full Name field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
              <User className="w-4 h-4 text-neutral-400" />
              {t.fullName} <span className="text-rose-500 font-bold">*</span>
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder={t.fullNamePlaceholder}
              className="w-full text-sm p-3 border border-neutral-200 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 outline-none rounded-xl text-neutral-800 font-medium bg-neutral-50/20 shadow-inner"
            />
          </div>

          {/* Photograph Selection & Upload Dropzone container */}
          <div className="flex flex-col gap-2 bg-neutral-50/50 p-4 rounded-2xl border border-neutral-100">
            <label className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-neutral-400" />
              {t.photo} <span className="text-rose-500 font-bold">*</span>
            </label>

            {/* Drag and drop custom file upload */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-5 text-center flex flex-col items-center justify-center cursor-pointer transition ${
                isDragging
                  ? 'border-emerald-500 bg-emerald-50/30'
                  : 'border-neutral-300 hover:border-neutral-400 bg-white/50'
              }`}
              id="photo-drag-dropzone"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />

              {isUploading ? (
                <div className="flex flex-col items-center gap-2 py-4">
                  <span className="w-8 h-8 rounded-full border-2 border-slate-300 border-t-blue-600 animate-spin mb-2" />
                  <span className="text-xs font-bold text-slate-600 animate-pulse">
                    {lang === 'ur' ? 'تصویر کلاؤڈ نری پر اپلوڈ ہو رہی ہے...' : 'Securely uploading to Cloudinary...'}
                  </span>
                </div>
              ) : photo ? (
                <div className="flex flex-col items-center gap-2">
                  <img
                    src={getPhotoUrl(photo)}
                    alt="Uploaded preview"
                    className="w-24 h-24 rounded-lg object-cover border shadow-inner"
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> {lang === 'ur' ? 'تصویر کامیابی سے منتخب ہو گئی۔' : 'Photo selected successfully. Click to change.'}
                  </span>
                </div>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-neutral-400 mb-2 animate-bounce" />
                  <span className="text-xs font-extrabold text-neutral-600 block">
                    {t.photoUploadPlaceholder}
                  </span>
                  <span className="text-[10px] text-neutral-400 font-medium mt-1">
                    Supports JPG, PNG (Max Size: 2MB)
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Last Seen Address Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-neutral-400" />
              {t.address} <span className="text-rose-500 font-bold">*</span>
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.addressPlaceholder}
              className="w-full text-sm p-3 border border-neutral-200 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 outline-none rounded-xl text-neutral-800 font-medium bg-neutral-50/20 shadow-inner"
            />
          </div>

          {/* Contact Phone Number Field */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-neutral-400" />
              {t.phone} <span className="text-rose-500 font-bold">*</span>
            </label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder={t.phonePlaceholder}
              readOnly={!!currentUserPhone}
              className={`w-full text-sm p-3 border outline-none rounded-xl text-neutral-800 font-semibold shadow-inner ${
                currentUserPhone
                  ? 'bg-neutral-100 border-neutral-200 cursor-not-allowed text-neutral-500'
                  : 'bg-neutral-50/20 border-neutral-200 focus:ring-1 focus:ring-rose-500 focus:border-rose-500'
              }`}
            />
            {currentUserPhone && (
              <span className="text-[10px] text-emerald-600 font-extrabold flex items-center gap-1 mt-0.5" id="verified-phone-status-badge">
                <Check className="w-3.5 h-3.5" />
                {lang === 'ur' 
                  ? 'رجسٹرڈ موبائل نمبر خود بخود منسلک ہو گیا ہے۔' 
                  : 'Verified phone session is automatically linked.'}
              </span>
            )}
          </div>

          {/* Status Select Field (Only if editing, as new is Not Found) */}
          {isEdit && (
            <div className="flex flex-col gap-2 bg-neutral-50 p-4 border border-neutral-100 rounded-2xl">
              <label className="text-xs font-extrabold text-neutral-600 flex items-center gap-1.5">
                <Settings2 className="w-4 h-4 text-neutral-400" />
                {t.statusLabel}
              </label>

              <div className="grid grid-cols-2 gap-3 mt-1 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setStatus('Not Found')}
                  className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition cursor-pointer ${
                    status === 'Not Found'
                      ? 'bg-rose-50 border-rose-200 text-rose-700 font-extrabold shadow-xs'
                      : 'bg-white border-neutral-200 text-neutral-500 hover:border-neutral-300'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${status === 'Not Found' ? 'bg-rose-500' : 'bg-neutral-300'}`}></span>
                  {t.statusNotFound}
                </button>

                <button
                  type="button"
                  onClick={() => setStatus('Found')}
                  className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition cursor-pointer ${
                    status === 'Found'
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700 font-extrabold shadow-xs'
                      : 'bg-white border-neutral-200 text-neutral-500 hover:border-neutral-300'
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${status === 'Found' ? 'bg-emerald-500' : 'bg-neutral-300'}`}></span>
                  {t.statusFound}
                </button>
              </div>
            </div>
          )}

          {/* Buttons footer inside layout for native overflow bounds */}
          <div className="flex gap-3 justify-end pt-4 mt-2 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-3 rounded-xl border border-neutral-200 text-xs font-bold text-neutral-600 hover:bg-neutral-50 transition min-w-[100px] cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className={`px-6 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-xs font-bold text-white shadow-sm hover:shadow-md transition min-w-[120px] cursor-pointer ${
                isUploading ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isUploading ? (lang === 'ur' ? 'اپلوڈ ہو رہا ہے...' : 'Uploading...') : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
