// src/components/simulations/ShapeSorterStation.jsx
import { useState } from 'react';
import { narrate, playClickSound, playCorrectChime, playWrongBuzz } from '../../utils/audio.js';
import {
  sorterCorrectNarration,
  sorterWrongNarration,
  ovalNotCircleNarration,
} from '../../utils/narration.js';

function RealItemArt({ id, showClue }) {
  switch (id) {
    case 'pizza':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg">
          <circle cx="60" cy="60" r="52" fill="#e69d45" stroke="#b4691e" strokeWidth="4" />
          <circle cx="60" cy="60" r="43" fill="#ffd15c" />
          <circle cx="44" cy="45" r="7" fill="#d93829" />
          <circle cx="76" cy="48" r="7" fill="#d93829" />
          <circle cx="60" cy="74" r="7" fill="#d93829" />
          <circle cx="42" cy="70" r="5" fill="#4caf50" />
          <circle cx="78" cy="70" r="5" fill="#4caf50" />
          {showClue && (
            <circle cx="60" cy="60" r="55" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 4" />
          )}
        </svg>
      );
    case 'egg':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg">
          <ellipse cx="60" cy="60" rx="34" ry="48" fill="#fef3c7" stroke="#f59e0b" strokeWidth="4" />
          <circle cx="50" cy="45" r="6" fill="#fb7185" opacity="0.7" />
          <circle cx="70" cy="68" r="7" fill="#38bdf8" opacity="0.7" />
          <path d="M 32 60 Q 60 52 88 60" fill="none" stroke="#a78bfa" strokeWidth="4" />
          {showClue && (
            <>
              <circle cx="60" cy="60" r="34" fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="60" y1="12" x2="60" y2="108" stroke="#f43f5e" strokeWidth="2" strokeDasharray="3 3" />
            </>
          )}
        </svg>
      );
    case 'clock':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg">
          <circle cx="60" cy="60" r="50" fill="#ffffff" stroke="#3b82f6" strokeWidth="6" />
          <circle cx="60" cy="18" r="2.5" fill="#1e293b" />
          <circle cx="102" cy="60" r="2.5" fill="#1e293b" />
          <circle cx="60" cy="102" r="2.5" fill="#1e293b" />
          <circle cx="18" cy="60" r="2.5" fill="#1e293b" />
          <line x1="60" y1="60" x2="60" y2="30" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
          <line x1="60" y1="60" x2="82" y2="60" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="60" r="4" fill="#1e293b" />
          {showClue && (
            <circle cx="60" cy="60" r="54" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 4" />
          )}
        </svg>
      );
    case 'cheese':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg">
          <polygon points="60,16 14,98 106,98" fill="#fbbf24" stroke="#d97706" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="56" cy="62" r="6" fill="#d97706" opacity="0.45" />
          <circle cx="72" cy="82" r="5" fill="#d97706" opacity="0.45" />
          <circle cx="42" cy="84" r="4" fill="#d97706" opacity="0.45" />
          {showClue && (
            <>
              <circle cx="60" cy="16" r="6" fill="#f43f5e" />
              <circle cx="14" cy="98" r="6" fill="#f43f5e" />
              <circle cx="106" cy="98" r="6" fill="#f43f5e" />
            </>
          )}
        </svg>
      );
    case 'watermelon':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg">
          <path d="M 12 78 A 48 48 0 0 1 108 78 Z" fill="#22c55e" stroke="#15803d" strokeWidth="4" />
          <path d="M 20 78 A 40 40 0 0 1 100 78 Z" fill="#f43f5e" />
          <circle cx="45" cy="65" r="2.5" fill="#1e293b" />
          <circle cx="60" cy="56" r="2.5" fill="#1e293b" />
          <circle cx="75" cy="65" r="2.5" fill="#1e293b" />
          {showClue && (
            <>
              <circle cx="12" cy="78" r="6" fill="#f43f5e" stroke="#fff" strokeWidth="2" />
              <circle cx="108" cy="78" r="6" fill="#f43f5e" stroke="#fff" strokeWidth="2" />
              <line x1="12" y1="78" x2="108" y2="78" stroke="#facc15" strokeWidth="3" />
            </>
          )}
        </svg>
      );
    case 'wheel':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg">
          <circle cx="60" cy="60" r="48" fill="none" stroke="#334155" strokeWidth="12" />
          <circle cx="60" cy="60" r="42" fill="none" stroke="#94a3b8" strokeWidth="3" />
          <line x1="60" y1="18" x2="60" y2="102" stroke="#cbd5e1" strokeWidth="2.5" />
          <line x1="18" y1="60" x2="102" y2="60" stroke="#cbd5e1" strokeWidth="2.5" />
          <line x1="30" y1="30" x2="90" y2="90" stroke="#cbd5e1" strokeWidth="2.5" />
          <line x1="90" y1="30" x2="30" y2="90" stroke="#cbd5e1" strokeWidth="2.5" />
          <circle cx="60" cy="60" r="8" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
          {showClue && (
            <circle cx="60" cy="60" r="56" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 4" />
          )}
        </svg>
      );
    case 'waffle':
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg">
          <rect x="18" y="18" width="84" height="84" rx="4" fill="#f59e0b" stroke="#b45309" strokeWidth="4" />
          <rect x="28" y="28" width="18" height="18" rx="2" fill="#d97706" />
          <rect x="51" y="28" width="18" height="18" rx="2" fill="#d97706" />
          <rect x="74" y="28" width="18" height="18" rx="2" fill="#d97706" />
          <rect x="28" y="51" width="18" height="18" rx="2" fill="#d97706" />
          <rect x="51" y="51" width="18" height="18" rx="2" fill="#d97706" />
          <rect x="74" y="51" width="18" height="18" rx="2" fill="#d97706" />
          <rect x="28" y="74" width="18" height="18" rx="2" fill="#d97706" />
          <rect x="51" y="74" width="18" height="18" rx="2" fill="#d97706" />
          <rect x="74" y="74" width="18" height="18" rx="2" fill="#d97706" />
          {showClue && (
            <>
              <circle cx="18" cy="18" r="6" fill="#f43f5e" />
              <circle cx="102" cy="18" r="6" fill="#f43f5e" />
              <circle cx="18" cy="102" r="6" fill="#f43f5e" />
              <circle cx="102" cy="102" r="6" fill="#f43f5e" />
            </>
          )}
        </svg>
      );
    case 'coin':
    default:
      return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-lg">
          <circle cx="60" cy="60" r="46" fill="#facc15" stroke="#ca8a04" strokeWidth="5" />
          <circle cx="60" cy="60" r="36" fill="none" stroke="#fef08a" strokeWidth="2.5" strokeDasharray="5 3" />
          <text x="60" y="72" textAnchor="middle" fontSize="34" fontWeight="900" fill="#854d0e">
            ★
          </text>
          {showClue && (
            <circle cx="60" cy="60" r="53" fill="none" stroke="#38bdf8" strokeWidth="3" strokeDasharray="6 4" />
          )}
        </svg>
      );
  }
}

