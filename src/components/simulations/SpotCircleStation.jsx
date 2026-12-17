// src/components/simulations/SpotCircleStation.jsx
import { useState } from 'react';
import { narrate, playClickSound, playCorrectChime, playWrongBuzz } from '../../utils/audio.js';
import { spotFoundNarration, spotWrongNarration, spotCompleteNarration } from '../../utils/narration.js';

// Exact 1344x756 pixel coordinates calibrated directly to /assets/images/spot_circle_scene.jpg
const SCENE_W = 1344;
const SCENE_H = 756;

const CIRCLE_TARGETS = [
  { id: 'clock', cx: 433, cy: 199, r: 53, label: 'Wall Clock', emoji: '⏰' },
  { id: 'drum', cx: 930, cy: 285, r: 62, label: 'Hanging Drum', emoji: '🥁' },
  { id: 'ball', cx: 260, cy: 595, r: 54, label: 'Soccer Ball', emoji: '⚽' },
  { id: 'coin', cx: 634, cy: 458, r: 41, label: 'Gold Star Coin', emoji: '🪙' },
  { id: 'yoyo', cx: 790, cy: 460, r: 40, label: 'Red Yo-Yo', emoji: '🪀' },
  { id: 'wheel', cx: 1140, cy: 560, r: 59, label: 'Steering Wheel', emoji: '🛞' },
];

// Specific real-world non-circular distractors for rich feedback
const DISTRACTORS = [
  {
    id: 'window',
    x1: 74, y1: 63, x2: 348, y2: 430,
    msg: 'The window is a RECTANGLE — look at its 4 straight sides and 4 corners!',
  },
  {
    id: 'chalkboard',
    x1: 521, y1: 129, x2: 823, y2: 357,
    msg: 'The chalkboard is a RECTANGLE with 4 pointy corners!',
  },
  {
    id: 'bookshelf',
    x1: 1034, y1: 112, x2: 1277, y2: 394,
    msg: 'The bookshelf, books, and boxes have straight sides and corners!',
  },
  {
    id: 'tri_table',
    x1: 665, y1: 445, x2: 744, y2: 506,
    msg: 'That wooden wedge is a TRIANGLE — count its 3 sharp corners!',
  },
  {
    id: 'tri_floor_left',
    x1: 245, y1: 665, x2: 335, y2: 735,
    msg: 'That wooden block is a TRIANGLE with 3 pointy corners!',
  },
  {
    id: 'tri_floor_right',
    x1: 730, y1: 670, x2: 825, y2: 735,
    msg: 'That wooden block is a TRIANGLE — not a round circle!',
  },
  {
    id: 'cubes_table',
    x1: 520, y1: 442, x2: 598, y2: 506,
    msg: 'Those colorful cubes have SQUARE faces with 4 corners!',
  },
  {
    id: 'cubes_floor',
    x1: 320, y1: 625, x2: 605, y2: 735,
    msg: 'Those colorful building blocks have flat square sides and corners!',
  },
];

