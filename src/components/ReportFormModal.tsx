import React, { useState, useRef, useEffect } from 'react';
import { Translations } from '../translations';
import { getPhotoUrl } from '../utils';
import { X, Upload, Check, AlertCircle, Phone, MapPin, ClipboardList } from 'lucide-react';
import { FoundReport } from '../types';

interface ReportFormModalProps {
  report?: FoundReport | null;
  currentUserPhone: string | null;
  onSave: (data: {
    photo: string;
    phoneNumber: string;
    address: string;
    notes: string;
  }) => void;
  onClose: () => void;
  lang: 'en' | 'ur';
  t: Translations;
}

export const ReportFormModal: React.FC<ReportFormModalProps> = ({
  report,
  currentUserPhone,
  onSave,
  onClose,
  lang,
  t,
}) => {
  const isEdit = !!report;

  // Form states
  const [photo, setPhoto] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  // Diagnostics & Drag states
  const [errorMsg, setErrorMsg] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Prefill hook
  useEffect(() => {
    if (report) {
      setPhoto(report.photo);
      setPhoneNumber(report.phoneNumber);
      setAddress(report.address);
      setNotes(report.notes);
    } else {
      setPhoto('');
      setPhoneNumber(currentUserPhone || '');
      setAddress('');
      setNotes('');
    }
    setErrorMsg('');
  }, [report, currentUserPhone]);

  // Suggestive note examples helper
  const suggestionNotes = lang === 'ur' ? [
    'اس جگہ دیکھا گیا۔',
    'شخص صحت مند اور محفوظ لگتا ہے۔',
    'قریبی دکان پر انتظار کر رہے ہیں۔'
  ] : [
    'Seen at this location',
    'Person appears safe',
    'Waiting at nearby shop'
  ];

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!photo) {
      setErrorMsg(lang === 'ur' ? 'براہ کرم پائے جانے والے شخص کی تصویر اپ لوڈ کریں۔' : 'Please upload a photo of the person found.');
      return;
    }
    if (!address.trim()) {
      setErrorMsg(lang === 'ur' ? 'براہ کرم پتہ یا جگہ جہاں پایا گیا ہے درج کریں۔' : 'Please enter found location address.');
      return;
    }
    if (!phoneNumber.trim()) {
      setErrorMsg(lang === 'ur' ? 'براہ کرم رابطہ فون نمبر درج کریں۔' : 'Please enter contact phone number.');
      return;
    }
    if (!notes.trim()) {
      setErrorMsg(lang === 'ur' ? 'براہ کرم صورتحال اور احوال درج کریں۔' : 'Please enter notes about this person.');
      return;
    }

    onSave({
      photo,
      phoneNumber: phoneNumber.trim(),
      address: address.trim(),
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn"
      style={{ direction: lang === 'ur' ? 'rtl' : 'ltr' }}
      id="report-form-overlay"
    >
      <div 
        className="bg-white rounded-3xl w-full max-w-lg overflow-hidden border border-neutral-100 shadow-2xl flex flex-col my-8 animate-scaleUp"
        id="report-inner-container"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-neutral-50/50">
          <div>
            <h3 className="text-lg font-bold text-neutral-800">
              {t.reportFound}
            </h3>
            <p className="text-xs text-neutral-500 font-medium font-mono">
              Report physical sighting to help others locate them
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 p-6 overflow-y-auto flex flex-col gap-5">
          {errorMsg && (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 p-3 rounded-xl text-xs text-rose-600 font-bold" id="report-error-banner">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Sighting Photo Dropzone */}
          <div className="flex flex-col gap-2 bg-neutral-50/50 p-4 rounded-2xl border border-neutral-100">
            <label className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
              <Upload className="w-4 h-4 text-neutral-400" />
              {lang === 'ur' ? 'ملنے والے شخص کا حلیہ / تصویر' : 'Found Person Sighting Photo'} <span className="text-rose-500 font-bold">*</span>
            </label>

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
              id="report-photo-zone"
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
                  <span className="w-8 h-8 rounded-full border-2 border-slate-300 border-t-emerald-600 animate-spin mb-2" />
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

          {/* Found Place Location */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-neutral-400" />
              {lang === 'ur' ? 'جائے وقوعہ / پتہ جہاں پایا گیا' : 'Address / Location Found'} <span className="text-rose-500 font-bold">*</span>
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={lang === 'ur' ? 'مثال کے طور پر: قریبی دکان، گلبرگ لاہور' : 'e.g. Near Shell Station, Main Boulevard Gulberg'}
              className="w-full text-sm p-3 border border-neutral-200 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none rounded-xl text-neutral-800 font-medium bg-neutral-50/20 shadow-inner"
            />
          </div>

          {/* Sighter Phone Number */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-neutral-400" />
              {lang === 'ur' ? 'رابطہ نمبر (آپ کا فون)' : 'Your Sighting Contact Phone'} <span className="text-rose-500 font-bold">*</span>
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
                  : 'bg-neutral-50/20 border-neutral-200 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500'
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

          {/* Observations Notes Area */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-neutral-400" />
              {t.notes} <span className="text-rose-500 font-bold">*</span>
            </label>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.notesPlaceholder}
              className="w-full text-sm p-3 border border-neutral-200 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none rounded-xl text-neutral-800 font-medium bg-neutral-50/20 shadow-inner"
            />

            {/* Quick Sighting Notes suggestions as helpers */}
            <div className="flex flex-wrap gap-2 mt-1.5">
              {suggestionNotes.map((sgNote) => (
                <button
                  key={sgNote}
                  type="button"
                  onClick={() => setNotes(sgNote)}
                  className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100/60 border border-emerald-100 text-[10px] font-bold transition cursor-pointer"
                >
                  📝 {sgNote}
                </button>
              ))}
            </div>
          </div>

          {/* Action buttons */}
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
              className={`px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-sm hover:shadow-md transition min-w-[120px] cursor-pointer ${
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
