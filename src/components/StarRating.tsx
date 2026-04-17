import { useState } from 'react';
import { Star } from 'lucide-react';
import type { Rating } from '../data/types';

type Props = {
  value: number;
  count: number;
  onRate?: (rating: Rating) => void;
  size?: number;
  showLabel?: boolean;
  emptyLabel: string;
};

export function StarRating({ value, count, onRate, size = 16, showLabel = true, emptyLabel }: Props) {
  const [hover, setHover] = useState(0);
  const interactive = !!onRate;
  const displayed = hover || value;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div
        className="flex items-center gap-0.5"
        role={interactive ? 'radiogroup' : 'img'}
        aria-label={
          count === 0
            ? emptyLabel
            : `${value.toFixed(1)} / 5 (${count})`
        }
      >
        {[1, 2, 3, 4, 5].map((n) => {
          const filled = n <= Math.round(displayed);
          const Component = interactive ? 'button' : 'span';
          return (
            <Component
              key={n}
              type={interactive ? 'button' : undefined}
              onClick={interactive ? () => onRate!(n as Rating) : undefined}
              onMouseEnter={interactive ? () => setHover(n) : undefined}
              onMouseLeave={interactive ? () => setHover(0) : undefined}
              className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : ''} p-0 bg-transparent border-0`}
              aria-label={interactive ? `${n} / 5` : undefined}
            >
              <Star
                size={size}
                className={filled ? 'fill-secondary text-secondary' : 'text-on-surface/25'}
              />
            </Component>
          );
        })}
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-on-surface/60">
          {count === 0 ? emptyLabel : `${value.toFixed(1)} (${count})`}
        </span>
      )}
    </div>
  );
}