const SpotCircleStation = ({ onComplete, onGoNextStation, audioEnabled = true }) => {
  const [foundIds, setFoundIds] = useState([]);
  const [tapFeedback, setTapFeedback] = useState(null); // { ok, msg, x, y }
  const [hintTargetId, setHintTargetId] = useState(null);
  const [complete, setComplete] = useState(false);

  const handleSceneClick = (e) => {
    if (complete) return;

    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * SCENE_W;
    const y = ((e.clientY - rect.top) / rect.height) * SCENE_H;

    // Check unfound circles first
    const hit = CIRCLE_TARGETS.find((obj) => {
      const dist = Math.hypot(x - obj.cx, y - obj.cy);
      return dist <= obj.r * 1.15 && !foundIds.includes(obj.id);
    });

    if (hit) {
      playCorrectChime();
      const nextFound = [...foundIds, hit.id];
      setFoundIds(nextFound);
      setHintTargetId(null);
      setTapFeedback({
        ok: true,
        msg: `Great spotting! You found the ${hit.label} (${nextFound.length}/6)!`,
        x: hit.cx,
        y: hit.cy,
      });

      if (nextFound.length === CIRCLE_TARGETS.length) {
        setComplete(true);
        if (audioEnabled) narrate(spotCompleteNarration(), true);
        onComplete?.();
      } else if (audioEnabled) {
        narrate(spotFoundNarration(), true);
      }
      return;
    }

    // Check if user tapped an already-found circle
    const already = CIRCLE_TARGETS.find(
      (obj) => Math.hypot(x - obj.cx, y - obj.cy) <= obj.r * 1.15 && foundIds.includes(obj.id)
    );
    if (already) {
      playClickSound();
      setTapFeedback({
        ok: true,
        msg: `You already found the ${already.label}! Look for the remaining circles.`,
        x: already.cx,
        y: already.cy,
      });
      return;
    }

    // Check specific distractor for tailored educational clue
    playWrongBuzz();
    const distractor = DISTRACTORS.find(
      (d) => x >= d.x1 && x <= d.x2 && y >= d.y1 && y <= d.y2
    );
    setTapFeedback({
      ok: false,
      msg: distractor
        ? distractor.msg
        : 'Look closely — that spot has flat edges or empty wall! Tap a perfectly round object.',
      x,
      y,
    });
    if (audioEnabled) narrate(spotWrongNarration(), true);
  };

  const handleClue = () => {
    playClickSound();
    const remaining = CIRCLE_TARGETS.filter((c) => !foundIds.includes(c.id));
    if (remaining.length > 0) {
      setHintTargetId(remaining[0].id);
      setTapFeedback({
        ok: true,
        msg: `Clue: Look for the glowing ring near the ${remaining[0].label}!`,
        x: remaining[0].cx,
        y: remaining[0].cy,
      });
    }
  };

  const handleReplay = () => {
    playClickSound();
    setFoundIds([]);
    setTapFeedback(null);
    setHintTargetId(null);
    setComplete(false);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white overflow-hidden">
      {/* Top Checklist Strip */}
      <div className="flex items-center justify-between gap-2 bg-[#1b0e3d]/90 border border-purple-400/30 rounded-xl px-2.5 py-1.5 shrink-0 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          {CIRCLE_TARGETS.map((obj) => {
            const found = foundIds.includes(obj.id);
            return (
              <span
                key={obj.id}
                className={`px-2 py-0.5 rounded-full text-[11px] font-black border flex items-center gap-1 transition ${
                  found
                    ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                    : 'bg-white/5 border-white/15 text-slate-300'
                }`}
              >
                <span>{obj.emoji}</span>
                <span className="hidden sm:inline">{obj.label}</span>
                {found && <span>✓</span>}
              </span>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-black text-amber-300">
            {foundIds.length} / {CIRCLE_TARGETS.length}
          </span>
          {!complete && (
            <button
              onClick={handleClue}
              className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-200 text-[11px] font-black hover:bg-amber-400/30 cursor-pointer"
            >
              💡 Clue
            </button>
          )}
        </div>
      </div>

      {/* High-Quality Illustrated Scene + Exact SVG Hitbox Overlay */}
      <div
        className="flex-1 min-h-0 w-full relative overflow-hidden flex items-center justify-center"
        style={{ containerType: 'size' }}
      >
        <div
          className="relative rounded-2xl overflow-hidden border-2 border-cyan-400/40 shadow-2xl bg-[#0c0424]"
          style={{
            width: 'min(100cqw, calc(100cqh * 16 / 9))',
            aspectRatio: '16 / 9',
          }}
        >
          <img
            src="/assets/images/spot_circle_scene.jpg"
            alt="Playroom scene with 6 hidden circular objects and rectangular or triangular distractors"
            className="w-full h-full object-fill select-none pointer-events-none block"
          />

          <svg
            viewBox={`0 0 ${SCENE_W} ${SCENE_H}`}
            className="absolute inset-0 w-full h-full cursor-pointer"
            onClick={handleSceneClick}
          >
            {CIRCLE_TARGETS.map((obj) => {
              const isFound = foundIds.includes(obj.id);
              const isHinted = hintTargetId === obj.id;
              return (
                <g key={obj.id}>
                  {/* Subtle hover zone */}
                  <circle
                    cx={obj.cx}
                    cy={obj.cy}
                    r={obj.r + 6}
                    fill="transparent"
                    stroke={isFound ? '#4ade80' : isHinted ? '#facc15' : 'transparent'}
                    strokeWidth={isFound ? 8 : isHinted ? 8 : 0}
                    strokeDasharray={isHinted && !isFound ? '14 8' : 'none'}
                  />
                  {isFound && (
                    <>
                      <circle
                        cx={obj.cx}
                        cy={obj.cy}
                        r={obj.r + 6}
                        fill="rgba(74, 222, 128, 0.22)"
                        stroke="#4ade80"
                        strokeWidth="6"
                      />
                      <circle
                        cx={obj.cx + obj.r * 0.68}
                        cy={obj.cy - obj.r * 0.68}
                        r="20"
                        fill="#16a34a"
                        stroke="#ffffff"
                        strokeWidth="3"
                      />
                      <text
                        x={obj.cx + obj.r * 0.68}
                        y={obj.cy - obj.r * 0.68 + 7}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="22"
                        fontWeight="bold"
                      >
                        ✓
                      </text>
                    </>
                  )}
                </g>
              );
            })}

            {/* Tap ripple feedback on wrong click */}
            {tapFeedback && !tapFeedback.ok && (
              <circle
                cx={tapFeedback.x}
                cy={tapFeedback.y}
                r="28"
                fill="rgba(244, 63, 94, 0.28)"
                stroke="#fb7185"
                strokeWidth="5"
              />
            )}
          </svg>
        </div>
      </div>

      {/* Bottom Feedback / Completion Bar */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div
          className={`flex-1 rounded-xl border px-3 py-1.5 text-xs sm:text-sm font-bold truncate ${
            complete
              ? 'bg-emerald-950/85 border-emerald-400 text-emerald-200'
              : tapFeedback?.ok === true
              ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
              : tapFeedback?.ok === false
              ? 'bg-rose-950/80 border-rose-400/60 text-rose-200'
              : 'bg-[#1b0e3d]/80 border-white/10 text-slate-200'
          }`}
        >
          {complete
            ? '🎉 Amazing! You spotted all 6 real-world circles in the playroom!'
            : tapFeedback
            ? tapFeedback.msg
            : 'Tap all 6 perfectly round circles hiding in the playroom picture!'}
        </div>

        {complete && (
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={handleReplay} className="btn-secondary text-xs font-bold px-3.5 py-1.5 rounded-full">
              Replay 🔄
            </button>
            {onGoNextStation && (
              <button onClick={onGoNextStation} className="btn-gold text-xs font-black px-4 py-1.5 rounded-full">
                Play Worlds 🎮 →
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default SpotCircleStation;
