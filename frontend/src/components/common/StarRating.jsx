import React from 'react';
import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange, size = 'sm' }) {
  const sz = size === 'lg' ? 'w-6 h-6' : 'w-4 h-4';
  const interactive = typeof onChange === 'function';

  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange(star)}
            className={interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'}
          >
            <Star
              className={`${sz} ${
                filled ? 'fill-[#C85A32] text-[#C85A32]' : 'text-[#D6CCBC]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

