// src/components/simulations/DrawCircleStation.jsx
import { useRef, useState, useEffect, useCallback } from 'react';
import { narrate, playClickSound, playCorrectChime, playWrongBuzz } from '../../utils/audio.js';
import { drawSuccessNarration, drawRetryNarration } from '../../utils/narration.js';

const CANVAS_SIZE = 280;
const CX = 140;
const CY = 140;
const TARGET_R = 92;
const SECTORS = 8;

const REAL_OBJECTS = [
  {
    id: 'plate',
    label: 'Noodle Plate',
    emoji: '🍽️',
    ringColor: '#38bdf8',
    hint: "Trace John's smooth noodle plate! Start at ★ and go all the way around.",
    doneText: "Gleaming Round Plate crafted! Notice every edge is the same distance from the center!",
  },
  {
    id: 'coin',
    label: 'Lucky Coin',
    emoji: '🪙',
    ringColor: '#facc15',
    hint: "Trace Sarah's lucky gold coin! Keep your curve smooth with 0 corners.",
    doneText: "Shiny Gold Coin crafted! Smooth all around with zero pointy corners!",
  },
  {
    id: 'wheel',
    label: 'Bicycle Wheel',
    emoji: '🚲',
    ringColor: '#4ade80',
    hint: "Trace a round bicycle wheel! A wheel rolls smoothly because it's a circle.",
    doneText: "Round Bicycle Wheel crafted! Every spoke is the exact same length from the center!",
  },
];

