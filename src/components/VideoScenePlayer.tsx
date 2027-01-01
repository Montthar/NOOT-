import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Captions,
  CaptionsOff,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import cafeBackdrop from '../assets/images/movie_cafe_scene_1798797422130.jpg';
import stationBackdrop from '../assets/images/movie_city_station_1798797423319.jpg';
import deskBackdrop from '../assets/images/hero_learning_desk_1798310033326.jpg';
import studioBackdrop from '../assets/images/voice_practice_studio_1798310034479.jpg';
import sunsetBackdrop from '../assets/images/exam_milestone_banner_1798310032895.jpg';
import { speakText, stopSpeaking } from '../lib/audio';
import { IS_OFFLINE_APP } from '../lib/offline';
import { getYouGlishUrl, getYouTubeClipSearchUrl } from '../data/videoScenes';
import type { MovieScene, SceneBackdropKey } from '../data/videoScenes';
import type { VocabWord } from '../types';

const BACKDROP_MAP: Record<SceneBackdropKey, string> = {
  cafe: cafeBackdrop,
  station: stationBackdrop,
  desk: deskBackdrop,
  studio: studioBackdrop,
  sunset: sunsetBackdrop,
};

type PartFilter = 'all' | 1 | 2;

interface VideoScenePlayerProps {
  scene: MovieScene;
  lectureWords: VocabWord[];
  onSceneGenerated?: (scene: MovieScene) => void;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedText(text: string, focusWords: string[]): React.ReactNode {
  const cleaned = focusWords.map((w) => w.trim()).filter((w) => w.length >= 2);
  if (cleaned.length === 0) return text;
  const sorted = [...new Set(cleaned)].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(${sorted.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts.map((chunk, idx) => {
    const isMatch = sorted.some((w) => w.toLowerCase() === chunk.toLowerCase());
    if (!isMatch) return <React.Fragment key={idx}>{chunk}</React.Fragment>;
    return (
      <mark
        key={idx}
        className="bg-teal-400/25 text-teal-200 font-bold rounded px-1 py-0.5 underline decoration-teal-300/70 underline-offset-4"
      >
        {chunk}
      </mark>
    );
  });
}

export const VideoScenePlayer: React.FC<VideoScenePlayerProps> = ({
  scene,
  lectureWords,
  onSceneGenerated,
}) => {
  const [partFilter, setPartFilter] = useState<PartFilter>('all');
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [showArabicSub, setShowArabicSub] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator === 'undefined' ? true : navigator.onLine
  );

  // Incremented whenever playback is stopped, restarted, or component unmounts.
  const runIdRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      mountedRef.current = false;
      runIdRef.current += 1;
      stopSpeaking();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const hasPart1 = useMemo(() => scene.lines.some((l) => l.part === 1), [scene.lines]);
  const hasPart2 = useMemo(() => scene.lines.some((l) => l.part === 2), [scene.lines]);

  const visibleLines = useMemo(() => {
    if (partFilter === 1) return scene.lines.filter((l) => l.part === 1);
    if (partFilter === 2) return scene.lines.filter((l) => l.part === 2);
    return scene.lines;
  }, [partFilter, scene.lines]);

  const stopPlayback = useCallback(() => {
    runIdRef.current += 1;
    stopSpeaking();
    if (mountedRef.current) setIsPlaying(false);
  }, []);

  // Reset active line & stop playback when scene or filter changes.
  useEffect(() => {
    stopPlayback();
    setActiveIdx(0);
    setGenError(null);
  }, [scene.id, partFilter, stopPlayback]);

  const safeIdx = Math.min(activeIdx, Math.max(0, visibleLines.length - 1));
  const currentLine = visibleLines[safeIdx] || scene.lines[0];
  const progressPercent =
    visibleLines.length > 0 ? ((safeIdx + 1) / visibleLines.length) * 100 : 0;

  const playFromIndex = useCallback(
    async (startIdx: number, autoAdvance: boolean) => {
      if (visibleLines.length === 0) return;
      const myRunId = runIdRef.current + 1;
      runIdRef.current = myRunId;
      stopSpeaking();
      setIsPlaying(true);

      const endIdx = autoAdvance ? visibleLines.length - 1 : startIdx;
      for (let i = startIdx; i <= endIdx; i++) {
        if (!mountedRef.current || runIdRef.current !== myRunId) return;
        setActiveIdx(i);
        const line = visibleLines[i];
        await speakText(line.text, { lang: scene.lang, slow: slowMode });
        if (!mountedRef.current || runIdRef.current !== myRunId) return;
        if (i < endIdx) {
          await new Promise((resolve) => window.setTimeout(resolve, 420));
        }
      }

      if (mountedRef.current && runIdRef.current === myRunId) {
        setIsPlaying(false);
      }
    },
    [scene.lang, slowMode, visibleLines]
  );

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    const start = safeIdx >= visibleLines.length - 1 ? 0 : safeIdx;
    void playFromIndex(start, true);
  };

  const handleSelectLine = (idx: number) => {
    setActiveIdx(idx);
    void playFromIndex(idx, false);
  };

  const handlePrev = () => {
    const next = Math.max(0, safeIdx - 1);
    setActiveIdx(next);
    if (isPlaying) {
      void playFromIndex(next, true);
    } else {
      void playFromIndex(next, false);
    }
  };

  const handleNext = () => {
    const next = Math.min(visibleLines.length - 1, safeIdx + 1);
    setActiveIdx(next);
    if (isPlaying) {
      void playFromIndex(next, true);
    } else {
      void playFromIndex(next, false);
    }
  };

  const handleRepeat = () => {
    void playFromIndex(safeIdx, false);
  };

  const clipWords = useMemo(() => {
    const fromLine = currentLine?.focusWords || [];
    const fallback = lectureWords.slice(0, 4).map((w) => w.word);
    return [...new Set([...fromLine, ...fallback].map((w) => w.trim()).filter(Boolean))].slice(0, 4);
  }, [currentLine, lectureWords]);

  const handleGenerateNewScene = async () => {
    if (IS_OFFLINE_APP || !isOnline || lectureWords.length === 0) return;
    stopPlayback();
    setIsGenerating(true);
    setGenError(null);
    try {
      const res = await fetch('/api/scene/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          words: lectureWords.slice(0, 10).map((w) => ({
            word: w.word,
            meaning: w.arabicMeaning,
          })),
          lang: scene.lang,
          topic: scene.titleAr,
          lectureId: scene.lectureId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'تعذّر توليد مشهد جديد حالياً.');
      }
      if (data && Array.isArray(data.lines) && data.lines.length > 0 && onSceneGenerated) {
        onSceneGenerated(data as MovieScene);
      } else {
        throw new Error('لم يكتمل نص المشهد. حاول مرة أخرى.');
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'تعذّر توليد المشهد الآن.');
    } finally {
      if (mountedRef.current) setIsGenerating(false);
    }
  };

  const backdropSrc = BACKDROP_MAP[scene.backdrop] || cafeBackdrop;
  const canUseOnlineFeatures = !IS_OFFLINE_APP && isOnline;

  return (
    <div className="rounded-2xl bg-white border border-[#E4E7EC] overflow-hidden">
      {/* Top Bar: Title + Part Filter */}
      <div className="px-5 py-4 border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#F0FDFA] text-[#0F766E] flex items-center justify-center shrink-0">
            <Film className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-[#111827] truncate">
              {scene.titleAr}
            </h2>
            <p className="text-xs text-[#6B7280] truncate">
              {scene.movieStyleAr} · {scene.settingAr}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {([
            { id: 'all' as const, label: 'المشهد كامل', enabled: true },
            { id: 1 as const, label: 'أول 5 كلمات', enabled: hasPart1 },
            { id: 2 as const, label: 'آخر 5 كلمات', enabled: hasPart2 },
          ] as const)
            .filter((t) => t.enabled)
            .map((tab) => {
              const active = partFilter === tab.id;
              return (
                <button
                  key={String(tab.id)}
                  type="button"
                  onClick={() => setPartFilter(tab.id)}
                  className={`min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#0F766E] text-white'
                      : 'bg-[#F7F8FA] text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
        </div>
      </div>

      {/* 16:9 Cinematic Stage */}
      <div className="relative aspect-video w-full bg-[#0B1120] overflow-hidden select-none">
        <img
          src={backdropSrc}
          alt={scene.settingAr}
          className={`absolute inset-0 w-full h-full object-cover transition-transform duration-[4500ms] ease-out ${
            isPlaying ? 'scale-105' : 'scale-100'
          }`}
        />
        {/* Subtle cinematic vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/50" />

        {/* Top Film Strip Metadata */}
        <div className="absolute top-3 inset-x-4 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-white/90">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-black/55 backdrop-blur-sm px-2.5 py-1 font-semibold">
              <span
                className={`w-2 h-2 rounded-full ${
                  isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-white/60'
                }`}
              />
              <span>{isPlaying ? 'يُعرض الآن' : 'مشهد حواري'}</span>
            </span>
            <span className="hidden sm:inline truncate text-white/80 bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-md">
              {scene.settingAr}
            </span>
          </div>
          <span className="tabular-nums rounded-md bg-black/55 backdrop-blur-sm px-2.5 py-1 font-medium shrink-0">
            السطر {visibleLines.length > 0 ? safeIdx + 1 : 0} / {visibleLines.length}
          </span>
        </div>

        {/* Center Play Overlay when stopped */}
        {!isPlaying && currentLine && (
          <button
            type="button"
            onClick={handleTogglePlay}
            aria-label="تشغيل المشهد"
            className="absolute inset-0 flex items-center justify-center group cursor-pointer focus:outline-none"
          >
            <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-teal-600/90 group-hover:bg-teal-500 text-white flex items-center justify-center shadow-2xl ring-4 ring-white/20 transition-transform group-hover:scale-105">
              <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-white mr-[-3px]" />
            </span>
          </button>
        )}

        {/* Active Speaker Badge & Synced Bilingual Subtitles */}
        {currentLine && (
          <div className="absolute bottom-4 inset-x-4 sm:inset-x-6 flex flex-col gap-2 pointer-events-none">
            <div
              className={`flex ${
                currentLine.side === 'right' ? 'justify-end' : 'justify-start'
              }`}
            >
              <span className="inline-flex items-center gap-2 rounded-md bg-teal-700/90 backdrop-blur-sm text-white px-3 py-1 text-xs font-bold shadow">
                <span dir="ltr" className="font-latin">
                  {currentLine.speaker}
                </span>
                <span className="opacity-80 font-normal">· {currentLine.roleAr}</span>
              </span>
            </div>

            <div className="rounded-xl bg-black/75 backdrop-blur-md border border-white/15 px-4 py-3 sm:px-5 sm:py-3.5 text-center space-y-1.5 shadow-xl">
              <p
                dir="ltr"
                className="font-latin text-base sm:text-xl font-semibold text-white leading-snug tracking-normal"
              >
                {renderHighlightedText(currentLine.text, currentLine.focusWords)}
              </p>
              {showArabicSub && (
                <p className="text-xs sm:text-sm text-amber-200/95 leading-relaxed font-medium">
                  {currentLine.translationAr}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Bottom Progress Hairline */}
        <div className="absolute bottom-0 inset-x-0 h-1 bg-white/20">
          <div
            className="h-full bg-teal-400 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Controls Bar */}
      <div className="px-4 sm:px-5 py-3.5 bg-[#F7F8FA] border-b border-[#E4E7EC] flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#0F766E] text-white text-xs sm:text-sm font-semibold hover:bg-[#0D9488] transition-colors cursor-pointer whitespace-nowrap"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? 'إيقاف' : 'تشغيل المشهد'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrev}
            disabled={safeIdx <= 0}
            aria-label="السطر السابق"
            className="w-10 h-10 rounded-xl bg-white border border-[#E4E7EC] text-[#374151] hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleRepeat}
            aria-label="إعادة السطر الحالي"
            title="إعادة السطر"
            className="w-10 h-10 rounded-xl bg-white border border-[#E4E7EC] text-[#374151] hover:border-[#0F766E] hover:text-[#0F766E] flex items-center justify-center transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={safeIdx >= visibleLines.length - 1}
            aria-label="السطر التالي"
            className="w-10 h-10 rounded-xl bg-white border border-[#E4E7EC] text-[#374151] hover:border-[#0F766E] hover:text-[#0F766E] disabled:opacity-40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSlowMode((v) => !v)}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              slowMode
                ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                : 'bg-white border-[#E4E7EC] text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {slowMode ? 'بطيء 0.7×' : 'سرعة عادية'}
          </button>

          <button
            type="button"
            onClick={() => setShowArabicSub((v) => !v)}
            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              showArabicSub
                ? 'bg-[#F0FDFA] border-[#0F766E] text-[#0F766E]'
                : 'bg-white border-[#E4E7EC] text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {showArabicSub ? <Captions className="w-3.5 h-3.5" /> : <CaptionsOff className="w-3.5 h-3.5" />}
            <span>{showArabicSub ? 'الترجمة ظاهرة' : 'إخفاء الترجمة'}</span>
          </button>

          {canUseOnlineFeatures && onSceneGenerated && (
            <button
              type="button"
              onClick={handleGenerateNewScene}
              disabled={isGenerating}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-[#E4E7EC] hover:border-[#0F766E] text-xs font-semibold text-[#111827] hover:text-[#0F766E] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              {isGenerating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{isGenerating ? 'جاري التأليف...' : 'مشهد فيلم جديد'}</span>
            </button>
          )}
        </div>
      </div>

      {genError && (
        <div className="px-5 py-2.5 bg-[#FFF1F2] text-[#BE123C] text-xs border-b border-[#E4E7EC]">
          {genError}
        </div>
      )}

      {/* Interactive Transcript List */}
      <div className="divide-y divide-[#F1F5F9]">
        {visibleLines.map((line, idx) => {
          const isActive = idx === safeIdx;
          return (
            <button
              key={`${scene.id}-line-${idx}`}
              type="button"
              onClick={() => handleSelectLine(idx)}
              className={`w-full px-5 py-3.5 text-right flex items-start justify-between gap-3 transition-colors cursor-pointer ${
                isActive ? 'bg-[#F0FDFA]' : 'hover:bg-[#F7F8FA]'
              }`}
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    dir="ltr"
                    className={`font-latin font-bold ${
                      isActive ? 'text-[#0F766E]' : 'text-[#111827]'
                    }`}
                  >
                    {line.speaker}
                  </span>
                  <span className="text-[#6B7280]">{line.roleAr}</span>
                  <span className="text-[#9CA3AF]">· جزء {line.part}</span>
                </div>
                <p
                  dir="ltr"
                  className="font-latin text-sm font-medium text-[#111827] leading-relaxed text-left"
                >
                  {line.text}
                </p>
                {showArabicSub && (
                  <p className="text-xs text-[#4B5563] leading-relaxed">{line.translationAr}</p>
                )}
              </div>
              <span
                className={`mt-1 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-[#F7F8FA] text-[#6B7280]'
                }`}
              >
                <Volume2 className="w-4 h-4" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Cultural Tip + Real Movie Clip Links */}
      <div className="px-5 py-4 bg-[#F7F8FA] border-t border-[#E4E7EC] space-y-3">
        {scene.culturalTipAr && (
          <p className="text-xs text-[#374151] leading-relaxed">
            <span className="font-bold text-[#0F766E]">ملاحظة من الحوار: </span>
            {scene.culturalTipAr}
          </p>
        )}

        {clipWords.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-[#E4E7EC]">
            <p className="text-xs font-semibold text-[#4B5563]">
              مقاطع أفلام حقيقية لكلمات هذا المشهد:
            </p>
            {canUseOnlineFeatures ? (
              <div className="flex flex-wrap gap-2">
                {clipWords.map((word) => (
                  <div
                    key={word}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-[#E4E7EC] px-2.5 py-1.5 text-xs"
                  >
                    <span dir="ltr" className="font-latin font-bold text-[#111827]">
                      {word}
                    </span>
                    <a
                      href={getYouGlishUrl(word, scene.lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#0F766E] font-semibold hover:underline"
                    >
                      <span>YouGlish</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <span className="text-[#CBD5E1]">|</span>
                    <a
                      href={getYouTubeClipSearchUrl(word, scene.lang)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#B45309] font-semibold hover:underline"
                    >
                      <span>YouTube</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#6B7280]">
                المشهد الحواري يعمل بدون إنترنت؛ اتصل بالإنترنت لفتح مقاطع أفلام حقيقية على YouGlish وYouTube.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
