/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { MissingPersonPost, FoundReport, SightingMarker, AppNotification, PersonStatus } from './types';
import { translationsMap, Language } from './translations';
import { InteractiveMap } from './components/InteractiveMap';
import { PostFormModal } from './components/PostFormModal';
import { ReportFormModal } from './components/ReportFormModal';
import { PostCard } from './components/PostCard';
import { ReportCard } from './components/ReportCard';
import { NotificationBanner } from './components/NotificationBanner';
import { RegisterModal } from './components/RegisterModal';
import { OwnershipWarningModal } from './components/OwnershipWarningModal';
import { PolicyNoticeView } from './components/PolicyNoticeView';
import { AdminPortalView } from './components/AdminPortalView';
import { isPostOwner } from './utils';
import {
  Bell,
  HeartHandshake,
  Map as MapIcon,
  Plus,
  Search,
  Languages,
  Inbox,
  Sparkles,
  Info,
  X,
  PhoneCall,
  UserCheck,
  AlertOctagon,
  AlertTriangle,
  LifeBuoy,
  Shield
} from 'lucide-react';

const SEED_POSTS: MissingPersonPost[] = [];

const SEED_SIGHTINGS: SightingMarker[] = [];

const SEED_REPORTS: FoundReport[] = [];

export default function App() {
  // Navigation & Preferences State
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<'missing' | 'found' | 'map' | 'policy' | 'admin'>('missing');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Not Found' | 'Found'>('All');

  // Core Data Lists
  const [posts, setPosts] = useState<MissingPersonPost[]>([]);
  const [sightings, setSightings] = useState<SightingMarker[]>([]);
  const [foundReports, setFoundReports] = useState<FoundReport[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  // Selection state for map explorer centering
  const [activePostId, setActivePostId] = useState<string | null>(null);

  // Modals Controller
  const [showPostModal, setShowPostModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [editingPost, setEditingPost] = useState<MissingPersonPost | null>(null);
  const [editingReport, setEditingReport] = useState<FoundReport | null>(null);
  
  // Notification alert history sidebar
  const [showNotificationDrawer, setShowNotificationDrawer] = useState(false);

  // User Session Management
  const [currentUserPhone, setCurrentUserPhone] = useState<string | null>(null);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [ownershipWarning, setOwnershipWarning] = useState<{ targetPhone: string } | null>(null);

  // Translations shortcut
  const t = translationsMap[lang];

  const API_BASE = '/api';

  const fetchApi = async (url: string, options?: RequestInit) => {
    try {
      const response = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options,
      });
      if (!response.ok) {
        throw new Error(`Server returned ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.warn('Shared API call failed:', error);
      throw error;
    }
  };

  const loadSharedState = async () => {
    try {
      const [postData, reportData, sightingData] = await Promise.all([
        fetchApi(`${API_BASE}/posts`),
        fetchApi(`${API_BASE}/reports`),
        fetchApi(`${API_BASE}/sightings`),
      ]);

      setPosts(Array.isArray(postData) ? postData : []);
      localStorage.setItem('bringthemhome_posts', JSON.stringify(Array.isArray(postData) ? postData : []));

      setFoundReports(Array.isArray(reportData) ? reportData : []);
      localStorage.setItem('bringthemhome_found_reports', JSON.stringify(Array.isArray(reportData) ? reportData : []));

      setSightings(Array.isArray(sightingData) ? sightingData : []);
      localStorage.setItem('bringthemhome_sightings', JSON.stringify(Array.isArray(sightingData) ? sightingData : []));
    } catch {
      // Keep local cache if backend is unavailable.
    }
  };

  const createResource = async (path: string, payload: object) => {
    return fetchApi(`${API_BASE}${path}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  };

  const updateResource = async (path: string, payload: object) => {
    return fetchApi(`${API_BASE}${path}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  };

  const deleteResource = async (path: string) => {
    return fetchApi(`${API_BASE}${path}`, {
      method: 'DELETE',
    });
  };

  // Bootstrap application states with LocalStorage
  useEffect(() => {
    const savedPosts = localStorage.getItem('bringthemhome_posts');
    const savedSightings = localStorage.getItem('bringthemhome_sightings');
    const savedFoundReports = localStorage.getItem('bringthemhome_found_reports');
    const savedNotifications = localStorage.getItem('bringthemhome_notifications');

    // Load active phone user session if any
    const phoneSession = localStorage.getItem('bringthemhome_user_phone');
    if (phoneSession) {
      setCurrentUserPhone(phoneSession);
    }

    if (savedPosts) {
      const parsed = JSON.parse(savedPosts);
      const cleaned = Array.isArray(parsed) ? parsed.filter((p: any) => p && !p.id.toString().startsWith('seed-')) : [];
      setPosts(cleaned);
      localStorage.setItem('bringthemhome_posts', JSON.stringify(cleaned));
    } else {
      setPosts(SEED_POSTS);
      localStorage.setItem('bringthemhome_posts', JSON.stringify(SEED_POSTS));
    }

    if (savedSightings) {
      const parsed = JSON.parse(savedSightings);
      const cleaned = Array.isArray(parsed) ? parsed.filter((s: any) => s && !s.id.toString().startsWith('seed-')) : [];
      setSightings(cleaned);
      localStorage.setItem('bringthemhome_sightings', JSON.stringify(cleaned));
    } else {
      setSightings(SEED_SIGHTINGS);
      localStorage.setItem('bringthemhome_sightings', JSON.stringify(SEED_SIGHTINGS));
    }

    if (savedFoundReports) {
      const parsed = JSON.parse(savedFoundReports);
      const cleaned = Array.isArray(parsed) ? parsed.filter((r: any) => r && !r.id.toString().startsWith('seed-')) : [];
      setFoundReports(cleaned);
      localStorage.setItem('bringthemhome_found_reports', JSON.stringify(cleaned));
    } else {
      setFoundReports(SEED_REPORTS);
      localStorage.setItem('bringthemhome_found_reports', JSON.stringify(SEED_REPORTS));
    }

    if (savedNotifications) {
      setNotifications(JSON.parse(savedNotifications));
    } else {
      setNotifications([]);
    }

    loadSharedState();
    const refreshTimer = window.setInterval(loadSharedState, 10000);
    window.addEventListener('focus', loadSharedState);

    return () => {
      window.clearInterval(refreshTimer);
      window.removeEventListener('focus', loadSharedState);
    };
  }, []);

  // Sync to LocalStorage whenever variables alter
  const syncPosts = (newPosts: MissingPersonPost[]) => {
    setPosts(newPosts);
    localStorage.setItem('bringthemhome_posts', JSON.stringify(newPosts));
  };

  const syncSightings = (newSightings: SightingMarker[]) => {
    setSightings(newSightings);
    localStorage.setItem('bringthemhome_sightings', JSON.stringify(newSightings));
  };

  const syncFoundReports = (newReports: FoundReport[]) => {
    setFoundReports(newReports);
    localStorage.setItem('bringthemhome_found_reports', JSON.stringify(newReports));
  };

  const syncNotifications = (newNotifications: AppNotification[]) => {
    setNotifications(newNotifications);
    localStorage.setItem('bringthemhome_notifications', JSON.stringify(newNotifications));
  };

  // Helper trigger for Notifications (Feature 5)
  const triggerNotification = (
    titleEn: string,
    titleUr: string,
    descrEn: string,
    descrUr: string,
    type: 'post_created' | 'report_created' | 'status_changed'
  ) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      titleEn,
      titleUr,
      descrEn,
      descrUr,
      type,
      createdAt: new Date().toISOString(),
    };

    const updated = [...notifications, newNotif];
    syncNotifications(updated);
  };

  // Language toggling
  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'ur' : 'en'));
  };

  // User session handlers
  const handleLogout = () => {
    setCurrentUserPhone(null);
    localStorage.removeItem('bringthemhome_user_phone');
    setActiveTab('missing');
  };

  const handleRegisterSuccess = (phone: string) => {
    setCurrentUserPhone(phone);
    localStorage.setItem('bringthemhome_user_phone', phone);
    setShowRegisterModal(false);
    if (phone === '111') {
      setActiveTab('admin');
    }
  };

  // Action: Create or Update a Missing Person Post
  const handleSavePost = async (data: {
    fullName: string;
    photo: string;
    address: string;
    phoneNumber: string;
    status: PersonStatus;
  }) => {
    if (editingPost) {
      if (!isPostOwner(editingPost.phoneNumber, currentUserPhone)) {
        setOwnershipWarning({ targetPhone: editingPost.phoneNumber });
        return;
      }

      const isStatusChanged = editingPost.status !== 'Found' && data.status === 'Found';
      const updatedPost = { ...editingPost, ...data };

      try {
        const saved = await updateResource(`/posts/${editingPost.id}`, { updates: updatedPost });
        const updatedPosts = posts.map((p) => (p.id === editingPost.id ? saved : p));
        syncPosts(updatedPosts);
      } catch {
        const updatedPosts = posts.map((p) =>
          p.id === editingPost.id
            ? {
                ...p,
                ...data,
              }
            : p
        );
        syncPosts(updatedPosts);
      }

      triggerNotification(
        `Report Updated: ${data.fullName}`,
        `معلومات درست کی گئی: ${data.fullName}`,
        `Current status is set to: ${data.status === 'Found' ? 'Located Safely' : 'Searching'}`,
        `ابھی کی صورتحال ہے: ${data.status === 'Found' ? 'بافاظت مل گئے ہیں' : 'تلاش جاری ہے'}`,
        isStatusChanged ? 'status_changed' : 'post_created'
      );

      setEditingPost(null);
    } else {
      const randX = Math.round((20 + Math.random() * 60) * 10) / 10;
      const randY = Math.round((25 + Math.random() * 50) * 10) / 10;

      const newPost: MissingPersonPost = {
        id: `post-${Date.now()}`,
        fullName: data.fullName,
        photo: data.photo,
        address: data.address,
        phoneNumber: currentUserPhone || data.phoneNumber,
        status: 'Not Found',
        createdAt: new Date().toISOString(),
        x: randX,
        y: randY,
      };

      try {
        const saved = await createResource('/posts', { post: newPost });
        syncPosts([saved, ...posts]);
      } catch {
        syncPosts([newPost, ...posts]);
      }

      triggerNotification(
        `New Report: ${newPost.fullName}`,
        `نیا لاپتہ الرٹ: ${newPost.fullName}`,
        `Reported last seen near: ${newPost.address}`,
        `آخری بار دیکھی جانے والی جگہ: ${newPost.address}`,
        'post_created'
      );
    }

    setShowPostModal(false);
  };

  // Action: Delete a Post
  const handleDeletePost = async (id: string) => {
    const postToDelete = posts.find((p) => p.id === id);
    if (!postToDelete) return;

    if (!isPostOwner(postToDelete.phoneNumber, currentUserPhone)) {
      setOwnershipWarning({ targetPhone: postToDelete.phoneNumber });
      return;
    }

    try {
      await deleteResource(`/posts/${id}`);
    } catch {
      // fallback to local cache deletion if API fails
    }

    const updated = posts.filter((p) => p.id !== id);
    syncPosts(updated);

    const updatedSightings = sightings.filter((s) => s.postId !== id);
    syncSightings(updatedSightings);

    triggerNotification(
      `Report Removed`,
      `رپورٹ ختم کر دی گئی`,
      `The post for ${postToDelete.fullName} has been removed by the moderator.`,
      `${postToDelete.fullName} کے بارے میں رپورٹ ختم کر دی گئی ہے۔`,
      'post_created'
    );
  };

  // Action: Create Sighting Marker from Map (Feature 4)
  const handleAddSighting = async (postId: string, x: number, y: number, note: string) => {
    const matchedPost = posts.find((p) => p.id === postId);
    if (!matchedPost) return;

    const newSighting: SightingMarker = {
      id: `sight-${Date.now()}`,
      postId,
      x,
      y,
      note,
      createdAt: new Date().toISOString(),
      phoneNumber: currentUserPhone || undefined,
    };

    try {
      const saved = await createResource('/sightings', { sighting: newSighting });
      syncSightings([...sightings, saved]);
    } catch {
      syncSightings([...sightings, newSighting]);
    }

    triggerNotification(
      `Sighting Mark Added for ${matchedPost.fullName}`,
      `نشاندہی برائے لاپتہ فرد: ${matchedPost.fullName}`,
      `New sighting pin placed: "${note}"`,
      `نقشے پر نئے نشان کے احوال: "${note}"`,
      'report_created'
    );
  };

  const handleUpdateSighting = async (sightingId: string, note: string) => {
    const updatedSightings = sightings.map((s) =>
      s.id === sightingId ? { ...s, note } : s
    );
    try {
      await updateResource(`/sightings/${sightingId}`, { updates: { note } });
      syncSightings(updatedSightings);
    } catch {
      syncSightings(updatedSightings);
    }

    triggerNotification(
      `Sighting Updated`,
      `نشاندہی کی معلومات درست کی گئی`,
      `Sighting note updated to: "${note}"`,
      `تفصیلات تبدیل کر دی گئیں: "${note}"`,
      'report_created'
    );
  };

  const handleDeleteSighting = async (sightingId: string) => {
    try {
      await deleteResource(`/sightings/${sightingId}`);
    } catch {
      // fallback locally
    }

    const updated = sightings.filter((s) => s.id !== sightingId);
    syncSightings(updated);

    triggerNotification(
      `Sighting Removed`,
      `نشاندہی کا نشان حذف کر دیا گیا`,
      `A sighting pin has been removed.`,
      `ایک نشاندہی کا نشان حذف کر دیا گیا ہے۔`,
      'report_created'
    );
  };

  // Action: Create or Update Found Person Report (Feature 2)
  const handleSaveReport = async (data: {
    photo: string;
    phoneNumber: string;
    address: string;
    notes: string;
  }) => {
    if (editingReport) {
      if (!isPostOwner(editingReport.phoneNumber, currentUserPhone)) {
        setOwnershipWarning({ targetPhone: editingReport.phoneNumber });
        return;
      }

      const updatedReport = { ...editingReport, ...data };
      try {
        const saved = await updateResource(`/reports/${editingReport.id}`, { updates: updatedReport });
        const updated = foundReports.map((r) => (r.id === editingReport.id ? saved : r));
        syncFoundReports(updated);
      } catch {
        const updated = foundReports.map((r) =>
          r.id === editingReport.id
            ? {
                ...r,
                ...data,
              }
            : r
        );
        syncFoundReports(updated);
      }

      triggerNotification(
        `Report Updated`,
        `رپورٹ کامیابی سے تبدیل ہوئی`,
        `Found person information was updated.`,
        `ملنے والے شخص کی تفصیلات تبدیل کر دی گئی ہیں۔`,
        'report_created'
      );

      setEditingReport(null);
    } else {
      const newReport: FoundReport = {
        id: `rep-${Date.now()}`,
        photo: data.photo,
        phoneNumber: currentUserPhone || data.phoneNumber,
        address: data.address,
        notes: data.notes,
        createdAt: new Date().toISOString(),
      };

      try {
        const saved = await createResource('/reports', { report: newReport });
        syncFoundReports([saved, ...foundReports]);
      } catch {
        syncFoundReports([newReport, ...foundReports]);
      }

      triggerNotification(
        `New Found Person Report`,
        `ملنے والے شخص کا نیا الرٹ درج ہوا ہے`,
        `Located near: ${newReport.address}. Notes: ${newReport.notes}`,
        `قریب لوکیشن: ${newReport.address}۔ رپورٹ کے احوال: "${newReport.notes}"`,
        'report_created'
      );
    }

    setShowReportModal(false);
  };

  const handleDeleteReport = async (id: string) => {
    const reportToDelete = foundReports.find((r) => r.id === id);
    if (!reportToDelete) return;

    if (!isPostOwner(reportToDelete.phoneNumber, currentUserPhone)) {
      setOwnershipWarning({ targetPhone: reportToDelete.phoneNumber });
      return;
    }

    try {
      await deleteResource(`/reports/${id}`);
    } catch {
      // fallback locally
    }

    const updated = foundReports.filter((r) => r.id !== id);
    syncFoundReports(updated);

    triggerNotification(
      `Found Report Removed`,
      `ملنے والے کی رپورٹ ختم کر دی گئی`,
      `The report has been removed by the sighter.`,
      `رپورٹ ختم کر دی گئی ہے۔`,
      'report_created'
    );
  };

  // Helper: Open map and highlights sightings specifically linked to that candidate
  const handleOpenMapForPost = (postId: string) => {
    setActivePostId(postId);
    setActiveTab('map');
  };

  // Clear a single past notifications
  const handleClearNotif = (notifId: string) => {
    const updated = notifications.filter((n) => n.id !== notifId);
    syncNotifications(updated);
  };

  // Filters calculation
  const filteredPosts = posts.filter((p) => {
    const matchesSearch = p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          p.address.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (statusFilter === 'All') return matchesSearch;
    return matchesSearch && p.status === statusFilter;
  });

  return (
    <div
      dir={lang === 'ur' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-100 flex justify-center text-slate-800 antialiased font-sans pb-16"
      id="app-root-shell"
    >
      {/* Absolute Toast alert view */}
      <NotificationBanner
        notifications={notifications}
        lang={lang}
        t={t}
        onClear={handleClearNotif}
      />

      {/* Main Container tailored for Mobile application simulator dimensions */}
      <div className="w-full max-w-2xl bg-white min-h-screen shadow-lg border-x border-slate-200 flex flex-col relative" id="mobile-app-canvas">
        
        {/* App Top Toolbar */}
        <header className="sticky top-0 bg-white/95 backdrop-blur-md border-b border-slate-200 z-30 px-5 py-4 flex items-center justify-between" id="app-top-header">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <HeartHandshake className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">{t.appName}</h1>
              <span className="text-[10px] text-slate-400 font-extrabold tracking-widest block uppercase font-mono">
                {lang === 'ur' ? 'کمیونٹی سروس' : 'Pakistan Missing Person Finder'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick alert bell dropdown */}
            <button
              onClick={() => setShowNotificationDrawer(true)}
              className="p-2.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 relative transition cursor-pointer"
              title={t.notificationsTitle}
              id="app-notification-bell"
            >
              <Bell className="w-4 h-4" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white shadow-sm ring-2 ring-white animate-pulse">
                  {notifications.length}
                </span>
              )}
            </button>

            {/* Language toggle element */}
            <button
              onClick={toggleLanguage}
              className="px-3 py-2 border border-slate-200 hover:border-slate-300 rounded-lg flex items-center gap-1.5 transition text-xs font-bold text-slate-700 bg-slate-50/50 cursor-pointer"
              id="language-selector"
            >
              <Languages className="w-4 h-4 text-blue-600" />
              <span>{t.langToggle}</span>
            </button>
          </div>
        </header>

        {/* Informative tagline notice banner */}
        <div className="bg-blue-50/50 border-b border-blue-100/50 py-3 px-5 text-center flex items-center justify-center gap-2 text-xs font-semibold text-blue-800" id="bilingual-alert-notice">
          <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
          <span>{t.tagline}</span>
        </div>

        {/* Phone Registration Session Banner */}
        <div className={`border-b px-5 py-2.5 text-xs font-medium flex items-center justify-between gap-3 ${
          currentUserPhone === '111'
            ? 'bg-red-50 border-red-100 text-red-800'
            : currentUserPhone 
              ? 'bg-emerald-50/75 border-emerald-100 text-emerald-800' 
              : 'bg-amber-50/70 border-amber-100 text-amber-800 animate-pulse'
        }`} id="phone-session-status-banner">
          <div className="flex items-center gap-2 min-w-0">
            <span className="shrink-0 text-base">
              {currentUserPhone === '111' ? '🛡️' : currentUserPhone ? '🟢' : '🔑'}
            </span>
            <span className="truncate">
              {currentUserPhone === '111' ? (
                lang === 'ur' ? (
                  <>سسٹم ایڈمنسٹریٹر لاگ ان ہے (<strong className="font-mono">111</strong>) - تمام ترمیم اور حذف کرنے کے حقوق فعال ہیں</>
                ) : (
                  <>System Administrator Active (<strong className="font-mono">111</strong>) — All moderation privileges unlocked</>
                )
              ) : currentUserPhone ? (
                lang === 'ur' ? (
                  <>موبائل سیشن فعال ہے: <strong className="font-mono">{currentUserPhone}</strong> (اب آپ اپنی رپورٹ تبدیل یا ختم کر سکتے ہیں)</>
                ) : (
                  <>Verified Session Active: <strong className="font-mono">{currentUserPhone}</strong> (You can manage your own reports)</>
                )
              ) : (
                lang === 'ur' ? (
                  'رپورٹ درج کرنے یا تبدیل کرنے کے لیے اپنا موبائل نمبر رجسٹر کریں'
                ) : (
                  'Verify phone number to report missing people or manage reports.'
                )
              )}
            </span>
          </div>
          <button
            onClick={() => {
              if (currentUserPhone) {
                handleLogout();
              } else {
                setShowRegisterModal(true);
              }
            }}
            className={`px-3 py-1 text-[11px] font-bold transition shrink-0 cursor-pointer rounded-lg ${
              currentUserPhone === '111'
                ? 'bg-red-100/50 hover:bg-red-200 text-red-950 border border-red-200/40'
                : currentUserPhone
                  ? 'bg-emerald-200/50 hover:bg-emerald-200 text-emerald-950 border border-emerald-300/40'
                  : 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
            }`}
            id="session-banner-action-btn"
          >
            {currentUserPhone 
              ? (lang === 'ur' ? 'لاگ آؤٹ' : 'Sign Out') 
              : (lang === 'ur' ? 'نمبر درج کریں' : 'Verify Phone')}
          </button>
        </div>

        {/* Content Container Area */}
        <main className="flex-1 p-5 overflow-y-auto flex flex-col gap-6" id="dashboard-content-viewport">
          
          {/* Page 1: Missing Persons */}
          {activeTab === 'missing' && (
            <div className="flex flex-col gap-5" id="page-missing-persons-group">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{t.missingTab}</h2>
                  <p className="text-xs text-slate-500 font-medium">Keep our communities alert and coordinate search</p>
                </div>

                <button
                  onClick={() => {
                    if (!currentUserPhone) {
                      setShowRegisterModal(true);
                      return;
                    }
                    setEditingPost(null);
                    setShowPostModal(true);
                  }}
                  className="py-3 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 font-bold text-xs text-white border border-blue-700 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-xs translate-y-0 active:translate-y-0.5"
                  id="btn-trigger-report-missing"
                >
                  <Plus className="w-4.5 h-4.5" />
                  {t.createPost}
                </button>
              </div>

              {/* Filtering & Search panel */}
              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl flex flex-col sm:flex-row gap-3" id="filters-container-bar">
                <div className="flex-1 min-w-0 bg-white rounded-lg border border-slate-300 px-3 flex items-center gap-2">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={lang === 'ur' ? 'نام یا پتہ تلاش کریں...' : 'Search missing name or area...'}
                    className="w-full text-xs py-2.5 outline-none placeholder-slate-450 font-medium text-slate-805"
                  />
                </div>

                <div className="flex gap-1.5 p-1 bg-slate-200/60 rounded-lg text-[11px] font-bold">
                  {(['All', 'Not Found', 'Found'] as const).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setStatusFilter(filter)}
                      className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                        statusFilter === filter
                          ? 'bg-white text-blue-700 shadow-sm border border-slate-200/80 font-bold'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {filter === 'All' ? (lang === 'ur' ? 'تمام' : 'All') :
                       filter === 'Not Found' ? t.statusNotFound : t.statusFound}
                    </button>
                  ))}
                </div>
              </div>

              {/* Missing Posts Lists render */}
              {filteredPosts.length === 0 ? (
                <div className="py-16 text-center text-slate-450 flex flex-col items-center justify-center px-6">
                  <Inbox className="w-12 h-12 text-slate-300 stroke-1 mb-3" />
                  <p className="font-bold text-slate-700 text-sm">
                    {lang === 'ur' ? 'کوئی رپورٹ نہیں ملی۔' : 'No missing person reports registered.'}
                  </p>
                  <p className="text-xs text-slate-400 font-medium max-w-xs mt-1">
                    Try refining your search terms or publish a new report above.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {filteredPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      onEdit={(p) => {
                        // Secure ownership check returning high fidelity warning
                        if (!isPostOwner(p.phoneNumber, currentUserPhone)) {
                          setOwnershipWarning({ targetPhone: p.phoneNumber });
                          return;
                        }
                        setEditingPost(p);
                        setShowPostModal(true);
                      }}
                      onDelete={handleDeletePost}
                      onOpenMap={handleOpenMapForPost}
                      lang={lang}
                      t={t}
                      currentUserPhone={currentUserPhone}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Page 2: Found Person Reports */}
          {activeTab === 'found' && (
            <div className="flex flex-col gap-5" id="page-found-reports-group">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">{t.foundTab}</h2>
                  <p className="text-xs text-slate-550 font-medium">Reports uploaded by citizens who found individuals safely</p>
                </div>

                <button
                  onClick={() => {
                    if (!currentUserPhone) {
                      setShowRegisterModal(true);
                      return;
                    }
                    setEditingReport(null);
                    setShowReportModal(true);
                  }}
                  className="py-3 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 font-bold text-xs text-white border border-emerald-700 transition flex items-center justify-center gap-2 cursor-pointer shadow-sm hover:shadow-xs translate-y-0 active:translate-y-0.5"
                  id="btn-trigger-report-found"
                >
                  <Plus className="w-4.5 h-4.5" />
                  {t.reportFound}
                </button>
              </div>

              {/* Found reports feed */}
              {foundReports.length === 0 ? (
                <div className="py-16 text-center text-slate-400 flex flex-col items-center justify-center px-6">
                  <Inbox className="w-12 h-12 text-slate-300 stroke-1 mb-3" />
                  <p className="font-bold text-slate-700 text-sm">
                    {lang === 'ur' ? 'ابھی تک کوئی رپورٹ نہیں ملی۔' : 'No citizens found person reports received.'}
                  </p>
                  <p className="text-xs text-slate-400 font-medium max-w-xs mt-1">
                    Help make a difference. Publish sightings if someone is waiting or needs aid.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {foundReports.map((report) => (
                    <ReportCard
                      key={report.id}
                      report={report}
                      onEdit={(r) => {
                        if (!isPostOwner(r.phoneNumber, currentUserPhone)) {
                          setOwnershipWarning({ targetPhone: r.phoneNumber });
                          return;
                        }
                        setEditingReport(r);
                        setShowReportModal(true);
                      }}
                      onDelete={handleDeleteReport}
                      lang={lang}
                      t={t}
                      currentUserPhone={currentUserPhone}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Page 3: Map View */}
          {activeTab === 'map' && (
            <div className="flex flex-col gap-4 animate-fadeIn" id="page-map-view-group">
              <InteractiveMap
                posts={posts}
                sightings={sightings}
                activePostId={activePostId}
                onAddSighting={handleAddSighting}
                onUpdateSighting={handleUpdateSighting}
                onDeleteSighting={handleDeleteSighting}
                lang={lang}
                t={t}
                currentUserPhone={currentUserPhone}
                onCloseMap={() => setActivePostId(null)}
              />
            </div>
          )}

          {/* Page 4: Policy Notice View */}
          {activeTab === 'policy' && (
            <PolicyNoticeView lang={lang} />
          )}

          {/* Page 5: Admin Panel View */}
          {activeTab === 'admin' && currentUserPhone === '111' && (
            <AdminPortalView
              posts={posts}
              reports={foundReports}
              sightings={sightings}
              onEditPost={(p) => {
                setEditingPost(p);
                setShowPostModal(true);
              }}
              onDeletePost={handleDeletePost}
              onEditReport={(r) => {
                setEditingReport(r);
                setShowReportModal(true);
              }}
              onDeleteReport={handleDeleteReport}
              onResetData={() => {
                const demoSeedPosts: MissingPersonPost[] = [
                  {
                    id: 'seed-sajid',
                    fullName: 'Sajid Ahmad',
                    photo: 'PRESET:sajid',
                    address: 'Anarkali Bazaar, Lahore',
                    phoneNumber: '03001234567',
                    status: 'Not Found',
                    createdAt: new Date(Date.now() - 3600000 * 24 * 3).toISOString(),
                    x: 45.5,
                    y: 35.2,
                  },
                  {
                    id: 'seed-zainab',
                    fullName: 'Zainab Fatima',
                    photo: 'PRESET:zainab',
                    address: 'Near GPO Chowk, Mall Road, Rawalpindi',
                    phoneNumber: '03219876543',
                    status: 'Found',
                    createdAt: new Date(Date.now() - 3600000 * 24 * 10).toISOString(),
                    x: 60.2,
                    y: 42.8,
                  },
                  {
                    id: 'seed-usman',
                    fullName: 'Muhammad Usman',
                    photo: 'PRESET:usman',
                    address: 'Karkhano Market, Peshawar',
                    phoneNumber: '03332468101',
                    status: 'Not Found',
                    createdAt: new Date(Date.now() - 3600000 * 24 * 1).toISOString(),
                    x: 25.4,
                    y: 65.8,
                  }
                ];
                syncPosts(demoSeedPosts);
                syncFoundReports([]);
                syncSightings([]);
                triggerNotification(
                  "Database Reset Successfully",
                  "ڈیٹا بیس کامیابی سے ری سیٹ ہوا",
                  "The application state was set to standard test dataset.",
                  "تمام معلومات ٹیسٹ ڈیٹا بیس پر کامیابی سے ری سیٹ کر دی گئی ہیں۔",
                  'post_created'
                );
              }}
              lang={lang}
            />
          )}
        </main>

        {/* Global sticky Bottom Tab Bar Navigation suitable for mobile app sizes */}
        <footer className="sticky bottom-0 bg-white border-t border-slate-200 px-3 py-2 flex items-center justify-around z-30 shadow-md shrink-0" id="app-bottom-nav">
          <button
            onClick={() => {
              setActiveTab('missing');
              setActivePostId(null);
            }}
            className={`flex flex-col items-center justify-center py-2.5 px-4 rounded-xl transition-all cursor-pointer ${
              activeTab === 'missing'
                ? 'text-blue-600 bg-blue-50/50 font-bold border border-blue-100/50'
                : 'text-slate-500 hover:text-slate-800 font-medium'
            }`}
            id="tab-missing-trigger"
          >
            <Sparkles className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-wide font-sans">{t.missingTab}</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('found');
              setActivePostId(null);
            }}
            className={`flex flex-col items-center justify-center py-2.5 px-4 rounded-xl transition-all cursor-pointer ${
              activeTab === 'found'
                ? 'text-emerald-700 bg-emerald-50/60 font-bold border border-emerald-100/50'
                : 'text-slate-500 hover:text-slate-800 font-medium'
            }`}
            id="tab-found-trigger"
          >
            <UserCheck className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-wide font-sans">{t.foundTab}</span>
          </button>

          <button
            onClick={() => setActiveTab('map')}
            className={`flex flex-col items-center justify-center py-2.5 px-4 rounded-xl transition-all cursor-pointer ${
              activeTab === 'map'
                ? 'text-sky-700 bg-sky-50/60 font-bold border border-sky-100/50'
                : 'text-slate-500 hover:text-slate-800 font-medium'
            }`}
            id="tab-map-trigger"
          >
            <MapIcon className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-wide font-sans">{t.mapTab}</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('policy');
              setActivePostId(null);
            }}
            className={`flex flex-col items-center justify-center py-2.5 px-4 rounded-xl transition-all cursor-pointer ${
              activeTab === 'policy'
                ? 'text-rose-700 bg-rose-50/60 font-bold border border-rose-100/50'
                : 'text-slate-500 hover:text-slate-800 font-medium'
            }`}
            id="tab-policy-trigger"
          >
            <AlertTriangle className="w-5 h-5 mb-0.5 animate-pulse" />
            <span className="text-[10px] tracking-wide font-sans">{t.noticeTab}</span>
          </button>

          {currentUserPhone === '111' && (
            <button
              onClick={() => {
                setActiveTab('admin');
                setActivePostId(null);
              }}
              className={`flex flex-col items-center justify-center py-2.5 px-4 rounded-xl transition-all cursor-pointer ${
                activeTab === 'admin'
                  ? 'text-red-700 bg-red-50 font-bold border border-red-100'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
              id="tab-admin-trigger"
            >
              <Shield className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-wide font-sans">{t.adminTab}</span>
            </button>
          )}
        </footer>

        {/* Active App alerts & history sidebar */}
        {showNotificationDrawer && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex justify-end z-50 animate-fadeIn" id="notif-drawer-overlay">
            <div className="bg-white w-full max-w-sm h-full shadow-2xl flex flex-col p-6 animate-slideLeft" id="notif-drawer-content">
              <div className="flex items-center justify-between border-b border-slate-150 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-slate-800 text-base">{t.notificationsTitle}</h3>
                </div>
                <button
                  onClick={() => setShowNotificationDrawer(false)}
                  className="p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close notifications panel"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Alerts history logs list */}
              <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-slate-400 text-center">
                    <Bell className="w-10 h-10 text-slate-200 stroke-1 mb-2" />
                    <p className="text-xs font-bold">{t.noNotificationsYet}</p>
                  </div>
                ) : (
                  [...notifications].reverse().map((notif) => (
                    <div
                      key={notif.id}
                      className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex gap-2.5 items-start relative text-left"
                    >
                      <span className="p-1 bg-slate-200 text-slate-600 rounded text-[9px] font-bold uppercase block shrink-0 mt-0.5">
                        {notif.type.replace('_', ' ')}
                      </span>

                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-800 leading-tight">
                          {lang === 'ur' ? notif.titleUr : notif.titleEn}
                        </h4>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed font-semibold">
                          {lang === 'ur' ? notif.descrUr : notif.descrEn}
                        </p>
                        <span className="text-[9px] text-slate-400 mt-1 block font-mono">
                          {new Date(notif.createdAt).toLocaleTimeString(lang === 'ur' ? 'ur-PK' : 'en-US')}
                        </span>
                      </div>

                      {/* Manual clear alert */}
                      <button
                        onClick={() => handleClearNotif(notif.id)}
                        className="text-slate-300 hover:text-slate-500 absolute top-2 right-2 text-xs"
                        title={t.dismiss}
                      >
                        ×
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Clear button footer */}
              {notifications.length > 0 && (
                <button
                  onClick={() => syncNotifications([])}
                  className="w-full mt-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-lg transition cursor-pointer text-center"
                >
                  {lang === 'ur' ? 'تمام الرٹس ختم کریں' : 'Clear All Alerts History'}
                </button>
              )}
            </div>
          </div>
        )}

        {/* Modal: Publish Missing Person Form */}
        {showPostModal && (
          <PostFormModal
            post={editingPost}
            onSave={handleSavePost}
            onClose={() => {
              setShowPostModal(false);
              setEditingPost(null);
            }}
            lang={lang}
            t={t}
            currentUserPhone={currentUserPhone}
          />
        )}

        {/* Modal: Publish Found Person Form */}
        {showReportModal && (
          <ReportFormModal
            report={editingReport}
            onSave={handleSaveReport}
            onClose={() => {
              setShowReportModal(false);
              setEditingReport(null);
            }}
            lang={lang}
            t={t}
            currentUserPhone={currentUserPhone}
          />
        )}

        {/* Modal: Phone Registration & Login Verification */}
        {showRegisterModal && (
          <RegisterModal
            onClose={() => setShowRegisterModal(false)}
            onSuccess={handleRegisterSuccess}
            lang={lang}
          />
        )}

        {/* Modal: Ownership Restriction Security Warnings */}
        {ownershipWarning && (
          <OwnershipWarningModal
            onClose={() => setOwnershipWarning(null)}
            lang={lang}
            targetPhone={ownershipWarning.targetPhone}
            userPhone={currentUserPhone}
          />
        )}
      </div>
    </div>
  );
}
