import { useEffect, useLayoutEffect, useRef } from 'react';

const ITEM_HEIGHT = 36;

type DurationWheelProps = {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
};

export default function DurationWheel({ label, value, max, onChange }: DurationWheelProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const currentValue = useRef(value);

  useEffect(() => {
    currentValue.current = value;
  }, [value]);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollTop = value * ITEM_HEIGHT;
  }, [value]);

  const selectValue = (next: number) => {
    const bounded = Math.max(0, Math.min(max, next));
    onChange(bounded);
    const viewport = viewportRef.current;
    if (viewport) viewport.scrollTo({ top: bounded * ITEM_HEIGHT, behavior: 'smooth' });
  };

  const handleScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const next = Math.max(0, Math.min(max, Math.round(viewport.scrollTop / ITEM_HEIGHT)));
    if (next !== currentValue.current) {
      currentValue.current = next;
      onChange(next);
    }
  };

  return (
    <div className="duration-wheel">
      <div
        ref={viewportRef}
        className="wheel-viewport"
        role="listbox"
        aria-label={label}
        aria-activedescendant={`${label}-${value}`}
        tabIndex={0}
        onScroll={handleScroll}
        onKeyDown={(event) => {
          if (event.key === 'ArrowUp') {
            event.preventDefault();
            selectValue(value - 1);
          }
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            selectValue(value + 1);
          }
        }}
      >
        <div className="wheel-spacer" aria-hidden="true" />
        {Array.from({ length: max + 1 }, (_, index) => (
          <button
            key={index}
            id={`${label}-${index}`}
            type="button"
            role="option"
            aria-selected={index === value}
            className={`wheel-option${index === value ? ' selected' : ''}`}
            onClick={() => selectValue(index)}
            tabIndex={-1}
          >
            {String(index).padStart(2, '0')}
          </button>
        ))}
        <div className="wheel-spacer" aria-hidden="true" />
      </div>
      <span className="wheel-unit">{label}</span>
    </div>
  );
}
