import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { VivaQuestion } from '../types/lab';

interface VivaSectionProps {
  questions: VivaQuestion[];
}

export function VivaSection({ questions }: VivaSectionProps) {
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());

  const toggleOne = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allRevealed = questions.length > 0 && revealedIds.size === questions.length;

  const toggleAll = () => {
    if (allRevealed) setRevealedIds(new Set());
    else setRevealedIds(new Set(questions.map((q) => q.id)));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg px-5 py-4">
        <div>
          <h3 className="text-sm font-semibold text-[#0F2942]">Viva Voce Preparation</h3>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {questions.length} experiment-specific questions · {revealedIds.size} answers revealed
          </p>
        </div>
        <button
          type="button"
          onClick={toggleAll}
          className="inline-flex items-center gap-1.5 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#0F2942] hover:bg-slate-50 transition-colors cursor-pointer"
        >
          {allRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {allRevealed ? 'Hide All Answers' : 'Reveal All Answers'}
        </button>
      </div>

      <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-lg overflow-hidden">
        {questions.map((q, idx) => {
          const isOpen = revealedIds.has(q.id);
          return (
            <div key={q.id} className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-slate-500">
                    Question {idx + 1} · {q.category}
                  </div>
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">{q.question}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleOne(q.id)}
                  className="inline-flex items-center gap-1.5 shrink-0 text-xs font-medium text-[#0F766E] hover:text-[#0F2942] px-2.5 py-1.5 rounded border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {isOpen ? 'Hide' : 'Show Answer'}
                </button>
              </div>
              {isOpen && (
                <div className="mt-3 pt-3 border-t border-slate-100 text-sm text-slate-700 leading-relaxed bg-slate-50/70 -mx-5 -mb-5 px-5 py-3.5">
                  <span className="font-semibold text-[#0F2942]">Answer: </span>
                  {q.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
