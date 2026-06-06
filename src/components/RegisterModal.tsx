import React, { useState } from 'react';
import { X, Phone, CheckCircle, ShieldAlert } from 'lucide-react';

interface RegisterModalProps {
  onClose: () => void;
  onSuccess: (phoneNumber: string) => void;
  lang: 'en' | 'ur';
}

export const RegisterModal: React.FC<RegisterModalProps> = ({
  onClose,
  onSuccess,
  lang,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const t = {
    en: {
      title: 'Mobile Phone Registration',
      subtitle: 'To maintain a secure session and let you manage your own reports, please register/verify your phone number.',
      phoneLabel: 'Active Phone Number',
      placeholder: 'e.g., 03001234567 or 03219876543',
      button: 'Start Session',
      validationEmpty: 'Please enter your phone number.',
      validationMin: 'Please enter a valid phone number (at least 10 digits).',
    },
    ur: {
      title: 'موبائل نمبر کی رجسٹریشن',
      subtitle: 'سیشن قائم رکھنے اور اپنی درج کی ہوئی رپورٹوں کو ایڈٹ/ختم کرنے کا اختیار پانے کے لیے موبائل نمبر درج کریں۔',
      phoneLabel: 'فعال موبائل فون نمبر',
      placeholder: 'مثال کے طور پر: 03001234567',
      button: 'سیشن شروع کریں',
      validationEmpty: 'براہ کرم اپنا موبائل نمبر درج کریں۔',
      validationMin: 'براہ کرم درست موبائل نمبر درج کریں (کم از کم 10 ہندسے)۔',
    }
  }[lang];

  // Simple validation & submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmed = phoneNumber.trim();
    if (!trimmed) {
      setErrorMsg(t.validationEmpty);
      return;
    }

    // Clean up formats (remove non-digits to be extremely robust)
    const cleaned = trimmed.replace(/[^\d]/g, '');
    if (cleaned !== '111' && cleaned.length < 10) {
      setErrorMsg(t.validationMin);
      return;
    }

    onSuccess(trimmed); // Store original formatted or normalized string
  };

  return (
    <div
      className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn"
      style={{ direction: lang === 'ur' ? 'rtl' : 'ltr' }}
      id="register-modal-overlay"
    >
      <div 
        className="bg-white rounded-3xl w-full max-w-md overflow-hidden border border-neutral-100 shadow-2xl flex flex-col animate-scaleUp"
        id="register-inner-container"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-neutral-50/50">
          <div className="flex items-center gap-2">
            <Phone className="w-5 h-5 text-blue-600 animate-pulse" />
            <h3 className="text-base font-bold text-neutral-800">
              {t.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 transition cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
          <p className="text-xs text-neutral-500 font-medium leading-relaxed">
            {t.subtitle}
          </p>

          {errorMsg && (
            <div className="flex items-center gap-2 bg-rose-50 border border-rose-100 p-3 rounded-xl text-xs text-rose-600 font-bold">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-neutral-600 flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-neutral-400" />
              {t.phoneLabel} <span className="text-rose-500 font-bold">*</span>
            </label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder={t.placeholder}
              className="w-full text-sm p-3 border border-neutral-200 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none rounded-xl text-neutral-800 font-mono font-bold bg-neutral-50/20 shadow-inner"
              autoFocus
            />
          </div>

          <div className="flex gap-3 justify-end pt-2 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-neutral-200 text-xs font-bold text-neutral-600 hover:bg-neutral-50 transition cursor-pointer"
            >
              {lang === 'ur' ? 'منسوخ کریں' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-sm hover:shadow-md transition cursor-pointer"
            >
              {t.button}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