const ITEMS = [
  {
    id: 'pizza',
    title: 'Whole Pepperoni Pizza',
    emoji: '🍕',
    shape: 'circle',
    isCircle: true,
    correctReason: 'Yes! A whole pizza pie is a true circle — smooth and round with 0 corners!',
    wrongReason: 'Look closely at the crust! Does a whole pizza have any pointy corners?',
  },
  {
    id: 'egg',
    title: 'Painted Easter Egg',
    emoji: '🥚',
    shape: 'oval',
    isCircle: false,
    correctReason: 'Spot on! An egg is stretched taller — it is an OVAL, not a true circle!',
    wrongReason: 'Careful! An egg is stretched out like an oval, not perfectly round all the way!',
  },
  {
    id: 'clock',
    title: 'Classroom Wall Clock',
    emoji: '⏰',
    shape: 'circle',
    isCircle: true,
    correctReason: 'Right! The clock face is a perfect circle with 0 corners!',
    wrongReason: 'Trace the blue rim of the clock — it is one smooth curved ring!',
  },
  {
    id: 'cheese',
    title: 'Cheese Wedge',
    emoji: '🧀',
    shape: 'triangle',
    isCircle: false,
    correctReason: 'Great eye! That cheese wedge has 3 sharp corners — it is a triangle!',
    wrongReason: 'Ouch! Look at the 3 pointy corners on this cheese wedge!',
  },
  {
    id: 'watermelon',
    title: 'Half Watermelon Slice',
    emoji: '🍉',
    shape: 'semicircle',
    isCircle: false,
    correctReason: 'Correct! Half a watermelon has 1 flat straight cut and 2 corners (semi-circle)!',
    wrongReason: 'Check the bottom! It has a straight flat edge and 2 corners — only half a circle!',
  },
  {
    id: 'wheel',
    title: 'Bicycle Wheel',
    emoji: '🚲',
    shape: 'circle',
    isCircle: true,
    correctReason: 'Awesome! Bicycle wheels are true circles so they roll smoothly!',
    wrongReason: 'Wheels have 0 corners and roll smoothly — that makes it a true circle!',
  },
  {
    id: 'waffle',
    title: 'Breakfast Waffle',
    emoji: '🧇',
    shape: 'square',
    isCircle: false,
    correctReason: 'Smart! A square waffle has 4 straight sides and 4 corners!',
    wrongReason: 'Count the edges! That waffle has 4 flat sides and 4 corners.',
  },
  {
    id: 'coin',
    title: "Sarah's Gold Coin",
    emoji: '🪙',
    shape: 'circle',
    isCircle: true,
    correctReason: "Just like in Section B of the story — Sarah's lucky gold coin is a true circle!",
    wrongReason: "Remember Sarah's lucky coin? It's perfectly round with zero corners!",
  },
];

