// src/components/phases/WonderPhase.jsx
import { useState, useEffect } from 'react';
import { FloatingSymbols } from '../shared/FloatingSymbols.jsx';
import CircleSVG from '../shared/CircleSVG.jsx';
import { narrate, stopNarration, playClickSound } from '../../utils/audio.js';
import { wonderNarration } from '../../utils/narration.js';

const WONDER_CLUES = [
  { id: 'coin', emoji: '🪙', label: 'Gold Coin', detail: 'Smooth round edge — 0 corners!' },
  { id: 'clock', emoji: '⏰', label: 'Wall Clock', detail: 'Hands spin in a perfect ring!' },
  { id: 'ball', emoji: '⚽', label: 'Soccer Ball', detail: 'Round shape from every angle!' },
  { id: 'sun', emoji: '☀️', label: 'Bright Sun', detail: 'One glowing curved outline!' },
];

export function WonderPhase({ muted = false, onNext }) {
  const [selectedClue, setSelectedClue] = useState(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!muted) {
      narrate(wonderNarration(), true);
    }
    return () => stopNarration();
  }, [muted]);

  const handleClueTap = (clue) => {
    playClickSound();
    setSelectedClue(clue);
    setRevealed(true);
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-2 sm:p-4 relative overflow-hidden select-none z-10">
      <FloatingSymbols />

      <div className="w-full max-w-3xl glass-card flex flex-col items-center text-center fade-in-up z-20 my-auto py-3 sm:py-5 px-4 sm:px-6 border-2 border-purple-400/40 rounded-3xl shadow-2xl bg-[#160b38]/95 max-h-[calc(100dvh-var(--header-h,56px)-14px)] overflow-y-auto overflow-x-hidden justify-between gap-2.5">
        {/* Glowing Phase Band */}
        <div className="phase-band phase-band--wonder shrink-0" />

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xl sm:text-2xl">🔍</span>
          <span className="text-purple-300 font-display font-extrabold text-xs sm:text-sm tracking-wider uppercase">
            Phase 1: Wonder &amp; Curiosity
          </span>
        </div>

        <h2 className="font-display font-black text-xl sm:text-2xl md:text-3xl text-purple-100 max-w-2xl shrink-0 leading-tight">
          What Secret Shape Do They All Share?
        </h2>

        {/* Interactive Feature Visual Box */}
        <div className="w-full bg-[#1e143c]/90 border border-purple-400/30 rounded-2xl p-3 sm:p-4 flex flex-col items-center shadow-xl shrink-0 gap-2.5">
          <p className="text-slate-200 text-xs sm:text-sm max-w-xl leading-relaxed font-semibold">
            Tap any everyday object below to inspect its outline! A coin, a clock, a ball, and the sun all share the same magic shape:
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 w-full">
            {WONDER_CLUES.map((item) => {
              const isSelected = selectedClue?.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleClueTap(item)}
                  className={`p-2.5 sm:p-3 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? 'bg-purple-900/70 border-amber-400 shadow-[0_0_16px_rgba(250,204,21,0.4)] scale-[1.03]'
                      : 'bg-[#14082c]/80 border-purple-400/25 hover:border-cyan-400/60 hover:bg-[#1e0f42]'
                  }`}
                >
                  <span className="text-3xl sm:text-4xl">{item.emoji}</span>
                  <span className="font-display font-black text-xs sm:text-sm text-white">{item.label}</span>
                  <span className="text-[10px] text-amber-300 font-bold leading-tight">
                    {isSelected ? item.detail : 'Tap to inspect'}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3 bg-[#13082b]/90 border border-cyan-400/35 rounded-2xl px-4 py-2 w-full max-w-md">
            <CircleSVG size={40} animated glow />
            <div className="text-left">
              <div className="text-amber-300 font-display font-black text-xs sm:text-sm">
                {revealed ? `Aha! ${selectedClue.label} is a CIRCLE!` : "They're all CIRCLES!"}
              </div>
              <div className="text-slate-300 text-[11px] font-bold">
                1 smooth curved line · 0 pointy corners!
              </div>
            </div>
          </div>
        </div>

        {/* Mascot Thinking Bubble */}
        <div className="flex items-center gap-2.5 bg-[#14082c]/90 border border-purple-500/40 rounded-2xl px-4 py-2 shrink-0 max-w-xl shadow-md">
          <div className="w-8 h-8 rounded-xl bg-purple-500/30 text-purple-200 flex items-center justify-center font-bold text-base shrink-0">
            🤖
          </div>
          <p className="text-slate-100 text-xs sm:text-sm font-bold text-left leading-snug">
            "No corners, no straight flat sides — just one smooth round curve! Let's hear John &amp; Sarah's story!"
          </p>
        </div>

        <button
          onClick={() => {
            playClickSound();
            onNext();
          }}
          className="btn-gold text-xs sm:text-sm md:text-base font-black px-8 py-2.5 rounded-full flex items-center gap-2 cursor-pointer shadow-lg hover:scale-105 transition shrink-0"
        >
          <span>Read the 3-Part Story</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}

export default WonderPhase;
