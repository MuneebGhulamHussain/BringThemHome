import React, { useState } from 'react';
import { MissingPersonPost } from '../types';
import { Translations } from '../translations';
import { getPhotoUrl, isPostOwner } from '../utils';
import { MapPin, Phone, Edit3, Trash2, CheckCircle, Calendar, AlertCircle, Lock, UserCheck } from 'lucide-react';

interface PostCardProps {
  post: MissingPersonPost;
  onEdit: (post: MissingPersonPost) => void;
  onDelete: (id: string) => void;
  onOpenMap: (postId: string) => void;
  lang: 'en' | 'ur';
  t: Translations;
  currentUserPhone: string | null;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  onEdit,
  onDelete,
  onOpenMap,
  lang,
  t,
  currentUserPhone,
}) => {
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const owned = isPostOwner(post.phoneNumber, currentUserPhone);

  return (
    <div
      className={`bg-white rounded-lg border shadow-sm transition-all p-5 flex flex-col md:flex-row gap-5 items-start justify-between relative ${
        owned ? 'border-blue-150 ring-1 ring-blue-50/50' : 'border-slate-200'
      }`}
      id={`post-card-${post.id}`}
    >
      {/* Top action controls or status tag indicators */}
      <div className={`absolute top-4 ${lang === 'ur' ? 'left-4' : 'right-4'} flex items-center gap-1.5`}>
        {owned && (
          <span className="px-2 py-0.5 rounded bg-blue-50 border border-blue-100 text-[10px] font-bold text-blue-700 flex items-center gap-1">
            <UserCheck className="w-3 h-3" />
            {lang === 'ur' ? 'آپ کی رپورٹ' : 'Your Report'}
          </span>
        )}
        <span
          className={`px-3 py-1 rounded-md text-xs font-bold border ${
            post.status === 'Found'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-rose-50 text-rose-600 border-rose-200'
          }`}
        >
          {post.status === 'Found' ? t.statusFound : t.statusNotFound}
        </span>
      </div>


      <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start flex-1 w-full">
        {/* Profile Image View */}
        <div className="shrink-0">
          <img
            src={getPhotoUrl(post.photo)}
            alt={post.fullName}
            className="w-24 h-24 rounded-lg object-cover border border-slate-200"
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Profile details text content */}
        <div className="flex-1 min-w-0 text-center sm:text-left">
          <div className="flex items-center justify-center sm:justify-start gap-1.5 mb-1">
            <h4 className="text-lg font-bold text-slate-900 truncate">{post.fullName}</h4>
          </div>

          <div className="flex flex-col gap-2 mt-3 text-sm text-slate-650 font-medium">
            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate" title={post.address}>{post.address}</span>
            </div>

            <div className="flex items-center gap-2 justify-center sm:justify-start">
              <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
              <a
                href={`tel:${post.phoneNumber}`}
                className="text-emerald-700 font-bold hover:underline font-mono"
                title={t.phoneClickableHint}
              >
                {post.phoneNumber}
              </a>
            </div>

            <div className="flex items-center gap-2 justify-center sm:justify-start text-xs text-slate-450">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{t.postedOn}: {new Date(post.createdAt).toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-US')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Buttons Footer with interactive controls */}
      <div className="flex flex-row md:flex-col gap-2.5 w-full md:w-auto items-stretch md:items-end justify-center pt-4 md:pt-0 border-t md:border-t-0 border-slate-150">
        <button
          onClick={() => onOpenMap(post.id)}
          className="flex-1 md:flex-none py-2.5 px-4 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          id={`btn-open-map-${post.id}`}
        >
          <MapPin className="w-4 h-4 text-blue-600" />
          {t.openMap}
        </button>

        <div className="flex gap-2 justify-center">
          <button
            onClick={() => onEdit(post)}
            className={`p-2.5 rounded-lg border flex items-center justify-center transition cursor-pointer ${
              owned 
                ? 'border-slate-205 hover:border-slate-300 text-slate-500 hover:text-slate-700'
                : 'border-slate-100 bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-500'
            }`}
            title={owned ? t.updatePost : `${t.updatePost} (${lang === 'ur' ? 'محفوظ' : 'Locked'})`}
            aria-label={t.updatePost}
            id={`btn-edit-${post.id}`}
          >
            {owned ? <Edit3 className="w-4 h-4" /> : <Lock className="w-3.5 h-3.5" />}
          </button>
          
          <button
            onClick={() => {
              if (owned) {
                setShowConfirmDelete(true);
              } else {
                onDelete(post.id); // Triggers parent gate / ownership warning drawer
              }
            }}
            className={`p-2.5 rounded-lg border flex items-center justify-center transition cursor-pointer ${
              owned
                ? 'border-rose-100 text-rose-500 hover:bg-rose-50'
                : 'border-slate-100 bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-500'
            }`}
            title={owned ? t.deletePost : `${t.deletePost} (${lang === 'ur' ? 'محفوظ' : 'Locked'})`}
            aria-label={t.deletePost}
            id={`btn-init-delete-${post.id}`}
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
          <p className="text-xs text-slate-500 mt-1 max-w-sm">{t.confirmDeletePost}</p>
          <div className="flex gap-2 mt-4 text-xs font-bold">
            <button
              onClick={() => setShowConfirmDelete(false)}
              className="py-2.5 px-4 rounded-lg border border-slate-200 text-slate-605 hover:bg-slate-50 transition cursor-pointer"
            >
              {t.noKeep}
            </button>
            <button
              onClick={() => {
                onDelete(post.id);
                setShowConfirmDelete(false);
              }}
              className="py-2.5 px-4 rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition shadow-sm cursor-pointer"
              id={`btn-confirm-delete-${post.id}`}
            >
              {t.yesDelete}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
