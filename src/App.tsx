import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Clock,
  Frame,
  LayoutGrid,
  Loader2,
  Palette,
  Pause,
  Play,
  Search,
  Sparkles,
  Store,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { ROOMS_DATA, ROOM_MAP } from './data/roomsData';
import { THEME_CATALOG } from './data/themesCatalog';
import { WALL_MOODS, WALL_MOOD_LIST } from './data/wallMoods';
import {
  ArtworkItem,
  ClockStyle,
  FrameFinish,
  QuoteOrderPayload,
  RoomId,
  ThemeCategory,
  WallMoodId,
} from './types/gallery';
import { RoomVisualizerStage } from './components/RoomVisualizerStage';
import { FloatingRoomStrip } from './components/FloatingRoomStrip';
import { MarketplaceSections } from './components/MarketplaceSections';
import { VendorOrderModal } from './components/VendorOrderModal';
import { Footer } from './components/Footer';
import { searchWallArtworks } from './services/imageSearchService';
import { buildPosterFallbackUrl } from './utils/posterFallback';

const CATEGORIES: Array<'All' | ThemeCategory> = [
  'All',
  'Movies & Series',
  'Anime & Cartoons',
  'Sports & Music',
  'Decorative Clocks',
  'Curated Gallery',
];

const FRAME_FINISHES: Array<{ id: FrameFinish; label: string; dot: string }> = [
  { id: 'matte-black', label: 'Matte Black', dot: '#16181c' },
  { id: 'brushed-gold', label: 'Brushed Gold', dot: '#c8a052' },
  { id: 'natural-oak', label: 'Natural Oak', dot: '#a87d52' },
  { id: 'frameless-canvas', label: 'Canvas Wrap', dot: '#52525b' },
];

