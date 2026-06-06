/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Translations {
  appName: string;
  tagline: string;
  missingTab: string;
  foundTab: string;
  mapTab: string;
  noticeTab: string;
  adminTab: string;
  langToggle: string;
  
  // Actions
  createPost: string;
  updatePost: string;
  deletePost: string;
  reportFound: string;
  openMap: string;
  markLocation: string;
  openCurrentLoc: string;
  addNote: string;
  pressMark: string;
  save: string;
  cancel: string;
  statusNotFound: string;
  statusFound: string;
  
  // Placeholders & Labels
  fullName: string;
  photo: string;
  address: string;
  phone: string;
  statusLabel: string;
  notes: string;
  
  fullNamePlaceholder: string;
  addressPlaceholder: string;
  phonePlaceholder: string;
  notesPlaceholder: string;
  sightingNotesPlaceholder: string;
  photoUploadPlaceholder: string;
  
  // Map-related
  mapTitle: string;
  mapInstruction: string;
  clickMapToMark: string;
  sightingHistory: string;
  noSightingsYet: string;
  viewSightingsFor: string;
  markingSightingFor: string;
  markerPlacedAt: string;
  addedByPublic: string;
  
  // Statuses & Details
  notLocated: string;
  locatedSafe: string;
  registeredOn: string;
  postedOn: string;
  phoneClickableHint: string;
  
  // Dialog confirmation
  confirmDelete: string;
  confirmDeletePost: string;
  yesDelete: string;
  noKeep: string;
  
  // Toast & Notifications
  newPostNotification: string;
  newReportNotification: string;
  postUpdatedNotification: string;
  statusChangedNotification: string;
  dismiss: string;
  notificationsTitle: string;
  noNotificationsYet: string;
  close: string;
}

export type Language = 'en' | 'ur';

