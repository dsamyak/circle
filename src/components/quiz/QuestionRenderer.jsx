// src/components/quiz/QuestionRenderer.jsx
import { getShapeSVG, SHAPE_NAMES } from '../shared/ShapeIcons.jsx';
import { playClickSound } from '../../utils/audio.js';

export function QuestionRenderer({
  question,
  selectedOption = null,
  onSelectOption,
  showHints = false,
  hintLevel = 0,
  onUseHint,
  disabled = false,
}) {
  if (!question) return null;

  const { type, visual, targetShape, shapes, patternSequence } = question;
  const hasVisualBox =
    (visual === 'single_shape' && targetShape) ||
    (visual === 'shape_group' && Array.isArray(shapes)) ||
    (visual === 'pattern_row' && Array.isArray(patternSequence));

  return (
    <div className="w-full flex flex-col items-center gap-2.5 sm:gap-3 max-w-3xl sm:max-w-4xl my-auto">
      <div className="inline-flex items-center gap-2 bg-[#2a1752] border border-purple-400/40 px-3.5 py-1 rounded-full text-purple-200 text-xs sm:text-sm font-bold uppercase tracking-wider shrink-0">
        <span>🔵</span>
        <span>{question.category || 'Circle Geometry'}</span>
      </div>

      <h3 className="font-display font-black text-lg sm:text-xl md:text-2xl text-white text-center leading-snug max-w-3xl shrink-0 px-2">
        {question.questionText}
      </h3>

      {hasVisualBox && (
        <div className="w-full max-w-xl bg-[#120726]/90 border-2 border-purple-400/35 rounded-2xl p-3 flex items-center justify-center shadow-2xl shrink-0">
          {visual === 'single_shape' && targetShape && (
            <div className="py-1 flex justify-center">{getShapeSVG(targetShape, 96)}</div>
          )}

          {visual === 'shape_group' && shapes && (
            <div className="flex gap-3 flex-wrap justify-center items-center py-1">
              {shapes.map((s, i) => (
                <div key={i} className="bg-white/5 border border-white/10 rounded-xl p-2">
                  {getShapeSVG(s, 54)}
                </div>
              ))}
            </div>
          )}

          {visual === 'pattern_row' && patternSequence && (
            <div className="flex gap-2 sm:gap-3 items-center flex-wrap justify-center py-1">
              {patternSequence.map((s, i) => (
                <div key={i} className="flex items-center">
                  {s === '?' ? (
                    <div className="w-12 h-12 rounded-xl border-2 border-dashed border-amber-400 bg-amber-400/10 flex items-center justify-center text-xl font-display font-black text-amber-300">
                      ?
                    </div>
                  ) : (
                    <div className="bg-white/5 border border-white/10 rounded-xl p-1.5">
                      {getShapeSVG(s, 44)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {hintLevel > 0 && (
        <div className="w-full max-w-2xl bg-amber-950/70 border border-amber-400/60 rounded-xl p-2.5 text-left fade-in-up shrink-0">
          <div className="flex items-center gap-2 text-amber-300 font-bold text-xs uppercase mb-0.5">
            <span>💡</span>
            <span>Robo-Pi's Clue #{hintLevel}</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-100 font-extrabold leading-snug">
            {hintLevel === 1 ? question.hint1 : question.hint2}
          </p>
        </div>
      )}

      <div
        className={`grid gap-2.5 sm:gap-3 w-full max-w-2xl sm:max-w-3xl shrink-0 ${
          question.options.length === 2 ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
        }`}
      >
        {question.options.map((opt, idx) => {
          const isSelected = selectedOption === opt;
          const optLower = typeof opt === 'string' ? opt.toLowerCase() : '';
          const showShapeIcon =
            (type === 'pick_circle' || type === 'odd_one_out' || type === 'pattern') &&
            SHAPE_NAMES.has(optLower);
          const displayLabel =
            typeof opt === 'string' && SHAPE_NAMES.has(optLower)
              ? opt.charAt(0).toUpperCase() + opt.slice(1)
              : opt;

          return (
            <button
              key={`${idx}-${String(opt)}`}
              disabled={disabled}
              onClick={() => {
                playClickSound();
                onSelectOption(opt);
              }}
              className={`py-2.5 sm:py-3 px-4 sm:px-5 rounded-2xl border-2 font-display font-black text-sm sm:text-base flex items-center justify-between text-left transition-all duration-150 cursor-pointer ${
                isSelected
                  ? 'border-amber-400 bg-[#351b68] text-white shadow-[0_0_18px_rgba(250,204,21,0.5)] scale-[1.02]'
                  : 'border-white/15 bg-[#170b33]/90 text-slate-100 hover:border-amber-400/50 hover:bg-[#201042]'
              } disabled:cursor-not-allowed`}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                {showShapeIcon && <div className="shrink-0">{getShapeSVG(optLower, 36)}</div>}
                <span className="font-bold truncate">{displayLabel}</span>
              </div>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/10 flex items-center justify-center text-xs sm:text-sm text-slate-200 ml-2 shrink-0">
                {String.fromCharCode(65 + idx)}
              </span>
            </button>
          );
        })}
      </div>

      {showHints && hintLevel < 2 && (
        <button
          onClick={onUseHint}
          disabled={disabled}
          className="text-xs sm:text-sm text-amber-300 hover:text-amber-200 font-extrabold flex items-center gap-1.5 underline cursor-pointer mt-0.5 shrink-0"
        >
          <span>💡 Need a clue? ({2 - hintLevel} left)</span>
        </button>
      )}
    </div>
  );
}

export default QuestionRenderer;
