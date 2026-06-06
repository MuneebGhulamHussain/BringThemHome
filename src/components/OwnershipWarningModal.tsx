import React from 'react';
import { X, ShieldAlert, Phone } from 'lucide-react';

interface OwnershipWarningModalProps {
  onClose: () => void;
  lang: 'en' | 'ur';
  targetPhone: string;
  userPhone: string | null;
}

export const OwnershipWarningModal: React.FC<OwnershipWarningModalProps> = ({
  onClose,
  lang,
  targetPhone,
  userPhone,
}) => {
  const t = {
    en: {
      title: 'Ownership Verification Required',
      messageHead: 'Only the original creator of this missing person report is permitted to modify or delete it.',
      instruction1: 'This report was published under the contact phone number:',
      instruction2: 'Your current registered session phone is:',
      notRegistered: 'You do not have a registered phone session. Please register with the matching phone number first.',
      actionClose: 'Understand',
    },
    ur: {
      title: 'ملکیتی تصدیق درکار ہے',
      messageHead: 'صرف وہ فرد جس نے یہ رپورٹ درج کی تھی، اسے تبدیل کرنے یا ختم کرنے کا مجاز ہے۔',
      instruction1: 'یہ لاپتہ الرٹ اس رابطہ نمبر کے تحت شائع کیا گیا تھا:',
      instruction2: 'آپ کا موجودہ رجسٹرڈ فون سیشن ہے:',
      notRegistered: 'آپ کے پاس رجسٹرڈ فون سیشن نہیں ہے۔ براہ کرم مماثل فون نمبر کے ساتھ سیشن شروع کریں۔',
      actionClose: 'ٹھیک ہے / سمجھ گیا',
    }
  }[lang];

  return (
    <div
      className="fixed inset-0 bg-neutral-900/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn"
      style={{ direction: lang === 'ur' ? 'rtl' : 'ltr' }}
      id="ownership-warning-modal-overlay"
    >
      <div 
        className="bg-white rounded-3xl w-full max-w-md overflow-hidden border border-rose-100 shadow-2xl flex flex-col animate-scaleUp"
        id="ownership-warning-inner-container"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-rose-50 bg-rose-50/20">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-600 animate-pulse" />
            <h3 className="text-base font-bold text-rose-900">
              {t.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-rose-400 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer"
            aria-label="Close warning"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 flex flex-col gap-4 text-center">
          <p className="text-sm text-neutral-700 font-bold leading-normal">
            {t.messageHead}
          </p>

          <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex flex-col gap-3 font-medium text-xs text-neutral-600">
            <div className="flex flex-col gap-1 items-center">
              <span>{t.instruction1}</span>
              <span className="text-sm font-extrabold text-neutral-900 font-mono tracking-wide bg-white px-3 py-1 rounded-lg border border-slate-200 mt-1">
                {targetPhone}
              </span>
            </div>

            <div className="border-t border-slate-200/80 my-1"></div>

            <div className="flex flex-col gap-1 items-center">
              <span>{t.instruction2}</span>
              {userPhone ? (
                <span className="text-sm font-extrabold text-blue-605 font-mono tracking-wide bg-blue-50/50 px-3 py-1 rounded-lg border border-blue-105 mt-1">
                  {userPhone}
                </span>
              ) : (
                <span className="text-xs font-bold text-rose-650 italic mt-1">
                  ({t.notRegistered})
                </span>
              )}
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={onClose}
              className="px-6 py-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-xs font-bold text-white shadow-sm transition cursor-pointer w-full"
            >
              {t.actionClose}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