export const translationsMap: Record<Language, Translations> = {
  en: {
    appName: 'BringThemHome',
    tagline: 'Missing Person Finder & Community Sighting Tracker',
    missingTab: 'Missing Persons',
    foundTab: 'Found Persons',
    mapTab: 'Map Explorer',
    noticeTab: 'Official Policy',
    adminTab: 'Admin Portal',
    langToggle: 'اردو',
    
    createPost: 'Report Missing Person',
    updatePost: 'Edit Information',
    deletePost: 'Remove Post',
    reportFound: 'Report a Found Person',
    openMap: 'Open Sighting Map',
    markLocation: 'Mark Sighting',
    openCurrentLoc: 'Pin My Current Location',
    addNote: 'Sighting Notes',
    pressMark: 'Place Marker',
    save: 'Publish',
    cancel: 'Cancel',
    statusNotFound: 'Not Found',
    statusFound: 'Found / Safely Located',
    
    fullName: 'Full Name',
    photo: 'Photograph / Face Image',
    address: 'Last Seen Address / Location',
    phone: 'Contact Phone Number',
    statusLabel: 'Search Status',
    notes: 'Important Observations',
    
    fullNamePlaceholder: "Enter the person's complete name...",
    addressPlaceholder: 'e.g., Near GPO Chowk, Mall Road, Lahore',
    phonePlaceholder: 'e.g., 0300-1234567',
    notesPlaceholder: 'Enter safety condition, physical features, or current situation...',
    sightingNotesPlaceholder: 'e.g., Seen 5 minutes ago wearing a blue shirt...',
    photoUploadPlaceholder: 'Click to upload or select a photo of this person',
    
    mapTitle: 'Sighting Markers Map',
    mapInstruction: 'Click or touch anywhere on the map grid below to specify the sighting location, then write a note and click Mark.',
    clickMapToMark: 'Click anywhere on the map to target your sighting pin.',
    sightingHistory: 'Public Sightings History',
    noSightingsYet: 'No sightings or markers have been registered for this person yet.',
    viewSightingsFor: 'Viewing Sighting Markers for:',
    markingSightingFor: 'Reporting a sighting for:',
    markerPlacedAt: 'Marker coordinates',
    addedByPublic: 'Sighting report from the public',
    
    notLocated: 'Still Missing',
    locatedSafe: 'Safely Found & Returned Home',
    registeredOn: 'Reported on',
    postedOn: 'Posted on',
    phoneClickableHint: 'Click to call family / guardian',
    
    confirmDelete: 'Confirm Deletion',
    confirmDeletePost: 'Are you sure you want to remove this report? This action cannot be undone.',
    yesDelete: 'Delete Report',
    noKeep: 'Keep Report',
    
    newPostNotification: 'New Missing Person Post Created',
    newReportNotification: 'New Found Person Report Received',
    postUpdatedNotification: 'Post Information Updated',
    statusChangedNotification: 'Status Updated: Located Safely!',
    dismiss: 'Dismiss',
    notificationsTitle: 'App Notifications',
    noNotificationsYet: 'No new alert notifications.',
    close: 'Close'
  },
  ur: {
    appName: 'محفوظ واپسی (BringThemHome)',
    tagline: 'لاپتہ افراد کی تلاش اور عوامی معلومات کا پلیٹ فارم',
    missingTab: 'لاپتہ افراد',
    foundTab: 'ملے ہوئے افراد',
    mapTab: 'نقشہ اور لکیشنز',
    noticeTab: 'اہم نوٹس',
    adminTab: 'ایڈمن پورٹل',
    langToggle: 'English',
    
    createPost: 'لاپتہ فرد کی اطلاع درج کریں',
    updatePost: 'معلومات درست کریں',
    deletePost: 'رپورٹ ختم کریں',
    reportFound: 'ملے ہوئے شخص کی اطلاع دیں',
    openMap: 'نقشہ اور نشانات دیکھیں',
    markLocation: 'جگہ کی نشاندہی کریں',
    openCurrentLoc: 'میری موجودہ لوکیشن سیٹ کریں',
    addNote: 'دیکھے جانے کے احوال / نوٹ',
    pressMark: 'نشان لگائیں',
    save: 'شائع کریں',
    cancel: 'منسوخ کریں',
    statusNotFound: 'ابھی تک لاپتہ',
    statusFound: 'مل گئے / بافاظت واپسی',
    
    fullName: 'مکمل نام',
    photo: 'تصویر / حلیہ',
    address: 'آخری بار دیکھی جانے والی جگہ / پتہ',
    phone: 'رابطہ نمبر (فون)',
    statusLabel: 'تلاش کی موجودہ صورتحال',
    notes: 'اہم معلومات اور احوال',
    
    fullNamePlaceholder: 'لاپتہ شخص کا مکمل نام لکھیں...',
    addressPlaceholder: 'مثال کے طور پر: انارکلی بازار، نزد جی پی او چوک، لاہور',
    phonePlaceholder: 'مثال کے طور پر: 0300-1234567',
    notesPlaceholder: 'جسمانی حلیہ، کپڑوں کا رنگ یا کوئی اور ضروری تفصیل لکھیں...',
    sightingNotesPlaceholder: 'مثال کے طور پر: ۵ منٹ پہلے نیلے رنگ کی قمیض میں دیکھا گیا...',
    photoUploadPlaceholder: 'تصویر منتخب کرنے یا اپلوڈ کرنے کے لیے یہاں کلک کریں',
    
    mapTitle: 'عوامی اطلاعات کا نقشہ',
    mapInstruction: 'لوکیشن منتخب کرنے کے لیے نیچے نقشے پر کسی بھی جگہ کلک کریں، نیچے نوٹ لکھیں اور "نشان لگائیں" پر کلک کریں۔',
    clickMapToMark: 'پن لگانے کے لیے نقشے پر کسی بھی جگہ کلک کریں۔',
    sightingHistory: 'عوام کی طرف سے بھیجی گئی اطلاعات',
    noSightingsYet: 'اس لاپتہ فرد کے بارے میں ابھی تک عوام کی طرف سے کوئی معلومات یا نشان درج نہیں کیا گیا۔',
    viewSightingsFor: 'اطلاعات برائے لاپتہ فرد:',
    markingSightingFor: 'نشان دہی برائے لاپتہ فرد:',
    markerPlacedAt: 'نقشے کے نقاط',
    addedByPublic: 'عوام کی طرف سے بھیجی گئی لوکیشن رپورٹ',
    
    notLocated: 'تلاش جاری ہے',
    locatedSafe: 'بافاظت مل گئے ہیں (الحمدللہ)',
    registeredOn: 'اطلاع درج کی گئی',
    postedOn: 'شائع شدہ',
    phoneClickableHint: 'خاندان / سرپرست کو کال کرنے کے لیے کلک کریں',
    
    confirmDelete: 'رپورٹ ختم کرنے کی تصدیق',
    confirmDeletePost: 'کیا آپ واقعی اس رپورٹ کو ختم کرنا چاہتے ہیں؟ یہ عمل واپس نہیں لیا جا سکتا۔',
    yesDelete: 'ہاں، ختم کریں',
    noKeep: 'تبدیلی نہ کریں',
    
    newPostNotification: 'نئی لاپتہ فرد کی رپورٹ درج کی گئی ہے',
    newReportNotification: 'ملنے والے شخص کی نئی رپورٹ موصول ہوئی ہے',
    postUpdatedNotification: 'رپورٹ کی معلومات اپ ڈیٹ کر دی گئی ہیں',
    statusChangedNotification: 'لاپتہ فرد مل گئے ہیں (الحمدللہ)!',
    dismiss: 'ٹھیک ہے',
    notificationsTitle: 'اطلاعات (نوٹیفیکیشنز)',
    noNotificationsYet: 'کوئی نئی اطلاع موجود نہیں ہے۔',
    close: 'بند کریں'
  }
};