const DrawCircleStation = ({ onComplete, onGoNextStation, audioEnabled = true }) => {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const pointsRef = useRef([]);

  const [selectedObjIdx, setSelectedObjIdx] = useState(0);
  const [sectorsHit, setSectorsHit] = useState(new Set());
  const [accuracy, setAccuracy] = useState(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'drawing' | 'retry' | 'success'
  const [feedbackMsg, setFeedbackMsg] = useState(REAL_OBJECTS[0].hint);
  const [craftedIds, setCraftedIds] = useState([]);

  const currentObj = REAL_OBJECTS[selectedObjIdx];

  const drawBaseGuide = useCallback(
    (activePts = [], hitSectors = new Set(), isSuccess = false) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

      // Soft blueprint backdrop circle
      ctx.beginPath();
      ctx.arc(CX, CY, TARGET_R, 0, Math.PI * 2);
      ctx.fillStyle = isSuccess ? 'rgba(74, 222, 128, 0.12)' : 'rgba(56, 189, 248, 0.06)';
      ctx.fill();

      // Subtle equal-distance spoke guidelines (every 45 deg)
      for (let i = 0; i < SECTORS; i++) {
        const ang = (i * Math.PI * 2) / SECTORS - Math.PI / 2;
        const px = CX + Math.cos(ang) * TARGET_R;
        const py = CY + Math.sin(ang) * TARGET_R;
        const hit = hitSectors.has(i) || isSuccess;

        ctx.beginPath();
        ctx.moveTo(CX, CY);
        ctx.lineTo(px, py);
        ctx.strokeStyle = hit ? 'rgba(74, 222, 128, 0.35)' : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Sector checkpoint dots around the ring
        ctx.beginPath();
        ctx.arc(px, py, hit ? 6 : 4, 0, Math.PI * 2);
        ctx.fillStyle = hit ? '#4ade80' : 'rgba(255, 255, 255, 0.28)';
        ctx.fill();
      }

      // Dashed target circle
      ctx.beginPath();
      ctx.arc(CX, CY, TARGET_R, 0, Math.PI * 2);
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = isSuccess ? '#4ade80' : currentObj.ringColor;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.setLineDash([]);

      // Center pin dot
      ctx.beginPath();
      ctx.arc(CX, CY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.strokeStyle = '#13092e';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Start Star at top (12 o'clock)
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#facc15';
      ctx.fillText('★', CX, CY - TARGET_R - 16);

      // Center icon when idle or completed
      ctx.font = isSuccess ? '46px sans-serif' : '28px sans-serif';
      ctx.globalAlpha = isSuccess ? 1 : 0.35;
      ctx.fillText(currentObj.emoji, CX, CY);
      ctx.globalAlpha = 1;

      // User's traced stroke
      if (activePts.length > 1) {
        ctx.beginPath();
        ctx.moveTo(activePts[0].x, activePts[0].y);
        for (let i = 1; i < activePts.length; i++) {
          ctx.lineTo(activePts[i].x, activePts[i].y);
        }
        ctx.strokeStyle = isSuccess ? '#4ade80' : '#38bdf8';
        ctx.lineWidth = 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        // Live radius spoke to current finger tip while drawing
        if (!isSuccess) {
          const last = activePts[activePts.length - 1];
          ctx.beginPath();
          ctx.moveTo(CX, CY);
          ctx.lineTo(last.x, last.y);
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(last.x, last.y, 7, 0, Math.PI * 2);
          ctx.fillStyle = '#facc15';
          ctx.fill();
        }
      }
    },
    [currentObj.emoji, currentObj.ringColor]
  );

  useEffect(() => {
    drawBaseGuide([], new Set(), status === 'success');
  }, [selectedObjIdx, drawBaseGuide, status]);

  const getPointerPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const getSectorIndex = (p) => {
    let angle = Math.atan2(p.y - CY, p.x - CX) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    return Math.floor((angle / (Math.PI * 2)) * SECTORS) % SECTORS;
  };

  const handlePointerDown = (e) => {
    if (status === 'success') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pos = getPointerPos(e);
    isDrawingRef.current = true;
    pointsRef.current = [pos];
    const initialSectors = new Set([getSectorIndex(pos)]);
    setSectorsHit(initialSectors);
    setStatus('drawing');
    setAccuracy(null);
    setFeedbackMsg('Keep going smoothly all the way around!');
    drawBaseGuide([pos], initialSectors, false);
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || status === 'success') return;
    e.preventDefault();
    const pos = getPointerPos(e);
    const pts = pointsRef.current;
    const prev = pts[pts.length - 1];
    if (prev && Math.hypot(pos.x - prev.x, pos.y - prev.y) < 3) return;

    pts.push(pos);
    const nextSectors = new Set(sectorsHit);
    nextSectors.add(getSectorIndex(pos));
    if (nextSectors.size !== sectorsHit.size) {
      setSectorsHit(nextSectors);
    }
    drawBaseGuide(pts, nextSectors, false);
  };

  const evaluateStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const pts = pointsRef.current;

    if (pts.length < 16) {
      setStatus('retry');
      setFeedbackMsg('Draw all the way around the dotted ring!');
      playWrongBuzz();
      return;
    }

    // Coverage across all 8 sectors
    const covered = new Set(pts.map(getSectorIndex));
    setSectorsHit(covered);

    // Roundness accuracy (mean radial deviation from TARGET_R)
    const devs = pts.map((p) => Math.abs(Math.hypot(p.x - CX, p.y - CY) - TARGET_R));
    const avgDev = devs.reduce((a, b) => a + b, 0) / devs.length;
    const roundAcc = Math.max(0, Math.min(100, Math.round(100 - (avgDev / TARGET_R) * 100)));
    setAccuracy(roundAcc);

    // Closure check (start to end gap)
    const gap = Math.hypot(pts[0].x - pts[pts.length - 1].x, pts[0].y - pts[pts.length - 1].y);

    if (covered.size < 7) {
      setStatus('retry');
      setFeedbackMsg(`You covered ${covered.size}/8 checkpoints! Keep going all the way around to close the loop!`);
      playWrongBuzz();
      if (audioEnabled) narrate(drawRetryNarration(), true);
      return;
    }

    if (gap > 68) {
      setStatus('retry');
      setFeedbackMsg('Almost! Connect your ending line back to where you started! 🔄');
      playWrongBuzz();
      if (audioEnabled) narrate(drawRetryNarration(), true);
      return;
    }

    if (roundAcc < 62) {
      setStatus('retry');
      setFeedbackMsg(`Accuracy ${roundAcc}% — try staying closer to the smooth dotted ring!`);
      playWrongBuzz();
      if (audioEnabled) narrate(drawRetryNarration(), true);
      return;
    }

    // Success!
    setStatus('success');
    setFeedbackMsg(currentObj.doneText);
    drawBaseGuide(pts, covered, true);
    playCorrectChime();
    if (audioEnabled) narrate(drawSuccessNarration(), true);
    if (!craftedIds.includes(currentObj.id)) {
      setCraftedIds((prev) => [...prev, currentObj.id]);
    }
    onComplete?.();
  };

  const handleReset = () => {
    playClickSound();
    isDrawingRef.current = false;
    pointsRef.current = [];
    setSectorsHit(new Set());
    setAccuracy(null);
    setStatus('idle');
    setFeedbackMsg(currentObj.hint);
    drawBaseGuide([], new Set(), false);
  };

  const handleSelectObject = (idx) => {
    playClickSound();
    isDrawingRef.current = false;
    pointsRef.current = [];
    setSelectedObjIdx(idx);
    setSectorsHit(new Set());
    setAccuracy(null);
    setStatus('idle');
    setFeedbackMsg(REAL_OBJECTS[idx].hint);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-2 text-white overflow-hidden">
      {/* Top Row: Choose Real-World Object */}
      <div className="grid grid-cols-3 gap-2 shrink-0">
        {REAL_OBJECTS.map((obj, idx) => {
          const active = idx === selectedObjIdx;
          const crafted = craftedIds.includes(obj.id);
          return (
            <button
              key={obj.id}
              onClick={() => handleSelectObject(idx)}
              className={`px-2.5 py-1.5 rounded-xl border-2 flex items-center justify-center gap-1.5 text-xs font-display font-black transition cursor-pointer ${
                active
                  ? 'border-amber-400 bg-amber-400/20 text-amber-200 shadow-md'
                  : crafted
                  ? 'border-emerald-400/40 bg-emerald-950/30 text-emerald-200'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:border-cyan-400/50'
              }`}
            >
              <span>{obj.emoji}</span>
              <span className="truncate">{obj.label}</span>
              {crafted && <span className="text-emerald-300">✓</span>}
            </button>
          );
        })}
      </div>

      {/* Main Workbench: Canvas Left + Live Meter/Clues Right */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1 min-h-0 items-center overflow-hidden">
        {/* Interactive Canvas */}
        <div className="sm:col-span-6 flex items-center justify-center h-full min-h-0">
          <div
            className={`relative rounded-2xl border-2 bg-[#0c0424] shadow-xl p-1.5 transition ${
              status === 'success'
                ? 'border-emerald-400 shadow-[0_0_24px_rgba(74,222,128,0.45)]'
                : status === 'retry'
                ? 'border-rose-400'
                : 'border-cyan-400/40'
            }`}
            style={{ touchAction: 'none' }}
          >
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={evaluateStroke}
              onPointerCancel={evaluateStroke}
              className="w-[210px] h-[210px] sm:w-[240px] sm:h-[240px] md:w-[250px] md:h-[250px] cursor-crosshair block rounded-xl"
            />
          </div>
        </div>

        {/* Live Telemetry & Controls */}
        <div className="sm:col-span-6 flex flex-col justify-between gap-2 h-full min-h-0 py-1">
          <div className="bg-[#1b0e3d]/90 border border-purple-400/30 rounded-2xl p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-black">
              <span className="text-cyan-300 uppercase">Circle Checkpoints</span>
              <span className="text-amber-300 font-mono">{sectorsHit.size} / {SECTORS}</span>
            </div>
            <div className="w-full h-2.5 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-150"
                style={{ width: `${(sectorsHit.size / SECTORS) * 100}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-black/30 border border-white/10 rounded-xl p-2 text-center">
                <span className="text-[10px] text-slate-400 font-bold block">CORNERS</span>
                <span className="font-display font-black text-base text-emerald-300">0 Corners</span>
              </div>
              <div className="bg-black/30 border border-white/10 rounded-xl p-2 text-center">
                <span className="text-[10px] text-slate-400 font-bold block">ROUNDNESS</span>
                <span className="font-display font-black text-base text-amber-300">
                  {accuracy !== null ? `${accuracy}%` : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Feedback Banner */}
          <div
            className={`rounded-2xl border-2 px-3 py-2 text-xs sm:text-sm font-bold text-center leading-snug ${
              status === 'success'
                ? 'bg-emerald-950/80 border-emerald-400/60 text-emerald-200'
                : status === 'retry'
                ? 'bg-rose-950/80 border-rose-400/60 text-rose-200'
                : 'bg-[#1b0e3d]/80 border-purple-400/30 text-slate-200'
            }`}
          >
            {feedbackMsg}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="btn-secondary text-xs font-extrabold py-2 px-4 rounded-full flex-1 cursor-pointer"
            >
              {status === 'success' ? 'Draw Again 🔄' : 'Clear & Retry 🔄'}
            </button>

            {status === 'success' && onGoNextStation && (
              <button
                onClick={() => {
                  playClickSound();
                  onGoNextStation();
                }}
                className="btn-gold text-xs font-black py-2 px-4 rounded-full flex-1 cursor-pointer shadow-lg"
              >
                Next: Station B →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DrawCircleStation;