export function App() {
  const [activeRoomId, setActiveRoomId] = useState<RoomId>('living');
  const [arrangementIndex, setArrangementIndex] = useState<number>(0);
  const [moodId, setMoodId] = useState<WallMoodId>('warm-beige');
  const [autoMoodSync, setAutoMoodSync] = useState<boolean>(true);
  const [frameFinish, setFrameFinish] = useState<FrameFinish>('matte-black');

  const [activeCategory, setActiveCategory] = useState<'All' | ThemeCategory>('All');
  const [activeThemeId, setActiveThemeId] = useState<string>('architecture-paris');
  const [clockStyle, setClockStyle] = useState<ClockStyle>('oversized-luxury');

  // Auto-cycling pictures
  const [artworkOffset, setArtworkOffset] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);

  // Live automated search state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [searchResults, setSearchResults] = useState<ArtworkItem[] | null>(null);
  const [searchSourceLabel, setSearchSourceLabel] = useState<string>('');

  // Personal photo uploads
  const [uploadedArtworks, setUploadedArtworks] = useState<ArtworkItem[]>([]);
  const [useUploadsOnly, setUseUploadsOnly] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Order / Connect modal state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<'order' | 'connect'>('order');
  const [preselectedVendorId, setPreselectedVendorId] = useState<string | undefined>(undefined);

  const activeRoom = ROOM_MAP[activeRoomId];
  const activeArrangement =
    activeRoom.arrangements[arrangementIndex % activeRoom.arrangements.length];
  const activeMood = WALL_MOODS[moodId];

  const activeTheme = useMemo(
    () => THEME_CATALOG.find((t) => t.id === activeThemeId) || THEME_CATALOG[0],
    [activeThemeId]
  );

  // Determine active artwork list (Uploads > Live Search > Theme Catalog)
  const activeArtworks: ArtworkItem[] = useMemo(() => {
    if (useUploadsOnly && uploadedArtworks.length > 0) {
      return uploadedArtworks;
    }
    if (searchResults && searchResults.length > 0) {
      return searchResults;
    }
    return activeTheme.artworks;
  }, [useUploadsOnly, uploadedArtworks, searchResults, activeTheme]);

  // Smooth auto-cycle every 4.2 seconds when playing
  useEffect(() => {
    if (!isPlaying || activeArtworks.length <= 1) return;
    const timer = window.setInterval(() => {
      setArtworkOffset((prev) => (prev + 1) % Math.max(activeArtworks.length, 1));
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isPlaying, activeArtworks.length]);

  const handleSelectRoom = (roomId: RoomId) => {
    setActiveRoomId(roomId);
    setArrangementIndex(0);
    const nextRoom = ROOM_MAP[roomId];
    setFrameFinish(nextRoom.arrangements[0].defaultFrameFinish);
    if (autoMoodSync && !activeTheme.isDarkTheme) {
      setMoodId(nextRoom.defaultMood);
    }
  };

  const handleNextArrangement = () => {
    const nextIdx = (arrangementIndex + 1) % activeRoom.arrangements.length;
    setArrangementIndex(nextIdx);
    const nextArr = activeRoom.arrangements[nextIdx];
    setFrameFinish(nextArr.defaultFrameFinish);
    if (nextArr.clockStyleDefault) {
      setClockStyle(nextArr.clockStyleDefault);
    }
  };

  const handleNextPictures = () => {
    setArtworkOffset((prev) => (prev + 1) % Math.max(activeArtworks.length, 1));
  };

  const handleSelectTheme = (themeId: string) => {
    const found = THEME_CATALOG.find((t) => t.id === themeId);
    if (!found) return;

    setActiveThemeId(themeId);
    setSearchResults(null);
    setSearchQuery('');
    setUseUploadsOnly(false);
    setArtworkOffset(0);

    // Auto Mood Sync: dark themes shift wall & lighting to moody dark; bright themes shift light
    if (autoMoodSync) {
      setMoodId(found.recommendedMood);
    }

    // If user picks a Decorative Clock theme, switch active room to its clock centerpiece arrangement
    if (found.clockStyle) {
      setClockStyle(found.clockStyle);
      const clockIdx = activeRoom.arrangements.findIndex(
        (a) => a.splitMode === 'clock-centerpiece'
      );
      if (clockIdx !== -1) {
        setArrangementIndex(clockIdx);
      }
    }
  };

  const handleManualMoodOverride = (id: WallMoodId) => {
    setMoodId(id);
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setUseUploadsOnly(false);
    try {
      const bundle = await searchWallArtworks(searchQuery);
      setSearchResults(bundle.items);
      setSearchSourceLabel(bundle.sourceLabel);
      setArtworkOffset(0);

      // Smart mood hint based on query keywords
      if (autoMoodSync) {
        const q = searchQuery.toLowerCase();
        const darkKeywords = ['peaky', 'breaking', 'snowfall', 'scarface', 'batman', 'noir', 'dark', 'black'];
        const brightKeywords = ['simpsons', 'supa', 'graduation', 'wedding', 'beach', 'flower', 'sun'];
        if (darkKeywords.some((k) => q.includes(k))) {
          setMoodId('dark-charcoal');
        } else if (brightKeywords.some((k) => q.includes(k))) {
          setMoodId('crisp-white');
        }
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSearchResults(null);
    setSearchSourceLabel('');
  };

  const handleUploadFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const mapped: ArtworkItem[] = files.map((file, idx) => ({
      id: `upload-${Date.now()}-${idx}`,
      title: file.name.replace(/\.[^.]+$/, ''),
      subtitle: 'Personal Event Upload',
      themeId: 'personal-upload',
      imageUrl: URL.createObjectURL(file),
      fallbackSeed: {
        palette: ['#dfd3c3', '#c7b59e', '#a9947b'],
        accent: '#d97706',
        label: 'Personal Photo',
        motif: 'portrait',
      },
    }));

    setUploadedArtworks((prev) => [...mapped, ...prev]);
    setUseUploadsOnly(true);
    setSearchResults(null);
    setArtworkOffset(0);

    if (autoMoodSync) {
      setMoodId('warm-beige');
    }
    e.target.value = '';
  };

  const handleLoadArrangementFromCard = (roomId: RoomId, arrangementId: string) => {
    const room = ROOM_MAP[roomId];
    const idx = room.arrangements.findIndex((a) => a.id === arrangementId);
    setActiveRoomId(roomId);
    setArrangementIndex(idx >= 0 ? idx : 0);
    const chosen = room.arrangements[idx >= 0 ? idx : 0];
    setFrameFinish(chosen.defaultFrameFinish);
    if (autoMoodSync) {
      setMoodId(room.defaultMood);
    }
  };

  const handlePreviewClockStyle = (style: ClockStyle) => {
    setClockStyle(style);
    const clockIdx = activeRoom.arrangements.findIndex(
      (a) => a.splitMode === 'clock-centerpiece'
    );
    if (clockIdx !== -1) {
      setArrangementIndex(clockIdx);
    }
    const matchingClockTheme = THEME_CATALOG.find((t) => t.clockStyle === style);
    if (matchingClockTheme) {
      setActiveThemeId(matchingClockTheme.id);
      if (autoMoodSync) {
        setMoodId(matchingClockTheme.recommendedMood);
      }
    }
  };

  const openModal = (mode: 'order' | 'connect', vendorId?: string) => {
    setModalMode(mode);
    setPreselectedVendorId(vendorId);
    setModalOpen(true);
  };

  const visibleThemes = useMemo(() => {
    if (activeCategory === 'All') return THEME_CATALOG;
    return THEME_CATALOG.filter((t) => t.category === activeCategory);
  }, [activeCategory]);

  const hasClockSlot = activeArrangement.slots.some((s) => s.isClockSlot);
  const frameCount = activeArrangement.slots.filter((s) => !s.isClockSlot).length;

  const currentThemeDisplay = useUploadsOnly
    ? 'Personal Event Photos'
    : searchResults
    ? `Search: "${searchQuery}"`
    : activeTheme.label;

  const orderPayload: QuoteOrderPayload = {
    mode: modalMode,
    roomName: activeRoom.name,
    arrangementName: activeArrangement.name,
    wallMoodName: activeMood.name,
    frameCount,
    frameFinish,
    hasClock: hasClockSlot,
    clockStyle: hasClockSlot ? clockStyle : undefined,
    themeName: currentThemeDisplay,
    selectedArtworks: activeArtworks.map((a) => a.title),
    hasCustomUploads: useUploadsOnly && uploadedArtworks.length > 0,
    vendorId: preselectedVendorId,
  };

  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-white">
      {/* STICKY GALLERY HEADER */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-neutral-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#visualizer" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-amber-400 text-neutral-950 flex items-center justify-center shadow-md shadow-amber-400/20">
              <Frame className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold tracking-tight text-base text-white block leading-none">
                WallCraft Studio
              </span>
              <span className="text-[10px] tracking-[0.18em] uppercase text-amber-400">
                Gallery & Framing
              </span>
            </div>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-neutral-300">
            <a href="#visualizer" className="hover:text-white transition">
              Room Visualizer
            </a>
            <a href="#arrangements" className="hover:text-white transition">
              Arrangements
            </a>
            <a href="#clocks" className="hover:text-white transition">
              Wall Clocks
            </a>
            <a href="#how-it-works" className="hover:text-white transition">
              How It Works
            </a>
            <a href="#vendors" className="hover:text-white transition">
              Local Framers
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-amber-400" />
              Upload Photo
            </button>
            <button
              type="button"
              onClick={() => openModal('order')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-neutral-950 text-xs font-semibold transition shadow-md shadow-amber-400/15 cursor-pointer"
            >
              Order Set
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* HERO SECTION + LIVE PHOTOREALISTIC VISUALIZER */}
      <section
        id="visualizer"
        className="relative overflow-hidden transition-all duration-700 pt-6 pb-20 md:pt-10 md:pb-24"
        style={{ background: activeMood.heroBackdrop }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Editorial Intro & Live Room Info */}
            <div className="lg:col-span-5 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-amber-300 backdrop-blur">
                <Sparkles className="w-3.5 h-3.5" />
                Live True-to-Scale Room Visualizer
              </div>

              <h1 className="text-3xl sm:text-4xl xl:text-[44px] font-semibold tracking-tight leading-[1.12] text-white">
                See Your Wall Art & Clocks in{' '}
                <span className="font-serif italic text-amber-300">
                  {activeRoom.name}
                </span>{' '}
                Before You Frame.
              </h1>

              <p className="text-sm sm:text-base text-neutral-300 leading-relaxed max-w-xl mx-auto lg:mx-0">
                {activeRoom.tagline} Sync wall lighting, switch layouts, test pop-culture icons or personal event photos, and order locally.
              </p>

              {/* Quick Live Snapshot Badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
                <span className="px-3 py-1.5 rounded-xl bg-black/35 border border-white/10 text-xs text-neutral-200">
                  Layout: <strong className="text-white">{activeArrangement.layoutTag}</strong>
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-black/35 border border-white/10 text-xs text-neutral-200">
                  Mood: <strong className="text-amber-300">{activeMood.shortName}</strong>
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-black/35 border border-white/10 text-xs text-neutral-200">
                  Theme: <strong className="text-white">{currentThemeDisplay}</strong>
                </span>
              </div>

              {/* Primary Hero Conversion CTAs */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openModal('order')}
                  className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-sm transition shadow-xl shadow-amber-400/20 flex items-center gap-2 cursor-pointer"
                >
                  <Frame className="w-4 h-4" />
                  Order This Set (Print & Frame)
                </button>
                <button
                  type="button"
                  onClick={() => openModal('connect')}
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/18 text-white border border-white/20 font-medium text-sm transition backdrop-blur flex items-center gap-2 cursor-pointer"
                >
                  <Store className="w-4 h-4 text-amber-300" />
                  Connect with a Picture Maker
                </button>
              </div>
            </div>

            {/* Right Interactive Room Visualizer Stage */}
            <div className="lg:col-span-7 flex flex-col items-center">
              <div className="relative w-full flex items-center justify-center max-h-[540px]">
                <div className="w-full max-w-[660px] max-h-[540px] flex items-center justify-center">
                  <RoomVisualizerStage
                    arrangement={activeArrangement}
                    moodId={moodId}
                    frameFinish={frameFinish}
                    artworks={activeArtworks}
                    artworkOffset={artworkOffset}
                    clockStyle={clockStyle}
                    isPlaying={isPlaying}
                  />
                </div>
              </div>

              {/* Quick Stage Playback Overlay Pill */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleNextArrangement}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-medium text-white backdrop-blur transition cursor-pointer"
                >
                  <LayoutGrid className="w-3.5 h-3.5 text-amber-300" />
                  Next Arrangement ({(arrangementIndex % activeRoom.arrangements.length) + 1}/
                  {activeRoom.arrangements.length})
                </button>
                <button
                  type="button"
                  onClick={handleNextPictures}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/15 text-xs font-medium text-white backdrop-blur transition cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Next Pictures
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-medium backdrop-blur transition cursor-pointer ${
                    isPlaying
                      ? 'bg-amber-400/20 border-amber-400/50 text-amber-200'
                      : 'bg-white/10 border-white/15 text-neutral-300'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5" /> Auto-Cycle On
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" /> Auto-Cycle Paused
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FLOATING TRANSLUCENT ROOM SELECTOR STRIP */}
      <FloatingRoomStrip
        rooms={ROOMS_DATA}
        activeRoomId={activeRoomId}
        onSelectRoom={handleSelectRoom}
      />

      {/* STUDIO CONTROL DOCK (MOOD SYNC, THEMES, CLOCKS, SEARCH, UPLOAD) */}
      <section className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-16">
        <div className="rounded-3xl bg-neutral-900/90 border border-white/10 p-5 sm:p-7 shadow-2xl space-y-6">
          {/* Row 1: Wall & Mood Selector + Frame Finish + Clock Style */}
          <div className="grid lg:grid-cols-12 gap-6 pb-6 border-b border-white/10">
            {/* Wall & Mood Selector */}
            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400 flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-amber-400" />
                  Room Wall & Mood Selector
                </span>
                <button
                  type="button"
                  onClick={() => setAutoMoodSync((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                    autoMoodSync
                      ? 'bg-amber-400/15 border-amber-400/40 text-amber-300'
                      : 'bg-white/5 border-white/15 text-neutral-400'
                  }`}
                >
                  <Wand2 className="w-3 h-3" />
                  Mood Sync: {autoMoodSync ? 'Auto' : 'Manual'}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {WALL_MOOD_LIST.map((mood) => {
                  const selected = mood.id === moodId;
                  return (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => handleManualMoodOverride(mood.id)}
                      className={`p-2.5 rounded-xl border text-left transition flex items-center gap-2.5 cursor-pointer ${
                        selected
                          ? 'bg-white/12 border-amber-400 ring-1 ring-amber-400/40'
                          : 'bg-white/[0.03] border-white/10 hover:bg-white/[0.07]'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-lg shrink-0 ring-1 ring-white/25 shadow-inner"
                        style={{
                          background: `linear-gradient(135deg, ${mood.swatchHex}, ${mood.swatchSecondaryHex})`,
                        }}
                      />
                      <span className="text-xs font-medium leading-tight text-white">
                        {mood.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Frame Finish + Optional Clock Style */}
            <div className="lg:col-span-6 grid sm:grid-cols-2 gap-5">
              <div className="space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400 flex items-center gap-1.5">
                  <Frame className="w-3.5 h-3.5 text-amber-400" />
                  Frame Finish
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {FRAME_FINISHES.map((fin) => {
                    const active = frameFinish === fin.id;
                    return (
                      <button
                        key={fin.id}
                        type="button"
                        onClick={() => setFrameFinish(fin.id)}
                        className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                          active
                            ? 'bg-white text-neutral-950 border-white'
                            : 'bg-white/[0.03] text-neutral-300 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0"
                          style={{ backgroundColor: fin.dot }}
                        />
                        {fin.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                  Wall Clock Integration
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'minimalist' as ClockStyle, label: 'Minimalist' },
                      { id: 'acrylic-3d' as ClockStyle, label: '3D Acrylic' },
                      { id: 'oversized-luxury' as ClockStyle, label: 'Luxury Gold' },
                    ] as const
                  ).map((ck) => {
                    const active = hasClockSlot && clockStyle === ck.id;
                    return (
                      <button
                        key={ck.id}
                        type="button"
                        onClick={() => handlePreviewClockStyle(ck.id)}
                        className={`px-2.5 py-2 rounded-xl border text-[11px] font-medium text-center transition cursor-pointer ${
                          active
                            ? 'bg-amber-400 text-neutral-950 border-amber-300 font-semibold'
                            : 'bg-white/[0.03] text-neutral-300 border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {ck.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Automated Search Bar + Personal Photo Upload */}
          <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
            <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search any theme, movie, anime, artist, sport, or decor (e.g. Naruto, Eminem, Ferrari, Gold Abstract)..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-neutral-950 border border-white/15 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="px-5 py-2.5 rounded-xl bg-white text-neutral-950 font-semibold text-xs sm:text-sm hover:bg-amber-300 transition shrink-0 flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Fetching...
                  </>
                ) : (
                  'Populate Frames'
                )}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadFiles}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/45 text-amber-200 text-xs sm:text-sm font-semibold transition flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                Upload Your Own Photo
              </button>

              {uploadedArtworks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setUseUploadsOnly((v) => !v)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                    useUploadsOnly
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                      : 'bg-white/5 border-white/15 text-neutral-300'
                  }`}
                >
                  {useUploadsOnly
                    ? `Showing My Uploads (${uploadedArtworks.length})`
                    : `Use My Uploads (${uploadedArtworks.length})`}
                </button>
              )}
            </div>
          </div>

          {searchSourceLabel && searchResults && (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-amber-400/10 border border-amber-400/30 text-xs text-amber-200">
              <span>
                Loaded <strong>{searchResults.length}</strong> artworks for “{searchQuery}” via{' '}
                <span className="underline decoration-amber-400/50">{searchSourceLabel}</span>
              </span>
              <button
                type="button"
                onClick={handleClearSearch}
                className="text-amber-300 hover:text-white font-semibold cursor-pointer"
              >
                Reset to Themes
              </button>
            </div>
          )}

          {/* Row 3: Category Filter & Pop-Culture / Clock Theme Selector Bar */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                      active
                        ? 'bg-white text-neutral-950'
                        : 'bg-white/5 text-neutral-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {visibleThemes.map((theme) => {
                const isSelected =
                  !useUploadsOnly && !searchResults && activeThemeId === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => handleSelectTheme(theme.id)}
                    className={`shrink-0 px-3.5 py-2 rounded-xl border text-xs font-medium transition flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-amber-400 text-neutral-950 border-amber-300 font-semibold shadow-md shadow-amber-400/15'
                        : 'bg-white/[0.04] text-neutral-200 border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        theme.isDarkTheme ? 'bg-neutral-800 ring-1 ring-amber-400' : 'bg-amber-400'
                      }`}
                    />
                    {theme.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 4: Active Artwork Preview Strip + Conversion CTAs */}
          <div className="pt-4 border-t border-white/10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
            <div className="flex items-center gap-3 overflow-x-auto no-scrollbar max-w-full">
              <span className="text-[11px] uppercase tracking-wider text-neutral-400 shrink-0">
                In Frames:
              </span>
              {activeArtworks.slice(0, 8).map((art, idx) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => setArtworkOffset(idx)}
                  title={art.title}
                  className={`relative w-11 h-14 rounded-lg overflow-hidden shrink-0 border transition cursor-pointer ${
                    artworkOffset % activeArtworks.length === idx
                      ? 'border-amber-400 ring-2 ring-amber-400/40 scale-105'
                      : 'border-white/15 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={art.imageUrl || buildPosterFallbackUrl(art.fallbackSeed, art.title)}
                    alt={art.title}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = buildPosterFallbackUrl(art.fallbackSeed, art.title);
                    }}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0 w-full lg:w-auto">
              <button
                type="button"
                onClick={() => openModal('connect')}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-medium text-white transition cursor-pointer"
              >
                Connect with a Picture Maker
              </button>
              <button
                type="button"
                onClick={() => openModal('order')}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-semibold text-xs sm:text-sm transition shadow-lg shadow-amber-400/20 cursor-pointer"
              >
                Order This Set (Print & Frame)
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FULL WEBSITE MARKETPLACE SECTIONS */}
      <MarketplaceSections
        onLoadArrangement={handleLoadArrangementFromCard}
        onPreviewClockStyle={handlePreviewClockStyle}
        onOpenVendorModal={(vendorId) => openModal('connect', vendorId)}
      />

      {/* FOOTER */}
      <Footer
        onSelectRoom={handleSelectRoom}
        onSelectTheme={handleSelectTheme}
        onOpenOrderModal={() => openModal('order')}
      />

      {/* ORDER / VENDOR CONNECTION MODAL */}
      <VendorOrderModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        payload={orderPayload}
        previewImages={activeArtworks.map((a) => a.imageUrl)}
      />
    </div>
  );
}

export default App;
