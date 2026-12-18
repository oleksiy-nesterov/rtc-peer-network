import { PointerEvent } from 'react';

export type Position = { x: number; y: number };
export type AreaItem = Position & { id: string; color: string };

type AreaProps = {
  items: AreaItem[];
  onMove?: (position: Position) => void;
};

export const Area = ({ items, onMove }: AreaProps) => {
  const handlePointer = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const percent = (n: number) => Math.min(100, Math.max(0, n * 100));
    onMove?.({
      x: percent((event.clientX - left) / width),
      y: percent((event.clientY - top) / height),
    });
  };

  return (
    <div
      className={`relative min-h-0 flex-1 overflow-hidden select-none ${onMove ? 'cursor-crosshair touch-manipulation' : ''}`}
      onPointerDown={onMove && handlePointer}
      role="group"
      aria-label="Shared area"
    >
      {items.map(({ id, x, y, color }) => (
        <div
          key={id}
          title={id}
          role="img"
          aria-label={id}
          className="absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-current shadow-sm motion-safe:transition-[left,top,background-color] motion-safe:duration-300 motion-safe:ease-out"
          style={{ left: `${x}%`, top: `${y}%`, backgroundColor: color }}
        />
      ))}
    </div>
  );
};
