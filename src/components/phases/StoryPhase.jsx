// src/components/phases/StoryPhase.jsx
import { useState, useEffect } from 'react';
import { FloatingSymbols } from '../shared/FloatingSymbols.jsx';
import CircleSVG from '../shared/CircleSVG.jsx';
import { narrate, stopNarration, playClickSound } from '../../utils/audio.js';
import { storyNarration } from '../../utils/narration.js';
import { STORY_PANELS } from '../../data/storyContent.js';

export function StoryPhase({ muted = false, onDone, onSlideChange }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [letterReveal, setLetterReveal] = useState(0);
  const slide = STORY_PANELS[slideIdx];

  useEffect(() => {
    if (onSlideChange) {
      onSlideChange(slideIdx + 1, STORY_PANELS.length);
    }
  }, [slideIdx, onSlideChange]);

  useEffect(() => {
    if (!muted) {
      narrate(storyNarration(slideIdx), true);
    }
    return () => stopNarration();
  }, [slideIdx, muted]);

  // Animated C-I-R-C-L-E reveal on Section C
  useEffect(() => {
    if (!slide.isInteractive) return;
    if (letterReveal >= 6) return;
    const t = setTimeout(() => setLetterReveal((prev) => prev + 1), 320);
    return () => clearTimeout(t);
  }, [slide.isInteractive, letterReveal]);

  const selectSlide = (nextIdx) => {
    setImageError(false);
    setLetterReveal(0);
    setSlideIdx(nextIdx);
  };

  const goNext = () => {
    playClickSound();
    if (slideIdx < STORY_PANELS.length - 1) {
      selectSlide(slideIdx + 1);
    } else {
      onDone();
    }
  };

  const goPrev = () => {
    playClickSound();
    if (slideIdx > 0) selectSlide(slideIdx - 1);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-5xl max-h-[calc(100dvh-var(--header-h,56px)-28px)] h-full bg-[#160b36]/95 border-2 border-purple-400/40 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-md flex flex-col justify-between fade-in-up z-20 my-auto overflow-hidden">
        {/* Top Header Row: Section Counter (A / B / C) & Dots */}
        <div className="w-full flex items-center justify-between border-b border-white/15 pb-2.5 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="bg-amber-400 text-slate-950 text-xs sm:text-sm font-black uppercase px-2.5 py-0.5 rounded-full shrink-0">
              Section {slide.section}
            </span>
            <span className="text-amber-300 text-xs sm:text-sm font-black uppercase tracking-wider shrink-0">
              {slide.panel} of {STORY_PANELS.length}
            </span>
            <span className="text-white/30 hidden sm:inline">•</span>
            <span className="text-purple-300 text-xs sm:text-sm font-extrabold truncate hidden sm:inline">
              John &amp; Sarah's Circle Hunt
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {STORY_PANELS.map((s, i) => (
              <button
                key={s.id}
                onClick={() => {
                  playClickSound();
                  selectSlide(i);
                }}
                className={`h-7 px-2.5 rounded-full font-display font-black text-xs transition-all cursor-pointer flex items-center justify-center ${
                  i === slideIdx
                    ? 'bg-amber-400 text-slate-950 shadow-[0_0_10px_rgba(250,204,21,0.7)] scale-105'
                    : 'bg-white/15 text-slate-200 hover:bg-white/30'
                }`}
                title={`Go to Section ${s.section}`}
              >
                {s.section}
              </button>
            ))}
          </div>
        </div>

        {/* Middle Two-Column Body Content */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-stretch flex-1 min-h-0 py-2.5 overflow-hidden">
          <div className="md:col-span-5 flex flex-col h-full justify-between gap-2.5 min-h-0 overflow-hidden">
            <div className="relative rounded-2xl overflow-hidden shadow-xl border-2 border-white/20 flex-1 min-h-[120px] w-full bg-[#0f0629] flex items-center justify-center">
              {!imageError ? (
                <img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.imageAlt || slide.title}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-contain rounded-xl transition-transform duration-500 ease-out hover:scale-[1.03]"
                />
              ) : (
                <div
                  style={{ backgroundColor: slide.imageBg || '#1e0e45' }}
                  className="w-full h-full flex flex-col items-center justify-center p-4 text-center select-none"
                >
                  <span className="text-5xl sm:text-6xl mb-2 drop-shadow-lg animate-bounce">
                    {slide.imageEmoji}
                  </span>
                  <span className="font-display font-black text-lg sm:text-xl text-amber-300">
                    {slide.title}
                  </span>
                </div>
              )}
            </div>

            <div className="w-full bg-[#1e0e45]/95 border-2 border-amber-400/50 rounded-2xl px-3.5 py-2.5 flex items-center gap-3 backdrop-blur-md shadow-lg shrink-0">
              <span className="text-2xl sm:text-3xl shrink-0">{slide.characterEmoji}</span>
              <div className="text-left flex-1 min-w-0">
                <span className="text-[11px] font-mono font-black text-amber-400 block tracking-wider uppercase mb-0.5">
                  {slide.character}:
                </span>
                <span className="text-xs sm:text-sm font-extrabold text-amber-100 leading-snug block">
                  "{slide.bubble}"
                </span>
              </div>
            </div>
          </div>

          <div className="md:col-span-7 flex flex-col justify-between h-full gap-2.5 min-h-0 overflow-y-auto pr-1">
            <div className="flex-1 flex flex-col justify-center gap-2.5">
              <div className="inline-flex items-center gap-2 self-start bg-cyan-950/80 border border-cyan-400/40 text-cyan-300 text-xs font-extrabold px-3 py-1 rounded-full">
                <span>🧪</span>
                <span>{slide.stationAlign}</span>
              </div>

              <h2 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-amber-300 leading-tight drop-shadow-[0_2px_12px_rgba(250,204,21,0.3)]">
                {slide.title}
              </h2>

              <p className="text-slate-100 text-sm sm:text-base md:text-lg leading-relaxed font-bold">
                {slide.text}
              </p>

              {slide.section === 'A' && (
                <div className="flex items-center gap-3 bg-[#1e0e45]/80 border border-purple-400/30 rounded-2xl px-4 py-2 self-start">
                  <CircleSVG size={44} animated glow />
                  <span className="text-xs sm:text-sm font-extrabold text-cyan-200">
                    1 Smooth Curved Line · 0 Sharp Corners
                  </span>
                </div>
              )}

              {slide.section === 'B' && (
                <div className="flex flex-wrap items-center gap-2 bg-[#1e0e45]/80 border border-purple-400/30 rounded-2xl px-3.5 py-2 self-start">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-950/90 border border-emerald-400/50 text-emerald-300 text-xs font-black">
                    🪙 Coin = Circle ✓
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-rose-950/80 border border-rose-400/40 text-rose-200 text-xs font-bold">
                    🥚 Egg = Oval (Stretched)
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-rose-950/80 border border-rose-400/40 text-rose-200 text-xs font-bold">
                    📦 Box = 4 Corners
                  </span>
                </div>
              )}

              {slide.isInteractive && (
                <div className="flex items-center gap-2 flex-wrap pt-1">
                  {'CIRCLE'.split('').map((letter, i) => (
                    <span
                      key={i}
                      className={`w-9 h-10 sm:w-10 sm:h-11 rounded-xl flex items-center justify-center text-lg sm:text-xl font-display font-black transition-all duration-300 ${
                        i < letterReveal
                          ? 'bg-amber-400 text-slate-950 shadow-[0_0_12px_rgba(250,204,21,0.55)] scale-105'
                          : 'bg-white/10 text-white/30 border border-white/20'
                      }`}
                    >
                      {i < letterReveal ? letter : '?'}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="w-full bg-[#200f48]/90 border-2 border-amber-400/60 rounded-2xl px-4 py-2.5 text-center text-amber-300 font-display font-black text-xs sm:text-sm md:text-base flex items-center justify-center gap-2 shadow-xl shrink-0">
              <span>✨</span>
              <span className="leading-snug">{slide.highlight}</span>
              <span>✨</span>
            </div>
          </div>
        </div>

        {/* Bottom Navigation Buttons Row */}
        <div className="w-full flex items-center justify-between pt-2.5 border-t border-white/15 shrink-0">
          <button
            onClick={goPrev}
            disabled={slideIdx === 0}
            className="btn-secondary text-xs sm:text-sm font-extrabold px-5 py-2 rounded-full cursor-pointer transition disabled:opacity-30 disabled:cursor-not-allowed shadow-md"
          >
            ← Back
          </button>

          <span className="text-xs sm:text-sm font-extrabold text-slate-300 hidden sm:inline">
            Section {slide.section}: <strong className="text-white">{slide.title.replace(/^Section [A-C]:\s*/, '')}</strong>
          </span>

          <button
            onClick={goNext}
            className="btn-gold font-display font-black text-xs sm:text-sm px-6 py-2 rounded-full shadow-[0_0_20px_rgba(250,204,21,0.6)] hover:scale-105 transition cursor-pointer flex items-center gap-2"
          >
            <span>
              {slideIdx === STORY_PANELS.length - 1 ? 'Enter Simulation Lab 🧪' : `Next: Section ${STORY_PANELS[slideIdx + 1].section}`}
            </span>
            <span>→</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default StoryPhase;
