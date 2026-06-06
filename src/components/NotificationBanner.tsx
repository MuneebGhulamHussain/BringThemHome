import React, { useState, useEffect } from 'react';
import { AppNotification } from '../types';
import { Translations } from '../translations';
import { Bell, X, AlertCircle } from 'lucide-react';

interface NotificationBannerProps {
  notifications: AppNotification[];
  lang: 'en' | 'ur';
  t: Translations;
  onClear: (id: string) => void;
  onSelectNotification?: (postId: string) => void;
}

export const NotificationBanner: React.FC<NotificationBannerProps> = ({
  notifications,
  lang,
  t,
  onClear,
}) => {
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);

  // Monitor notification changes to automatically slide-in the top banner
  useEffect(() => {
    if (notifications.length > 0) {
      // Find the most recent notification created in the last 15 seconds
      const newest = notifications[notifications.length - 1];
      const ageMs = Date.now() - new Date(newest.createdAt).getTime();
      
      if (ageMs < 15000) {
        setActiveToast(newest);
        
        // Auto dismiss after 7 seconds
        const timer = setTimeout(() => {
          setActiveToast(null);
        }, 7000);
        return () => clearTimeout(timer);
      }
    }
  }, [notifications]);

  if (!activeToast) return null;

  return (
    <div
      className="fixed top-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50 animate-slideDown"
      style={{ direction: lang === 'ur' ? 'rtl' : 'ltr' }}
      id="notification-toast"
    >
      <div className="bg-neutral-900 text-white rounded-2xl shadow-2xl border border-neutral-800 p-4 transition flex gap-3.5 items-start">
        {/* Pulsing Alert Bell */}
        <div className="bg-orange-500 text-white rounded-xl p-2.5 relative shrink-0">
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-orange-600"></span>
          </span>
          <Bell className="w-5 h-5 animate-pulse" />
        </div>

        {/* Text Area */}
        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-extrabold text-orange-400 uppercase tracking-widest font-mono">
            {lang === 'ur' ? 'نئی اطلاع / الرٹ' : 'BRINGTHEMHOME ALERT'}
          </h4>
          <p className="text-sm font-bold mt-1 text-white leading-tight">
            {lang === 'ur' ? activeToast.titleUr : activeToast.titleEn}
          </p>
          <p className="text-xs mt-1 text-neutral-300 leading-relaxed font-semibold">
            {lang === 'ur' ? activeToast.descrUr : activeToast.descrEn}
          </p>
        </div>

        {/* Dismiss controller */}
        <button
          onClick={() => setActiveToast(null)}
          className="p-1 rounded-lg text-neutral-400 hover:text-white transition"
          aria-label="Dismiss toast"
        >
          <X className="w-4.5 h-4.5" />
        </button>
      </div>
    </div>
  );
};
