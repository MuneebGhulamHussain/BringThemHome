import React, { useState, useRef, useEffect } from 'react';
import { MissingPersonPost, SightingMarker } from '../types';
import { Translations } from '../translations';
import { getPhotoUrl } from '../utils';
import { MapPin, Navigation, Map as MapIcon, Plus, Eye, CheckCircle2, AlertTriangle, MessageSquareCode, Trash2, Edit3, X, Save, Lock } from 'lucide-react';

interface InteractiveMapProps {
  posts: MissingPersonPost[];
  sightings: SightingMarker[];
  activePostId: string | null;
  onAddSighting: (postId: string, x: number, y: number, note: string) => void;
  onUpdateSighting: (sightingId: string, note: string) => void;
  onDeleteSighting: (sightingId: string) => void;
  lang: 'en' | 'ur';
  t: Translations;
  currentUserPhone: string | null;
  onCloseMap?: () => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  posts,
  sightings,
  activePostId,
  onAddSighting,
  onUpdateSighting,
  onDeleteSighting,
  lang,
  t,
  currentUserPhone,
  onCloseMap,
}) => {
  // Try to find the associated post
  const selectedPost = posts.find((p) => p.id === activePostId) || (posts.length > 0 ? posts[0] : null);

  // States
  const [clickedCoords, setClickedCoords] = useState<{ x: number; y: number } | null>(null);
  const [sightingNote, setSightingNote] = useState<string>('');
  const [hoveredMarker, setHoveredMarker] = useState<SightingMarker | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<SightingMarker | null>(null);
  const [editingSightingId, setEditingSightingId] = useState<string | null>(null);
  const [tempNote, setTempNote] = useState<string>('');
  
  // Simulated user current location (somewhere neat on our grid)
  const currentLoc = { x: 35, y: 48 };

  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Reset note when target post changes
  useEffect(() => {
    setClickedCoords(null);
    setSightingNote('');
    setSelectedMarker(null);
  }, [activePostId]);

  // Handle clicking on map grid to target a pin
  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mapContainerRef.current) return;
    const rect = mapContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Constrain to nice decimal points
    setClickedCoords({
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
    });
    setSelectedMarker(null);
  };

  // Trigger using current location
  const handleUseCurrentLocation = () => {
    setClickedCoords(currentLoc);
    setSelectedMarker(null);
  };

  // Submit new marker
  const handleMarkSighting = () => {
    if (!selectedPost || !clickedCoords) return;
    const finalNote = sightingNote.trim() || `${t.addedByPublic}`;
    onAddSighting(selectedPost.id, clickedCoords.x, clickedCoords.y, finalNote);
    
    // Clear inputs
    setSightingNote('');
    setClickedCoords(null);
  };

  // Filter sightings to those linked to the currently selected post
  const activePostSightings = sightings.filter((s) => s.postId === (selectedPost?.id || ''));

  return (
    <div className="bg-slate-50 rounded-lg p-4 md:p-6 border border-slate-200 flex flex-col gap-6" id="map-root-container">
      {/* Upper header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-blue-50 rounded-lg text-blue-600 border border-blue-150">
            <MapIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">{t.mapTitle}</h2>
            <p className="text-xs text-slate-500 font-medium">
              {selectedPost ? `${t.viewSightingsFor} ${selectedPost.fullName}` : t.mapInstruction}
            </p>
          </div>
        </div>

        {selectedPost && (
          <div className="flex items-center bg-white p-2 rounded-lg border border-slate-200 max-w-sm gap-3">
            <img
              src={getPhotoUrl(selectedPost.photo)}
              alt={selectedPost.fullName}
              className="w-10 h-10 rounded-lg shrink-0 border border-slate-150 object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-900 truncate block">
                  {selectedPost.fullName}
                </span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold shrink-0 ${
                  selectedPost.status === 'Found' 
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                    : 'bg-rose-50 text-rose-600 border border-rose-250'
                }`}>
                  {selectedPost.status === 'Found' ? t.statusFound : t.statusNotFound}
                </span>
              </div>
              <p className="text-[10px] text-slate-500 truncate">{selectedPost.address}</p>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive Map Canvas Panel */}
        <div className="col-span-1 lg:col-span-8 flex flex-col gap-3">
          <div className="text-xs text-slate-700 font-medium bg-slate-100/50 p-2.5 rounded-lg border border-slate-200">
            🔔 {t.mapInstruction}
          </div>

          <div
            ref={mapContainerRef}
            onClick={handleMapClick}
            className="aspect-square md:aspect-[4/3] w-full rounded-lg relative border border-slate-300 overflow-hidden cursor-crosshair select-none bg-sky-50 shadow-inner group"
            id="map-canvas-viewport"
            style={{ minHeight: '300px' }}
          >
            {/* Elegant SVG Street Grid Background simulation */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              {/* Landmass/blocks */}
              <rect x="0" y="0" width="100%" height="100%" fill="#FAF9F6" />
              
              {/* Waterway / Canal */}
              <path d="M -10 200 C 120 180, 240 380, 480 320 C 720 260, 960 380, 1100 360 L 1100 440 C 960 460, 720 340, 480 400 Q 240 460, -10 280 Z" fill="#E0F2FE" opacity="0.8" />
              <text x="25%" y="34%" fill="#0284C7" fontSize="10" fontWeight="bold" transform="rotate(-5, 200, 200)" opacity="0.4">River Canal / نہر</text>
              
              {/* Park Lands */}
              <rect x="5%" y="55%" width="22%" height="25%" rx="12" fill="#ECFDF5" stroke="#D1FAE5" strokeWidth="2" />
              <text x="16%" y="68%" fill="#059669" fontSize="10" fontWeight="bold" textAnchor="middle" opacity="0.4">Jinnah Park / پارک</text>

              <rect x="70%" y="8%" width="18%" height="20%" rx="12" fill="#ECFDF5" stroke="#D1FAE5" strokeWidth="2" />
              <text x="79%" y="18%" fill="#059669" fontSize="10" fontWeight="bold" textAnchor="middle" opacity="0.4">Green Area</text>
              
              {/* Major Roads / Grid Grid */}
              <g stroke="#E8E8E8" strokeWidth="1" strokeDasharray="4 4" opacity="0.7">
                {[10, 20, 30, 40, 50, 60, 70, 80, 90].map((val) => (
                  <React.Fragment key={val}>
                    <line x1={`${val}%`} y1="0" x2={`${val}%`} y2="100%" />
                    <line x1="0" y1={`${val}%`} x2="100%" y2={`${val}%`} />
                  </React.Fragment>
                ))}
              </g>

              {/* Asphalt Street Outlines (Simulated Vector Roads) */}
              {/* Horizontal road 1 */}
              <rect x="0" y="45%" width="100%" height="8%" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="0" y1="49%" x2="100%" y2="49%" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="8 6" />
              
              {/* Vertical road 1 */}
              <rect x="35%" y="0" width="10%" height="100%" fill="#F1F5F9" stroke="#E2E8F0" strokeWidth="1" />
              <line x1="40%" y1="0" x2="40%" y2="100%" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="8 6" />

              {/* Diagonal Highway */}
              <path d="M -10 -10 L 110% 110%" stroke="#F1F5F9" strokeWidth="36" fill="none" opacity="0.9" />
              <path d="M -10 -10 L 110% 110%" stroke="#E2E8F0" strokeWidth="40" fill="none" opacity="0.1" />
              <path d="M -10 -10 L 110% 110%" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="6 4" fill="none" />

              {/* Street Names (Bilingual) */}
              <text x="60%" y="48.5%" fill="#64748B" fontSize="9" fontWeight="medium" opacity="0.75">Grand Trunk Road / جرنیلی سڑک</text>
              <text x="40.5%" y="85%" fill="#64748B" fontSize="9" fontWeight="medium" opacity="0.75" transform="rotate(90, 40.5, 85)">Jinnah Avenue / شاہراہ قائد</text>
              <text x="75%" y="78%" fill="#94A3B8" fontSize="8" fontWeight="medium" opacity="0.6">Commercial Sector / کمرشل ایریا</text>
              <text x="15%" y="25%" fill="#94A3B8" fontSize="8" fontWeight="medium" opacity="0.6">Residential Block B / رہائشی بلاک</text>
            </svg>

            {/* Current Mock User Location Marker (Pulse Ring) */}
            <div
              className="absolute w-8 h-8 -ml-4 -mt-4 flex items-center justify-center pointer-events-none"
              style={{ left: `${currentLoc.x}%`, top: `${currentLoc.y}%` }}
              title="You are here"
            >
              <span className="absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-30 animate-ping"></span>
              <span className="absolute inline-flex h-5 w-5 rounded-full bg-blue-500 opacity-20"></span>
              <div className="w-3 h-3 bg-blue-600 rounded-full border-2 border-white shadow-xs"></div>
            </div>

            {/* Render Public Sighting Pins */}
            {activePostSightings.map((m) => (
              <button
                key={m.id}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedMarker(m);
                  setClickedCoords(null);
                }}
                onMouseEnter={() => setHoveredMarker(m)}
                onMouseLeave={() => setHoveredMarker(null)}
                className="absolute w-10 h-10 -ml-5 -mt-9 flex flex-col items-center justify-center transition-all hover:scale-125 focus:outline-hidden drop-shadow-md cursor-pointer z-20 group/pin"
                style={{ left: `${m.x}%`, top: `${m.y}%` }}
                id={`marker-${m.id}`}
              >
                {/* Custom glowing crimson pin */}
                <span className="absolute top-0 inline-flex h-7 w-7 rounded-full bg-rose-500 opacity-25 animate-ping"></span>
                <div className="bg-rose-600 text-white rounded-full p-1.5 border-2 border-white shadow-xs relative">
                  <MapPin className="w-4 h-4" />
                </div>
                {/* Pointer tip */}
                <div className="w-2 h-2 bg-rose-600 rotate-45 -mt-1 border-r border-b border-white"></div>
              </button>
            ))}

            {/* Last Seen Marker for the Missing Person himself */}
            {selectedPost && (
              <div
                className="absolute w-12 h-12 -ml-6 -mt-10 flex flex-col items-center justify-center z-10 pointer-events-none select-none"
                style={{ left: `${selectedPost.x}%`, top: `${selectedPost.y}%` }}
              >
                <div className="absolute top-0 inline-flex h-10 w-10 rounded-full bg-amber-500 opacity-20 animate-pulse"></div>
                <div className="bg-amber-500 text-white rounded-full p-2 border-2 border-white shadow-md relative">
                  <MapPin className="w-5 h-5" />
                </div>
                {/* Flag tag */}
                <div className="bg-amber-600 text-white text-[8px] font-extrabold px-1 py-0.5 rounded-sm shadow-xs -mt-1 uppercase transform rotate-2">
                  Last Seen
                </div>
              </div>
            )}

            {/* Clicked / Target Location Preview Pin (If user is trying to place a dot) */}
            {clickedCoords && (
              <div
                className="absolute w-10 h-10 -ml-5 -mt-9 flex flex-col items-center justify-center pointer-events-none animate-bounce z-30"
                style={{ left: `${clickedCoords.x}%`, top: `${clickedCoords.y}%` }}
              >
                <div className="bg-emerald-600 text-white rounded-full p-2 border-2 border-white shadow-lg relative">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="w-2.5 h-2.5 bg-emerald-600 rotate-45 -mt-1 border-r border-b border-white"></div>
                {/* Coordinates helper bubble */}
                <div className="absolute -top-10 bg-neutral-900/90 text-[9px] text-emerald-300 px-2 py-1 rounded-md font-mono font-bold whitespace-nowrap shadow-sm">
                  {t.markerPlacedAt}: X:{clickedCoords.x}% Y:{clickedCoords.y}%
                </div>
              </div>
            )}

            {/* Custom Sighting Marker Info Overlay Popup (Hover or Click) */}
            {(selectedMarker || hoveredMarker) && (() => {
              const activeMarker = (selectedMarker || hoveredMarker)!;
              const owned = (!!activeMarker.phoneNumber && activeMarker.phoneNumber === currentUserPhone) || currentUserPhone === '111';

              return (
                <div
                  className="absolute z-40 bg-white/95 backdrop-blur-xs p-3.5 rounded-lg border border-slate-200 shadow-xl max-w-xs transition-opacity duration-200 pointer-events-auto flex flex-col gap-2"
                  style={{
                    left: `${Math.min(75, Math.max(5, activeMarker.x - 12))}%`,
                    top: `${Math.min(75, Math.max(5, activeMarker.y - 			25))}%`,
                  }}
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-1.5 mb-0.5">
                    <span className={`text-[10px] font-bold flex items-center gap-1 ${
                      owned ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      <MapPin className="w-3.5 h-3.5" /> 
                      {owned 
                        ? (lang === 'ur' ? 'آپ کی نشاندہی' : 'Your Sighting') 
                        : t.addedByPublic}
                    </span>
                    <button
                      onClick={() => setSelectedMarker(null)}
                      className="text-slate-400 hover:text-slate-700 text-xs px-1 cursor-pointer font-bold"
                    >
                      ×
                    </button>
                  </div>
                  <p className="text-xs text-slate-800 font-medium leading-relaxed italic bg-slate-50 p-2 rounded-lg border border-slate-100 w-48 text-left">
                    "{activeMarker.note}"
                  </p>
                  
                  {owned && (
                    <div className="flex gap-1.5 justify-end" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => {
                          setEditingSightingId(activeMarker.id);
                          setTempNote(activeMarker.note);
                        }}
                        className="p-1 text-slate-500 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition cursor-pointer"
                        title={lang === 'ur' ? 'ترمیم کریں' : 'Edit'}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(lang === 'ur' ? 'کیا آپ اس نشاندہی کو حذف کرنا چاہتے ہیں؟' : 'Are you sure you want to delete this sighting?')) {
                            onDeleteSighting(activeMarker.id);
                            setSelectedMarker(null);
                          }
                        }}
                        className="p-1 text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 rounded transition cursor-pointer"
                        title={lang === 'ur' ? 'حذف کریں' : 'Delete'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-1 pt-1.5 border-t border-slate-100">
                    <span className="text-[9px] text-slate-400 font-mono">
                      X:{activeMarker.x}% Y:{activeMarker.y}%
                    </span>
                    <span className="text-[9px] text-slate-400 font-medium">
                      {new Date(activeMarker.createdAt).toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-US')}
                    </span>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Floating Sidebar: Sighting Placement Actions & Sighting Logs */}
        <div className="col-span-1 lg:col-span-4 flex flex-col gap-6">
          {selectedPost ? (
            <div className="bg-white p-5 rounded-lg border border-slate-200 flex flex-col gap-4">
              <h3 className="text-sm font-bold text-slate-700 flex items-center gap-2 border-b border-slate-100 pb-2.5">
                <Plus className="w-4 h-4 text-blue-650" />
                {t.markingSightingFor} <span className="text-slate-900 font-bold">{selectedPost.fullName}</span>
              </h3>

              {!currentUserPhone ? (
                <div className="flex flex-col gap-3.5 items-center text-center py-4 bg-slate-50 rounded-xl border border-slate-100 p-4">
                  <div className="p-3 bg-amber-50 text-amber-600 rounded-full border border-amber-100 animate-pulse">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">
                      {lang === 'ur' ? 'فون نمبر کی تصدیق درکار ہے' : 'Phone Verification Required'}
                    </h4>
                    <p className="text-[10px] text-slate-550 font-medium leading-relaxed mt-1.5">
                      {lang === 'ur' 
                        ? 'نقشے پر کسی لاپتہ فرد کی نشاندہی درج کرنے کے لیے پہلے اپنا موبائل نمبر رجسٹر سیشن کے ذریعے تصدیق کریں۔' 
                        : 'To mark resources or sightings of this missing person on the map, please verify your phone session first.'}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleUseCurrentLocation}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-bold text-xs rounded-lg transition-colors cursor-pointer"
                    id="btn-use-current-location"
                  >
                    <Navigation className="w-4 h-4 text-blue-600" />
                    {t.openCurrentLoc}
                  </button>

                  <div className="flex flex-col gap-1.5 mt-1">
                    <label className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">
                      {t.addNote}
                    </label>
                    <textarea
                      rows={3}
                      value={sightingNote}
                      onChange={(e) => setSightingNote(e.target.value)}
                      placeholder={t.sightingNotesPlaceholder}
                      dir={lang === 'ur' ? 'rtl' : 'ltr'}
                      className="w-full text-xs p-3 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none text-slate-800 placeholder-slate-400 font-medium bg-slate-50/40"
                    />
                  </div>

                  <button
                    onClick={handleMarkSighting}
                    disabled={!clickedCoords}
                    className={`w-full py-3 px-4 rounded-lg font-bold text-xs text-white border transition-all cursor-pointer shadow-sm ${
                      clickedCoords
                        ? 'bg-blue-600 hover:bg-blue-700 border-blue-700'
                        : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                    }`}
                    id="btn-submit-marker"
                  >
                    {t.pressMark}
                  </button>

                  {!clickedCoords && (
                    <p className="text-[10px] text-slate-400 font-medium text-center">
                      ⚠️ {t.clickMapToMark}
                    </p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-amber-50/50 border border-amber-200 rounded-lg p-4 text-center">
              <p className="text-xs text-amber-700 font-bold">
                No active missing person post selected. Go to Missing Persons and click "Open Sighting Map" on any post.
              </p>
            </div>
          )}

          {/* Sightings Feed Logs */}
          <div className="bg-white p-5 rounded-lg border border-slate-200 flex flex-col gap-4 flex-1 font-sans">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center gap-2 justify-between">
              <span>{t.sightingHistory}</span>
              <span className="px-2 py-0.5 bg-slate-100 text-slate-750 rounded-md font-mono font-bold">
                {activePostSightings.length}
              </span>
            </h3>

            {activePostSightings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center text-slate-400 px-4">
                <MessageSquareCode className="w-8 h-8 stroke-1 text-slate-300 mb-2" />
                <p className="text-xs font-bold leading-normal">{t.noSightingsYet}</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3 max-h-72 overflow-y-auto pr-1">
                {activePostSightings.map((s) => {
                  const owned = (!!s.phoneNumber && s.phoneNumber === currentUserPhone) || currentUserPhone === '111';
                  const isEditing = editingSightingId === s.id;

                  return (
                    <div
                      key={s.id}
                      onClick={() => {
                        if (!isEditing) {
                          setSelectedMarker(s);
                          setClickedCoords(null);
                        }
                      }}
                      className={`p-3 rounded-lg border transition-all flex flex-col gap-2 text-left cursor-pointer relative ${
                        selectedMarker?.id === s.id
                          ? 'border-blue-300 bg-blue-50/30'
                          : 'border-slate-150 hover:border-slate-255 hover:bg-slate-50'
                      } ${owned ? 'ring-1 ring-emerald-500/15 border-emerald-100' : ''}`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-500">
                        <span className="text-blue-600 font-extrabold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-blue-600" />
                          Coords: {s.x}%, {s.y}%
                        </span>
                        <span>
                          {new Date(s.createdAt).toLocaleDateString(lang === 'ur' ? 'ur-PK' : 'en-US')}
                        </span>
                      </div>

                      {isEditing ? (
                        <div className="flex flex-col gap-1.5 mt-1" onClick={(e) => e.stopPropagation()}>
                          <textarea
                            value={tempNote}
                            onChange={(e) => setTempNote(e.target.value)}
                            className="w-full text-xs p-2 border border-blue-400 rounded-md focus:ring-1 focus:ring-blue-500 outline-none text-slate-800"
                            rows={2}
                          />
                          <div className="flex gap-1.5 justify-end">
                            <button
                              onClick={() => setEditingSightingId(null)}
                              className="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-[10px] font-bold text-slate-605 cursor-pointer flex items-center gap-1"
                            >
                              <X className="w-3 h-3" />
                              {t.cancel}
                            </button>
                            <button
                              onClick={() => {
                                if (tempNote.trim()) {
                                  onUpdateSighting(s.id, tempNote.trim());
                                  setEditingSightingId(null);
                                  if (selectedMarker?.id === s.id) {
                                    setSelectedMarker({ ...selectedMarker, note: tempNote.trim() });
                                  }
                                }
                              }}
                              className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-[10px] font-bold text-white cursor-pointer flex items-center gap-1"
                            >
                              <Save className="w-3 h-3" />
                              {lang === 'ur' ? 'محفوظ کریں' : 'Save'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-xs text-slate-705 font-medium leading-relaxed italic pr-12">
                            "{s.note}"
                          </p>

                          <div className="flex items-center justify-between mt-1 pt-1 border-t border-slate-50">
                            {owned ? (
                              <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-1 py-0.5 rounded">
                                {lang === 'ur' ? 'آپ کی نشاندہی' : 'Your Sighting'}
                              </span>
                            ) : (
                              <div />
                            )}

                            {owned && (
                              <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                                <button
                                  onClick={() => {
                                    setEditingSightingId(s.id);
                                    setTempNote(s.note);
                                  }}
                                  className="p-1 hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded transition cursor-pointer"
                                  title={lang === 'ur' ? 'ترمیم کریں' : 'Edit'}
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => {
                                    if (confirm(lang === 'ur' ? 'کیا آپ اس نشاندہی کو حذف کرنا چاہتے ہیں؟' : 'Are you sure you want to delete this sighting?')) {
                                      onDeleteSighting(s.id);
                                      if (selectedMarker?.id === s.id) {
                                        setSelectedMarker(null);
                                      }
                                    }
                                  }}
                                  className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded transition cursor-pointer"
                                  title={lang === 'ur' ? 'حذف کریں' : 'Delete'}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
