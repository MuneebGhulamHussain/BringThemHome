import React, { useState } from 'react';
import { MissingPersonPost, FoundReport, SightingMarker } from '../types';
import { Trash2, Edit3, Shield, Users, MapPin, Eye, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { getPhotoUrl } from '../utils';

interface AdminPortalViewProps {
  posts: MissingPersonPost[];
  reports: FoundReport[];
  sightings: SightingMarker[];
  onEditPost: (post: MissingPersonPost) => void;
  onDeletePost: (id: string) => void;
  onEditReport: (report: FoundReport) => void;
  onDeleteReport: (id: string) => void;
  onResetData?: () => void;
  lang: 'en' | 'ur';
}

export const AdminPortalView: React.FC<AdminPortalViewProps> = ({
  posts,
  reports,
  sightings,
  onEditPost,
  onDeletePost,
  onEditReport,
  onDeleteReport,
  onResetData,
  lang,
}) => {
  const [subTab, setSubTab] = useState<'posts' | 'reports'>('posts');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteType, setConfirmDeleteType] = useState<'post' | 'report' | null>(null);

  const t = {
    en: {
      adminHeader: 'System Administration Panel',
      adminSub: 'Authorized Access Only — Direct Moderation and Database Control',
      statTotalMissing: 'Missing Posts',
      statTotalFound: 'Located Persons',
      statTotalSightings: 'Sighting Pins',
      statTotalReports: 'Found Alerts',
      tabMissingPosts: 'Manage Missing Persons',
      tabFoundReports: 'Manage Found Alerts',
      colPhoto: 'Photo',
      colName: 'Name',
      colContact: 'Reporter Phone',
      colLocation: 'Last Seen / Found Place',
      colActions: 'Actions',
      btnDelete: 'Delete',
      btnEdit: 'Edit',
      noPosts: 'No missing person registers are currently in the database.',
      noReports: 'No found person reports are currently in the database.',
      dangerZone: 'Database Management',
      dangerReset: 'Reset to Seed Data',
      dangerResetDesc: 'Deletes custom edits and populates default sample citizens for testing.',
      deleteConfirmTitle: 'Confirm Administrative Deletion',
      deleteConfirmDesc: 'Are you sure you want to delete this record from the system database? This bypasses standard ownership limits.',
      yesDelete: 'Bypass & Delete',
      cancel: 'Cancel',
    },
    ur: {
      adminHeader: 'سسٹم ایڈمنسٹریشن پینل',
      adminSub: 'صرف بااختیار رسائی — براہ راست نگرانی اور ڈیٹا بیس کنٹرول',
      statTotalMissing: 'لاپتہ رپورٹس',
      statTotalFound: 'ملنے والے افراد',
      statTotalSightings: 'نشاندہی پن',
      statTotalReports: 'ملے ہوئے الرٹس',
      tabMissingPosts: 'لاپتہ افراد کی فہرست',
      tabFoundReports: 'ملنے والوں کی فہرست',
      colPhoto: 'تصویر',
      colName: 'نام',
      colContact: 'رپورٹر کا فون',
      colLocation: 'آخری جگہ / پتہ',
      colActions: 'کارروائی',
      btnDelete: 'حذف کریں',
      btnEdit: 'ترمیم کریں',
      noPosts: 'ڈیٹا بیس میں کوئی لاپتہ فرد کی رپورٹ موجود نہیں ہے۔',
      noReports: 'ڈیٹا بیس میں کوئی ملنے والے شخص کی اطلاع موجود نہیں ہے۔',
      dangerZone: 'ڈیٹا بیس اور ریسرٹ',
      dangerReset: 'ڈیٹا بیس ری سیٹ کریں',
      dangerResetDesc: 'صارف کے تمام ٹیسٹ ڈیٹا کو حذف کر کے ابتدائی نمونہ ڈیٹا دوبارہ لوڈ کریں۔',
      deleteConfirmTitle: 'انتظامی طور پر حذف کرنے کی تصدیق',
      deleteConfirmDesc: 'کیا آپ واقعی اس ریکارڈ کو سسٹم سے حذف کرنا چاہتے ہیں؟ یہ عمل عام صارفین کی پابندیوں سے بالا تر ہے۔',
      yesDelete: 'حذف کریں (بائی پاس)',
      cancel: 'منسوخ کریں',
    },
  }[lang];

  const totalLocated = posts.filter(p => p.status === 'Found').length;

  const handleInitDelete = (id: string, type: 'post' | 'report') => {
    setConfirmDeleteId(id);
    setConfirmDeleteType(type);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteId || !confirmDeleteType) return;
    if (confirmDeleteType === 'post') {
      onDeletePost(confirmDeleteId);
    } else {
      onDeleteReport(confirmDeleteId);
    }
    setConfirmDeleteId(null);
    setConfirmDeleteType(null);
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn text-left" id="admin-portal-dashboard">
      {/* Intro Slate */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-6 -translate-y-6 opacity-10">
          <Shield className="w-48 h-48" />
        </div>
        <div className="relative z-10 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="bg-red-500 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider animate-pulse">
              Admin Session Active
            </span>
          </div>
          <h2 className="text-xl font-bold tracking-tight mt-1">{t.adminHeader}</h2>
          <p className="text-xs text-slate-300 font-medium">{t.adminSub}</p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4" id="admin-metrics-grid">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">{t.statTotalMissing}</span>
            <span className="text-lg font-extrabold text-slate-800 font-mono">{posts.length}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">{t.statTotalFound}</span>
            <span className="text-lg font-extrabold text-emerald-700 font-mono">{totalLocated}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-sky-50 text-sky-600 rounded-lg">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">{t.statTotalSightings}</span>
            <span className="text-lg font-extrabold text-sky-700 font-mono">{sightings.length}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block uppercase">{t.statTotalReports}</span>
            <span className="text-lg font-extrabold text-slate-800 font-mono">{reports.length}</span>
          </div>
        </div>
      </div>

      {/* Directory Section */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col">
        {/* Toggle controls */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 p-2 gap-1">
          <button
            onClick={() => setSubTab('posts')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'posts'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Users className="w-4 h-4" />
            {t.tabMissingPosts}
          </button>
          <button
            onClick={() => setSubTab('reports')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              subTab === 'reports'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-4 h-4" />
            {t.tabFoundReports}
          </button>
        </div>

        {/* Dynamic Records View */}
        <div className="overflow-x-auto min-h-48">
          {subTab === 'posts' && (
            posts.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs font-bold">{t.noPosts}</div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">{t.colPhoto}</th>
                    <th className="py-3 px-4">{t.colName}</th>
                    <th className="py-3 px-4">{t.colContact}</th>
                    <th className="py-3 px-4">{t.colLocation}</th>
                    <th className="py-3 px-4 text-right">{t.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {posts.map((post) => (
                    <tr key={post.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <img
                          src={getPhotoUrl(post.photo)}
                          alt={post.fullName}
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200"
                        />
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <div className="flex flex-col">
                          <span>{post.fullName}</span>
                          <span className={`text-[9px] font-bold uppercase mt-0.5 ${
                            post.status === 'Found' ? 'text-emerald-600' : 'text-slate-400'
                          }`}>
                            {post.status === 'Found' ? 'Found' : 'Searching'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono font-bold">{post.phoneNumber}</td>
                      <td className="py-3 px-4 max-w-xs truncate">{post.address}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex gap-1.5 justify-end">
                          <button
                            onClick={() => onEditPost(post)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition cursor-pointer"
                            title={t.btnEdit}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleInitDelete(post.id, 'post')}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                            title={t.btnDelete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {subTab === 'reports' && (
            reports.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs font-bold">{t.noReports}</div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-3 px-4">{t.colPhoto}</th>
                    <th className="py-3 px-4">{t.colLocation}</th>
                    <th className="py-3 px-4">{t.colContact}</th>
                    <th className="py-3 px-4">Notes</th>
                    <th className="py-3 px-4 text-right">{t.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {reports.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-3 px-4">
                        <img
                          src={getPhotoUrl(rep.photo)}
                          alt="Found report"
                          className="w-9 h-9 rounded-lg object-cover border border-slate-200"
                        />
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 max-w-xs truncate">{rep.address}</td>
                      <td className="py-3 px-4 font-mono font-bold">{rep.phoneNumber}</td>
                      <td className="py-3 px-4 max-w-xs truncate italic">"{rep.notes}"</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex gap-1.5 justify-end">
                          <button
                            onClick={() => onEditReport(rep)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition cursor-pointer"
                            title={t.btnEdit}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleInitDelete(rep.id, 'report')}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded transition cursor-pointer"
                            title={t.btnDelete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      </div>

      {/* Danger Zone Controls */}
      {onResetData && (
        <div className="bg-rose-50/50 border border-rose-150 p-5 rounded-2xl flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between" id="admin-danger-panel">
          <div className="flex-1">
            <h4 className="text-xs font-bold text-rose-800 flex items-center gap-1.5 uppercase tracking-wider">
              <Shield className="w-4 h-4" />
              {t.dangerZone}
            </h4>
            <p className="text-[11px] text-slate-500 font-semibold mt-1">
              {t.dangerResetDesc}
            </p>
          </div>
          <button
            onClick={() => {
              if (confirm(lang === 'ur' ? 'کیا آپ واقعی پورا ڈیٹا بیس دوبارہ سیٹ کرنا چاہتے ہیں؟' : 'Are you sure you want to reset the system data? All manually reported posts will be lost.')) {
                onResetData();
              }
            }}
            className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white rounded-xl transition shadow-sm cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.dangerReset}
          </button>
        </div>
      )}

      {/* Custom Admin Alert Dialog confirmation override overlay */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 border border-slate-100 shadow-2xl animate-scaleUp">
            <div className="flex flex-col items-center text-center">
              <AlertCircle className="w-12 h-12 text-rose-500 animate-bounce mb-3" />
              <h5 className="font-extrabold text-slate-900 text-base">{t.deleteConfirmTitle}</h5>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed mt-2 max-w-xs">
                {t.deleteConfirmDesc}
              </p>
              <div className="flex gap-2.5 w-full mt-6 text-xs font-bold">
                <button
                  onClick={() => {
                    setConfirmDeleteId(null);
                    setConfirmDeleteType(null);
                  }}
                  className="flex-1 py-3 px-4 rounded-xl border border-slate-200 text-slate-650 hover:bg-slate-100 transition cursor-pointer"
                >
                  {t.cancel}
                </button>
                <button
                  onClick={handleConfirmDelete}
                  className="flex-1 py-3 px-4 bg-rose-600 text-white rounded-xl hover:bg-rose-700 transition shadow-md cursor-pointer"
                >
                  {t.yesDelete}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
