import type { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  active?: boolean;
}

export function Card({
  hover = false,
  active = false,
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-xl border border-zinc-800 bg-zinc-900/60 backdrop-blur-sm p-4 ${
        active ? 'ring-2 ring-indigo-500 border-indigo-500/50' : ''
      } ${
        hover
          ? 'hover:border-zinc-700 hover:bg-zinc-900/80 transition-colors cursor-pointer'
          : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
