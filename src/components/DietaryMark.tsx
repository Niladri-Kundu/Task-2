import { Flame } from 'lucide-react';
import { SpiceLevel } from '../types';
import { spiceLabel } from '../utils/restaurantLogic';

interface DietaryMarkProps {
  isVeg: boolean;
  showLabel?: boolean;
}

export function DietaryMark({ isVeg, showLabel = true }: DietaryMarkProps) {
  const color = isVeg ? '#1E6B3A' : '#9B2226';
  const label = isVeg ? 'Veg' : 'Non-Veg';

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#615246] whitespace-nowrap shrink-0">
      <span
        aria-hidden="true"
        className="inline-flex items-center justify-center w-3.5 h-3.5 border-[1.5px]"
        style={{ borderColor: color }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: color }}
        />
      </span>
      {showLabel && <span>{label}</span>}
    </span>
  );
}

interface SpiceIndicatorProps {
  level: SpiceLevel;
}

export function SpiceIndicator({ level }: SpiceIndicatorProps) {
  const label = spiceLabel(level);

  return (
    <span
      className="inline-flex items-center gap-1 text-xs text-[#615246] whitespace-nowrap shrink-0"
      aria-label={`Spice level: ${label}`}
    >
      {level > 0 && (
        <span className="inline-flex items-center" aria-hidden="true">
          {Array.from({ length: level }).map((_, idx) => (
            <Flame
              key={idx}
              className="w-3 h-3 -ml-0.5 first:ml-0 text-[#9A5A12] fill-[#9A5A12]/25"
            />
          ))}
        </span>
      )}
      <span>{label}</span>
    </span>
  );
}
