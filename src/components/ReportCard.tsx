import React, { useState } from 'react';
import { FoundReport } from '../types';
import { Translations } from '../translations';
import { getPhotoUrl, isPostOwner } from '../utils';
import { MapPin, Phone, MessageSquare, Calendar, Edit3, Trash2, Lock, UserCheck, AlertCircle } from 'lucide-react';

interface ReportCardProps {
  report: FoundReport;
  onEdit: (report: FoundReport) => void;
  onDelete: (id: string) => void;
  lang: 'en' | 'ur';
  t: Translations;
  currentUserPhone: string | null;
}

export const ReportCard: React.FC<ReportCardProps> = ({
  report,
  onEdit,
  onDelete,
  lang,
  t,
  currentUserPhone,
}) => {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const owned = isPostOwner(report.phoneNumber, currentUserPhone);

  return (
    <div
      className={`bg-white rounded-lg border shadow-sm transition-all p-5 flex flex-col md:flex-row gap-5 items-start justify-between relative ${
        owned ? 'border-emerald-200 ring-1 ring-emerald-50/50' : 'border-slate-200'
      }`}
      id={`report-card-${report.id}`}
    >
      {/* Top action controls or status tag indicators */}
      <div className={`absolute top-4 ${lang === 'ur' ? 'left-4' : 'right-4'} flex items-center gap-1.5`}>
        {owned && (
          <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-100 text-[10px] font-bold text-emerald-700 flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5" />
            {lang === 'ur' ? 'آپ کی رپورٹ' : 'Your Report'}
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start flex-1 w-full">
        {/* Profile Image View */}
        <div className="shrink-0">
          <img
            src={getPhotoUrl(report.photo)}
            alt="Found Person"
            className="w-24 h-24 rounded-lg object-cover border border-slate-200"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Profile details text content */}
        <div className="flex-1 min-w-0 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 mb-1">
            <h4 className="text-sm font-bold text-emerald-600 tracking-wide uppercase">
              ✨ {lang === 'ur' ? 'ملنے والے کی اطلاع' : 'FOUND PERSON REPORT'}
            </h4>
          </div>

          <div className="flex flex-col gap-2 mt-2 text-sm text-slate-605 font-medium">
            <div className="flex items-center gap-2 justify-center sm:justify-start text-slate-800">
              <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
              <span className="truncate" title={report.address}>
                <strong>{lang === 'ur' ? 'کہاں پائے گئے: ' : 'Found Location: '}</strong> {report.address}
              </span>
            </div>

            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
              <a
                href={`tel:${report.phoneNumber}`}
                className="text-emerald-700 font-bold hover:underline font-mono"
                title={t.phoneClickableHint}
              >
                {report.phoneNumber}
              </a>
            </div>

            {/* Notes description area */}
            <div className="mt-2.5 bg-slate-50 p-3 rounded-lg border border-slate-200 text-left text-slate-705 leading-relaxed italic text-xs flex gap-2">
              <MessageSquare className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p className="font-semibold text-slate-800">"{report.notes}"</p>
            </div>

            <div className="flex items-center gap-2 justify-center sm:justify-start text-xs text-slate-450 mt-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.postedOn}: {new Date(report.createdAt).toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-US')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Side Quick Actions panel (aligned on right center in desktop layout) */}
      <div className="flex flex-row md:flex-col justify-end gap-3.5 pt-4 md:pt-0 border-t md:border-t-0 border-slate-100 w-full md:w-auto items-center">
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => {
              if (owned) {
                onEdit(report);
              } else {
                onEdit(report); // App.tsx can intercept it to trigger registering / warning
              }
            }}
            className={`p-2.5 rounded-lg border flex items-center justify-center transition cursor-pointer ${
              owned 
                ? 'border-slate-205 hover:border-slate-300 text-slate-500 hover:text-slate-700'
                : 'border-slate-100 bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-500'
            }`}
            title={owned ? t.updatePost : `${t.updatePost} (${lang === 'ur' ? 'محفوظ' : 'Locked'})`}
            aria-label={t.updatePost}
            id={`btn-edit-report-${report.id}`}
          >
            {owned ? <Edit3 className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
          </button>
          
          <button
            onClick={() => {
              if (owned) {
                setShowConfirmDelete(true);
              } else {
                onDelete(report.id); // Triggers parent gate / ownership warning drawer
              }
            }}
            className={`p-2.5 rounded-lg border flex items-center justify-center transition cursor-pointer ${
              owned
                ? 'border-rose-100 text-rose-500 hover:bg-rose-50'
                : 'border-slate-100 bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-500'
            }`}
            title={owned ? t.deletePost : `${t.deletePost} (${lang === 'ur' ? 'محفوظ' : 'Locked'})`}
            aria-label={t.deletePost}
            id={`btn-init-delete-report-${report.id}`}
          >
            {owned ? <Trash2 className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Inline confirmation sheet */}
      {showConfirmDelete && (
        <div className="absolute inset-0 bg-white/95 rounded-lg p-5 flex flex-col justify-center items-center text-center z-10 animate-fadeIn border border-rose-200">
          <AlertCircle className="w-8 h-8 text-rose-500 mb-2 animate-bounce" />
          <h5 className="text-sm font-bold text-slate-800">{t.confirmDelete}</h5>
          <p className="text-xs text-slate-500 mt-1 max-w-sm">
            {lang === 'ur' ? 'کیا آپ واقعی اس ملنے والے کی رپورٹ کو ہمیشہ کے لیے ختم کرنا چاہتے ہیں؟' : 'Are you sure you want to permanently delete this found report?'}
          </p>
          <div className="flex gap-2 mt-4 text-xs font-bold">
            <button
              onClick={() => setShowConfirmDelete(false)}
              className="py-2.5 px-4 rounded-lg border border-slate-200 text-slate-605 hover:bg-slate-50 transition cursor-pointer"
            >
              {t.noKeep}
            </button>
            <button
              onClick={() => {
                onDelete(report.id);
                setShowConfirmDelete(false);
              }}
              className="py-2.5 px-4 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition shadow-sm cursor-pointer"
              id={`btn-confirm-delete-report-${report.id}`}
            >
              {t.yesDelete}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