const ShapeSorterStation = ({ onComplete, onGoNextStation, audioEnabled = true }) => {
  const [idx, setIdx] = useState(0);
  const [circleBin, setCircleBin] = useState([]);
  const [notCircleBin, setNotCircleBin] = useState([]);
  const [showClue, setShowClue] = useState(false);
  const [feedback, setFeedback] = useState(null); // { ok: boolean, msg: string }
  const [score, setScore] = useState(0);
  const [triedWrong, setTriedWrong] = useState(false);
  const [done, setDone] = useState(false);

  const item = ITEMS[idx];

  const handleSort = (bin) => {
    if (done || feedback?.ok) return;
    playClickSound();

    const isCorrect =
      (bin === 'circle' && item.isCircle) ||
      (bin === 'not-circle' && !item.isCircle);

    if (isCorrect) {
      playCorrectChime();
      if (!triedWrong) setScore((s) => s + 1);
      if (item.isCircle) {
        setCircleBin((prev) => [...prev, item]);
      } else {
        setNotCircleBin((prev) => [...prev, item]);
      }
      setFeedback({ ok: true, msg: item.correctReason });
      if (audioEnabled) narrate(sorterCorrectNarration(), true);

      setTimeout(() => {
        setFeedback(null);
        setTriedWrong(false);
        setShowClue(false);
        if (idx >= ITEMS.length - 1) {
          setDone(true);
          onComplete?.();
        } else {
          setIdx((i) => i + 1);
        }
      }, 1150);
    } else {
      playWrongBuzz();
      setTriedWrong(true);
      setShowClue(true);
      setFeedback({ ok: false, msg: item.wrongReason });
      if (audioEnabled) {
        narrate(item.shape === 'oval' ? ovalNotCircleNarration() : sorterWrongNarration(), true);
      }
    }
  };

  const handleReset = () => {
    playClickSound();
    setIdx(0);
    setCircleBin([]);
    setNotCircleBin([]);
    setShowClue(false);
    setFeedback(null);
    setScore(0);
    setTriedWrong(false);
    setDone(false);
  };

  if (done) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-center fade-in-up">
        <div className="text-5xl animate-bounce">🏅</div>
        <h3 className="font-display font-black text-xl sm:text-2xl text-emerald-300">
          All 8 Real-World Items Sorted!
        </h3>
        <p className="text-sm font-bold text-slate-200 max-w-md">
          First-try accuracy: <span className="text-amber-300 font-black">{score} / {ITEMS.length}</span>! You spotted true circles and caught stretched ovals &amp; cornered shapes!
        </p>

        <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
          <div className="bg-cyan-950/50 border border-cyan-400/40 rounded-2xl p-2.5">
            <div className="text-xs font-black text-cyan-300 mb-1">⭕ True Circles ({circleBin.length})</div>
            <div className="text-xl flex justify-center gap-1.5 flex-wrap">
              {circleBin.map((c) => <span key={c.id} title={c.title}>{c.emoji}</span>)}
            </div>
          </div>
          <div className="bg-rose-950/50 border border-rose-400/40 rounded-2xl p-2.5">
            <div className="text-xs font-black text-rose-300 mb-1">📐 Not Circles ({notCircleBin.length})</div>
            <div className="text-xl flex justify-center gap-1.5 flex-wrap">
              {notCircleBin.map((c) => <span key={c.id} title={c.title}>{c.emoji}</span>)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button onClick={handleReset} className="btn-secondary text-xs font-extrabold px-5 py-2 rounded-full">
            Sort Again 🔄
          </button>
          {onGoNextStation && (
            <button onClick={onGoNextStation} className="btn-gold text-xs font-black px-6 py-2 rounded-full">
              Next: Station C →
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white overflow-hidden">
      {/* Top Status Bar */}
      <div className="flex items-center justify-between bg-[#1b0e3d]/85 border border-purple-400/30 rounded-xl px-3 py-1.5 shrink-0">
        <span className="text-xs font-black text-amber-300">
          Item {idx + 1} of {ITEMS.length}
        </span>
        <button
          onClick={() => {
            playClickSound();
            setShowClue((s) => !s);
          }}
          className={`px-3 py-0.5 rounded-full text-[11px] font-black border transition cursor-pointer ${
            showClue
              ? 'bg-amber-400 text-slate-950 border-amber-300'
              : 'bg-white/10 text-amber-200 border-amber-400/40 hover:bg-white/20'
          }`}
        >
          {showClue ? '🔍 Clues ON' : '💡 Show Shape Clues'}
        </button>
        <span className="text-xs font-black text-emerald-300">Score: {score}</span>
      </div>

      {/* Center Stage: Real-World Object Card + 2 Sorting Bins */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1 min-h-0 items-center">
        {/* Item Card */}
        <div className="sm:col-span-5 flex flex-col items-center justify-center h-full">
          <div
            draggable
            onDragStart={(e) => e.dataTransfer.setData('text/plain', item.id)}
            className={`w-full max-w-[230px] bg-[#1d1042] border-2 rounded-2xl p-3 flex flex-col items-center justify-center text-center shadow-xl cursor-grab transition ${
              feedback?.ok === true
                ? 'border-emerald-400 animate-bounce-in'
                : feedback?.ok === false
                ? 'border-rose-400 animate-shake'
                : 'border-purple-400/40'
            }`}
          >
            <RealItemArt id={item.id} showClue={showClue} />
            <span className="font-display font-black text-sm sm:text-base text-white mt-1.5">
              {item.title}
            </span>
            <span className="text-[11px] text-slate-300 font-bold mt-0.5">
              Drag or tap a bin!
            </span>
          </div>
        </div>

        {/* Bins Column */}
        <div className="sm:col-span-7 flex flex-col gap-2.5 justify-center h-full">
          <button
            onClick={() => handleSort('circle')}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleSort('circle');
            }}
            className="w-full p-3 rounded-2xl border-2 border-dashed border-cyan-400 bg-cyan-950/40 hover:bg-cyan-900/50 transition flex items-center justify-between cursor-pointer text-left"
          >
            <div>
              <div className="font-display font-black text-sm sm:text-base text-cyan-200 flex items-center gap-2">
                <span>⭕</span>
                <span>TRUE CIRCLE</span>
              </div>
              <div className="text-[11px] text-cyan-100/80 font-bold">
                Perfectly round · 0 corners · 1 smooth curve
              </div>
            </div>
            <div className="flex gap-1 text-lg">
              {circleBin.map((c) => <span key={c.id}>{c.emoji}</span>)}
            </div>
          </button>

          <button
            onClick={() => handleSort('not-circle')}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleSort('not-circle');
            }}
            className="w-full p-3 rounded-2xl border-2 border-dashed border-rose-400 bg-rose-950/40 hover:bg-rose-900/50 transition flex items-center justify-between cursor-pointer text-left"
          >
            <div>
              <div className="font-display font-black text-sm sm:text-base text-rose-200 flex items-center gap-2">
                <span>📐</span>
                <span>NOT A CIRCLE</span>
              </div>
              <div className="text-[11px] text-rose-100/80 font-bold">
                Has corners, flat sides, or stretched oval curve
              </div>
            </div>
            <div className="flex gap-1 text-lg">
              {notCircleBin.map((c) => <span key={c.id}>{c.emoji}</span>)}
            </div>
          </button>
        </div>
      </div>

      {/* Live Educational Feedback Strip */}
      <div
        className={`rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold text-center shrink-0 ${
          feedback?.ok === true
            ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
            : feedback?.ok === false
            ? 'bg-rose-950/80 border-rose-400/60 text-rose-200'
            : 'bg-[#1b0e3d]/80 border-white/10 text-slate-300'
        }`}
      >
        {feedback ? feedback.msg : 'Tip: Check if it has pointy corners, straight sides, or looks squished!'}
      </div>
    </div>
  );
};

export default ShapeSorterStation;
