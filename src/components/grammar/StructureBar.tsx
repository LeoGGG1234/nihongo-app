/**
 * StructureBar — visual renderer for GrammarPart[].
 *
 * Renders a grammar structure as a row of colored chips,
 * where each chip's color reflects its grammatical role.
 */
import type { GrammarPart } from '@/db/types';

interface StructureBarProps {
  parts: GrammarPart[];
}

const TYPE_STYLES: Record<GrammarPart['type'], string> = {
  variable:
    'border-2 border-dashed border-blue-500/60 text-blue-300 bg-blue-500/10',
  particle:
    'border border-pink-500/50 text-pink-300 bg-pink-500/15',
  copula:
    'border border-emerald-500/50 text-emerald-300 bg-emerald-500/15',
  prefix:
    'border border-zinc-500 text-zinc-300 bg-zinc-700/50',
  suffix:
    'border border-zinc-500 text-zinc-300 bg-zinc-700/50',
  verbEnding:
    'border border-amber-500/50 text-amber-300 bg-amber-500/15',
};

const TYPE_LABELS: Record<GrammarPart['type'], string> = {
  variable: '',
  particle: '',
  copula: '',
  prefix: '',
  suffix: '',
  verbEnding: '',
};

export function StructureBar({ parts }: StructureBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-xs">
      {parts.map((part, i) => {
        const display = part.text ?? part.variableName ?? part.type;
        return (
          <span
            key={i}
            className={`inline-flex items-center rounded-lg px-2 py-0.5 font-medium ${TYPE_STYLES[part.type]}`}
            title={part.description}
          >
            {display}
          </span>
        );
      })}
    </div>
  );
}
