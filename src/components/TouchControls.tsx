import React, { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Compass, Zap } from 'lucide-react';
import { VirtualInputState } from './SceneViewport';

interface TouchControlsProps {
  virtualInputRef: React.MutableRefObject<VirtualInputState>;
  isUnderwater: boolean;
  hasNearbyTarget: boolean;
  onInspect: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  virtualInputRef,
  isUnderwater,
  hasNearbyTarget,
  onInspect,
}) => {
  const padRef = useRef<HTMLDivElement | null>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [activePointerId, setActivePointerId] = useState<number | null>(null);
  const [sprintOn, setSprintOn] = useState(false);

  const maxRadius = 42;

  const updateStick = (clientX: number, clientY: number) => {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobPos({ x: dx, y: dy });
    virtualInputRef.current.moveX = dx / maxRadius;
    virtualInputRef.current.moveY = -dy / maxRadius; // up on screen = forward (+1)
  };

  const resetStick = () => {
    setActivePointerId(null);
    setKnobPos({ x: 0, y: 0 });
    virtualInputRef.current.moveX = 0;
    virtualInputRef.current.moveY = 0;
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-20 flex items-end justify-between px-4 sm:px-6">
      {/* Left: Virtual Analog Joystick */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          setActivePointerId(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activePointerId !== e.pointerId) return;
          e.stopPropagation();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activePointerId !== e.pointerId) return;
          e.stopPropagation();
          resetStick();
        }}
        onPointerCancel={resetStick}
        className="pointer-events-auto relative h-28 w-28 rounded-full border border-white/25 bg-slate-900/80 shadow-lg touch-none-canvas flex items-center justify-center"
        aria-label="Joystick Gerak Karakter"
      >
        <div className="h-16 w-16 rounded-full border border-white/10" />
        <div
          style={{
            transform: `translate(${knobPos.x}px, ${knobPos.y}px)`,
          }}
          className="absolute h-12 w-12 rounded-full bg-teal-500 border-2 border-white/80 shadow-md transition-transform duration-75"
        />
      </div>

      {/* Right: Ergonomic Touch Action Buttons (>=44px) */}
      <div className="pointer-events-auto flex flex-col items-end gap-2.5 touch-none-canvas">
        {hasNearbyTarget && (
          <button
            type="button"
            onClick={onInspect}
            className="min-h-[48px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center gap-2 shadow-lg whitespace-nowrap shrink-0 active:scale-95 transition-transform"
          >
            <Compass className="w-4 h-4" />
            <span>Periksa Objek</span>
          </button>
        )}

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              const next = !sprintOn;
              setSprintOn(next);
              virtualInputRef.current.sprint = next;
            }}
            className={`min-h-[46px] min-w-[46px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              sprintOn
                ? 'bg-sky-500 text-slate-950 border-sky-300'
                : 'bg-slate-900/85 text-slate-100 border-white/20'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span>Lari</span>
          </button>

          {isUnderwater && (
            <button
              type="button"
              onPointerDown={(e) => {
                e.stopPropagation();
                virtualInputRef.current.down = true;
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                virtualInputRef.current.down = false;
              }}
              onPointerLeave={() => {
                virtualInputRef.current.down = false;
              }}
              className="min-h-[48px] min-w-[54px] px-3.5 py-2 rounded-xl bg-slate-900/85 border border-white/25 text-sky-300 font-semibold text-xs flex flex-col items-center justify-center active:bg-sky-700"
            >
              <ArrowDown className="w-4 h-4" />
              <span>Selam</span>
            </button>
          )}

          <button
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              virtualInputRef.current.up = true;
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              virtualInputRef.current.up = false;
            }}
            onPointerLeave={() => {
              virtualInputRef.current.up = false;
            }}
            className="min-h-[48px] min-w-[60px] px-4 py-2 rounded-xl bg-teal-600 border border-teal-300/60 text-white font-semibold text-xs flex flex-col items-center justify-center active:bg-teal-500"
          >
            <ArrowUp className="w-4 h-4" />
            <span>{isUnderwater ? 'Naik' : 'Lompat'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
